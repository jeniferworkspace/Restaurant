import { Request, Response } from "express";
import { DeliverooOrderService } from "../service/Deliveroo/DeliverooOrderService";
import { OutletAggregatorMapService } from "../service/OutletAggregatorMapService";
import { DeliverooOrder } from "../modules/DeliverooOrder";
import { Order } from "../modules/OrderModule";
import { WebSocketModule } from "../modules/WebSocketModel";

export default class DeliverooController {
  private orderService: DeliverooOrderService;
  private outletMapping: OutletAggregatorMapService;
  private deliverooorderModel: DeliverooOrder;
  private orderModel: Order;
  private webSocketModule: WebSocketModule;

  constructor() {
    this.orderService = new DeliverooOrderService();
    this.deliverooorderModel = new DeliverooOrder();
    this.orderModel = new Order();
    this.webSocketModule = new WebSocketModule();
    this.outletMapping = new OutletAggregatorMapService();
  }

  // Handle order events webhook
  handleOrderEvents = async (req: Request, res: Response) => {
    try {
      const event_args = req.body;
      console.log("Deliveroo order webhook event received:", event_args);
      switch (event_args.event) {
        case "order.new":
          await this.handleNewOrder(event_args.body.order);
          break;
        case "order.status_update":
          const outletData = await this.outletMapping.getOutletId(
            event_args.body.order.id,
            "deliveroo"
          );
          let outlet_id = outletData.length > 0 ? outletData[0].outlet_id : 0;
          outletData.length > 0
            ? await this.handleUpdatedOrder(event_args.body.order, outlet_id)
            : "";
          // await this.handlePickupStatusUpdate(event_args.order);
          // await this.orderService.orderConfirmation({
          //   orderId: event_args.body.id,
          //   status: "rejected", //"confirmed",
          //   reject_reason: "other", //closing_early,busy,ingredient_unavailable,other
          //   notes: null,
          // });
          // break;
          break;
        // case "order.canceled":
        //   await this.handleCancelledOrder(event_args.body.order);
        //   break;
        // case "rider.assigned":
        //   await this.handleRiderAssigned(event_args.body.order);
        //   break;
        // case "rider.at_restaurant":
        //   await this.handleRiderAtRestaurant(event_args.body.order);
        //   break;
        // case "rider.collected":
        //   await this.handleRiderCollected(event_args.body.order);
        //   break;
        // case "rider.delivered":
        //   await this.handleRiderDelivered(event_args.body.order);
        //   break;
        default:
          console.log("Unknown event type:", event_args.event);
      }
      res.status(200).json({ message: "Event processed successfully" });
    } catch (error: any) {
      console.error("Error handling order event:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
  // Handle order pickup events webhook
  handlePickupOrderEvents = async (req: Request, res: Response) => {
    try {
      const event_args: any = req.body;
      console.log("Deliveroo order pickup event received:", event_args);
      const outletData = await this.outletMapping.getOutletId(
        event_args.order.id,
        "deliveroo"
      );
      let outlet_id = outletData.length > 0 ? outletData[0].outlet_id : 0;
      switch (event_args.event) {
        case "order.status_update":
          await this.handlePickupStatusUpdate(event_args.order, outlet_id);
          break;
        case "rider.assigned":
          await this.handleRiderAssigned(event_args.order);
          break;
        case "rider.at_restaurant":
          await this.handleRiderAtRestaurant(event_args.order);
          break;
        case "rider.collected":
          await this.handleRiderCollected(event_args.order);
          break;
        case "rider.delivered":
          await this.handleRiderDelivered(event_args.order);
          break;
        default:
          console.log("Unknown pickup event type:", event_args.event);
      }

      res.status(200).json({ message: "Pickup event processed successfully" });
    } catch (error: any) {
      console.error("Error handling pickup order event:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };

  private async handlePickupStatusUpdate(orderData: any, outlet_id: any) {
    try {
      let deliveroo_order_info;
      console.log(
        `Processing pickup status update for order ${orderData.id}: ${orderData.status}`
      );
      console.log(
        `${orderData.items} [[[[[[[[[[[[[[[[[[[[[[[[>>>>>>>>>>>>>>>>>>>>>>>>>>]]]]]]]]]]]]]]]]]]]]]]]]==================>>>>>>>>order pickup ppppppppppppppppppppppp: `
      );

      // Handle specific status changes
      switch (orderData.status) {
        case "placed":
          deliveroo_order_info = orderData.remake_details
            ? {
                deliveroo_status: "placed",
                is_remake_order: "1",
                parent_order_id: orderData.remake_details.parent_order_id,
                deliveroo_order_id: orderData.id,
                order_prepare_time: new Date(orderData.prepare_for)
                  .toISOString()
                  .slice(0, 19)
                  .replace("T", " "),
                outlet_id,
              }
            : {
                deliveroo_status: "placed",
                is_remake_order: "0",
                parent_order_id: null,
                deliveroo_order_id: orderData.id,
                order_prepare_time: new Date(orderData.prepare_for)
                  .toISOString()
                  .slice(0, 19)
                  .replace("T", " "),
                outlet_id,
              };
          // Order has been placed, acknowledge receipt
          await this.deliverooorderModel.updateDeliverooOrderInfo(
            deliveroo_order_info
          );
          console.log(`Order ${orderData.id} placement acknowledged`);
          break;

        case "accepted":
          // Order has been accepted by restaurant
          let missing_item = orderData.items.filter(
            (item: any) => item.pos_item_id === ""
          );
          //validate mis-matched order item with POS
          let mismatch_item = [];
          if (missing_item.length > 0) {
            /**
             * !(ODER)Scenario 11
             * @order - Send test order with missing PLUs
             * @note will trigger an order event with missing PLUs to your Orders test webhook -> webhook will need to respond to this accepted order event (/api/v1/deliveroo/webhooks/order_pickup) with a message known as a sync status failed
             */
            await this.orderService.syncOrderStatus({
              order_id: orderData.id,
              status: "failed",
              reason: "pos_item_id_not_found",
              notes: "Missing PLU for item",
              occurred_at: orderData.prepare_for || new Date().toISOString(),
            });
          } else if (mismatch_item.length > 0) {
            /**
             * !(ODER)Scenario 12
             * @order - Send a test order with mismatched PLUs
             * @note will trigger an order event with mismatching PLUs to your Orders test webhook -> webhook will need to respond to this accepted order event (/api/v1/deliveroo/webhooks/order_pickup) with a message known as a sync status failed
             */
            await this.orderService.syncOrderStatus({
              order_id: orderData.id,
              status: "failed",
              reason: "pos_item_id_mismatched",
              notes: "Missing PLU for item",
              occurred_at: orderData.prepare_for || new Date().toISOString(),
            });
          } else {
            /**
             * !(ODER)Scenario 1
             * @order - Send ASAP test order
             * @note trigger a test order event to your Orders test webhook -> webhook will need to respond to this accepted order event (/api/v1/deliveroo/webhooks/order_pickup) with a message known as a sync status
             */
            /**
             * !(ODER)Scenario 2
             * @order - Send ASAP redelivery test order (remake_details)
             * @note trigger a test order event to your Orders test webhook -> webhook will need to respond to this accepted order event (/api/v1/deliveroo/webhooks/order_pickup) with a message known as a sync status
             */
            /**
             * !(ODER)Scenario 3
             * @order - Send scheduled test order (asap,prepare_for)
             * @note trigger a test order event to your Orders test webhook -> webhook will need to respond to this accepted order event (/api/v1/deliveroo/webhooks/order_pickup) with a message known as a sync status
             */
            /**
             * !(ODER)Scenario 4
             * @order - Send fulfilled ASAP test order (fulfillment_type: 'restaurant')
             * @note trigger a test order event to your Orders test webhook -> webhook will need to respond to this accepted order event (/api/v1/deliveroo/webhooks/order_pickup) with a message known as a sync status
             */
            /**
             * !(ODER)Scenario 5
             * @order - Send customer collect test order (fulfillment_type: 'customer')
             * @note trigger a test order event to your Orders test webhook -> webhook will need to respond to this accepted order event (/api/v1/deliveroo/webhooks/order_pickup) with a message known as a sync status
             */

            if (orderData.remake_details) {
              deliveroo_order_info = {
                deliveroo_status: "accepted",
                order_prepare_time: new Date(orderData.prepare_for)
                  .toISOString()
                  .slice(0, 19)
                  .replace("T", " "),
                is_remake_order: "1",
                parent_order_id: orderData.remake_details.parent_order_id,
                deliveroo_order_id: orderData.id,
                outlet_id,
              };
            } /* else if (orderData.fulfillment_type) {
              //order webhook accepted status
              deliveroo_order_info = {
                deliveroo_status: "accepted",
                order_prepare_time: new Date(orderData.prepare_for)
                  .toISOString()
                  .slice(0, 19)
                  .replace("T", " "),
                is_remake_order: "0",
                parent_order_id: null,
                deliveroo_order_id: orderData.id,
                fulfillment_type: orderData.fulfillment_type,
              };
            } */ else {
              deliveroo_order_info = {
                deliveroo_status: "accepted",
                order_prepare_time: new Date(orderData.prepare_for)
                  .toISOString()
                  .slice(0, 19)
                  .replace("T", " "),
                is_remake_order: "0",
                parent_order_id: null,
                deliveroo_order_id: orderData.id,
                outlet_id,
              };
            }
            await this.orderService.syncOrderStatus({
              order_id: orderData.id,
              status: "succeeded",
              reason: "",
              notes: "Order accepted by restaurant",
              occurred_at: orderData.prepare_for || new Date().toISOString(),
            });
          }
          console.log(`Order ${orderData.id} acceptance confirmed`);
          break;

        case "canceled":
          /**
           * !(ODER)Scenario 7
           * @order - Send a cancelled test order
           * @note trigger a test order event to your Orders test webhook -> webhook will need to respond to this rejected order event (/api/v1/deliveroo/webhooks/order_pickup) with a message known as a sync status
           */
          /**
           * !(ODERSTATUS)Scenario 4
           * @order - Observe the placed order being cancelled
           * @note trigger a test order event to your Orders test webhook ->after being placed, the order will be cancelled and you will also receive
           */
          /**
           * !(ODERSTATUS)Scenario 5
           * @order - Observe the placed order being cancelled
           * @note trigger a test order event to your Orders test webhook -> accept the order via the update order endpoint-> the order will be cancelled and you will also receive
           */
          deliveroo_order_info = {
            deliveroo_status: "canceled",
            order_prepare_time: new Date(orderData.prepare_for)
              .toISOString()
              .slice(0, 19)
              .replace("T", " "),
            is_remake_order: orderData.remake_details ? "1" : "0",
            parent_order_id: orderData.remake_details
              ? orderData.remake_details.parent_order_id
              : null,
            deliveroo_order_id: orderData.id,
            outlet_id,
          };
          break;
        case "rejected":
          /**
           * !(ODER)Scenario 6
           * @order - Send rejected test order
           * @note trigger a test order event to your Orders test webhook -> webhook will need to respond to this cancelled  order event (/api/v1/deliveroo/webhooks/order_pickup) with a message known as a sync status
           */
          deliveroo_order_info = {
            deliveroo_status: "rejected",
            order_prepare_time: new Date(orderData.prepare_for)
              .toISOString()
              .slice(0, 19)
              .replace("T", " "),
            is_remake_order: orderData.remake_details ? "1" : "0",
            parent_order_id: orderData.remake_details
              ? orderData.remake_details.parent_order_id
              : null,
            deliveroo_order_id: orderData.id,
            outlet_id,
          };
          break;
        default:
          console.log(
            `Unhandled status update: ${orderData.status} for order ${orderData.id}`
          );
      }
      // Update status in your database
      // await this.deliverooorderModel.updateDeliverooStatus(
      //   orderData.id,
      //   orderData.status.toUpperCase()
      // );
      console.log(
        deliveroo_order_info,
        "deliveroo_order_infodeliveroo_order_infodeliveroo_order_infodeliveroo_order_infodeliveroo_order_infodeliveroo_order_infodeliveroo_order_infodeliveroo_order_infodeliveroo_order_infodeliveroo_order_infodeliveroo_order_info"
      );
      deliveroo_order_info &&
        (await this.deliverooorderModel.updateDeliverooOrderInfo(
          deliveroo_order_info
        ));
    } catch (error: any) {
      console.error(
        `Error handling pickup status update for order ${orderData.id}:`,
        error
      );
      // Send failure status to Deliveroo
      await this.orderService.syncOrderStatus({
        order_id: orderData.id,
        status: "failed",
        reason: "other",
        notes: `Error processing deliveroo order status update: ${error.message}`,
        occurred_at: new Date().toISOString(),
      });

      throw error;
    }
  }
  // Get orders from Deliveroo
  getOrders = async (req: Request, res: Response) => {
    try {
      const orders = await this.orderService.getOrders(req.query);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  // Get specific order
  getOrder = async (req: Request, res: Response) => {
    try {
      const order = await this.orderService.getOrder(req.params.orderId);
      res.json(order);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  // Accept order
  acceptOrder = async (req: Request, res: Response) => {
    try {
      const { estimatedPrepTime } = req.body;
      const result = await this.orderService.updateOrderStatus(
        req.params.orderId,
        "accepted",
        estimatedPrepTime
      );

      // Update in your database
      /* await this.deliverooorderModel.updateDeliverooOrderInfo(
        req.params.orderId,
        "ACCEPTED"
      ); */
      /*   await this.deliverooorderModel.updateDeliverooStatus(
        req.params.orderId,
        "ACCEPTED"
      ); */

      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  // Mark order as ready
  markOrderReady = async (req: Request, res: Response) => {
    try {
      const result = await this.orderService.updateOrderStatus(
        req.params.orderId,
        req.body,
        req.body.status
      );

      // Update in your database
      /*  await this.deliverooorderModel.updateDeliverooStatus(
        req.params.orderId,
        "READY"
      ); */
      /* await this.deliverooorderModel.updateDeliverooOrderInfo(
        req.params.orderId,
        "ACCEPTED"
      ); */

      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  // Cancel order
  orderConfirmation = async (req: Request, res: Response) => {
    try {
      const result = await this.orderService.orderConfirmation({
        ...req.body,
        orderId: req.params.orderId,
      });
      // Update in your database
      /* await this.deliverooorderModel.updateDeliverooStatus(
        req.params.orderId,
        "canceled"
      );
      await this.deliverooorderModel.updateDeliverooOrderInfo(
        req.params.orderId,
        "ACCEPTED"
      ); */

      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  // Private helper methods
  private async handleNewOrder(orderData: any) {
    console.log("Processing new order:", orderData.id, orderData.status);
    try {
      console.log(
        orderData.items,
        "handlenedwwwwwwwwwwwwwwwwwwwwwwww>>>>>>>>>>>>>>>>>>>>>wwwwwhhhhhhhhhh-------->>>>>>>>>>>>>>>>>>ssssss============="
      );
      // let is_reject_order = "123";
      // if (
      //   orderData.status == "placed" &&
      //   orderData.status != "canceled" &&
      //   is_reject_order == "1"
      // ) {
      //   return await this.orderService.orderConfirmation({
      //     orderId: orderData.id,
      //     status: "rejected", //"confirmed",
      //     reject_reason: "other", //closing_early,busy,ingredient_unavailable,other
      //     notes: null,
      //   });
      // }
      // if (
      //   orderData.status == "placed" &&
      //   orderData.status != "canceled" &&
      //   is_reject_order != "1"
      // ) {
      //   return await this.orderService.orderConfirmation({
      //     orderId: orderData.id,
      //     status: "accepted", //"confirmed",
      //     reject_reason: "", //closing_early,busy,ingredient_unavailable,other
      //     notes: null,
      //   });
      // }
      // if (
      //   orderData.status == "accepted" &&
      //   orderData.status != "canceled" &&
      //   is_reject_order != "1"
      // ) {
      //   return await this.orderService.orderConfirmation({
      //     orderId: orderData.id,
      //     status: "confirmed", //"confirmed",
      //     reject_reason: "", //closing_early,busy,ingredient_unavailable,other
      //     notes: null,
      //   });
      // }

      // Insert into your database

      // Convert Deliveroo order to your POS format
      let missing_item = orderData.items.filter(
        (item: any) => item.pos_item_id === ""
      );
      //validate mis-matched order item with POS
      let mismatch_item = [];
      console.log(
        missing_item.length,
        "missing_item.lengthmissing_item.lengthmissing_item.length"
      );
      if (missing_item.length == 0 && mismatch_item.length == 0) {
        const posOrder: any = await this.convertDeliverooOrderToPOS(orderData);
        const result = await this.orderModel.insert(posOrder, 0, 0);

        // Insert order items
        await this.orderModel.insertItem(posOrder, result.insertId);

        // Insert tax information
        await this.orderModel.insertTax(posOrder, result.insertId);
        console.log(`Order ${orderData.id} successfully processed and stored`);
        const socket = WebSocketModule.getInstance();
        socket.sendNotificationToOutlet(posOrder.outlet_id, {
          title: "A order placed.",
          body: posOrder.order_no,
          type: "orderPlace",
        });

        console.log(`Order ${orderData.id} acceptance sent to Deliveroo`);
        let is_reject_order = "0";
        if (
          orderData.status == "placed" &&
          orderData.status != "canceled" &&
          is_reject_order == "1"
        ) {
          /**
           * !(ODERSTATUS)Scenario 2
           * @order - reject placed ASAP order
           * @note will trigger an order event with placed status to your Orders test webhook -> webhook will need to respond to this reject order by deliveroo Update Order Status endpoint
           */
          let acceptOrderRes = await this.orderService.orderConfirmation({
            orderId: orderData.id,
            status: "rejected", //"confirmed",
            reject_reason: "other", //closing_early,busy,ingredient_unavailable,other
            notes: null,
          });
          let deliveroo_order_info = {
            deliveroo_status: "accepted",
            order_prepare_time: new Date(orderData.prepare_for)
              .toISOString()
              .slice(0, 19)
              .replace("T", " "),
            is_remake_order: orderData.remake_details ? "1" : "0",
            parent_order_id: orderData.remake_details
              ? orderData.remake_details.parent_order_id
              : null,
            deliveroo_order_id: orderData.id,
            outlet_id: posOrder.outlet_id,
          };
          acceptOrderRes &&
            (await this.deliverooorderModel.updateDeliverooOrderInfo(
              deliveroo_order_info
            ));
          return acceptOrderRes;
        } else if (
          orderData.status == "placed" &&
          orderData.status != "canceled"
        ) {
          /**
           * !(ODERSTATUS)Scenario 1
           * @order - Accept a placed ASAP order
           * @note will trigger an order event with placed status to your Orders test webhook -> webhook will need to respond to this accept order by deliveroo Update Order Status endpoint
           */
          let acceptOrderRes = await this.orderService.orderConfirmation({
            orderId: orderData.id,
            status: "accepted", //"confirmed",
            reject_reason: "", //closing_early,busy,ingredient_unavailable,other
            notes: null,
          });
          let deliveroo_order_info = {
            deliveroo_status: "accepted",
            order_prepare_time: new Date(orderData.prepare_for)
              .toISOString()
              .slice(0, 19)
              .replace("T", " "),
            is_remake_order: orderData.remake_details ? "1" : "0",
            parent_order_id: orderData.remake_details
              ? orderData.remake_details.parent_order_id
              : null,
            deliveroo_order_id: orderData.id,
            outlet_id: posOrder.outlet_id,
          };
          acceptOrderRes &&
            (await this.deliverooorderModel.updateDeliverooOrderInfo(
              deliveroo_order_info
            ));
          return acceptOrderRes;
        }
      } else {
        console.log(`Order ${orderData.id} Item id missing`);
      }
    } catch (error: any) {
      console.error(`Error processing order ${orderData.id}:`, error);

      // Send failure status to Deliveroo
      /* await this.orderService.syncOrderStatus({
        order_id: orderData.id,
        status: "failed",
        reason: "other",
        notes: `Error processing order: ${error.message}`,
        occurred_at: new Date().toISOString(),
      }); */

      throw error; // Re-throw to be handled by the webhook handler
    }
  }

  private async handleCancelledOrder(orderData: any) {
    console.log("Processing canceled order:", orderData.id);
    /* await this.deliverooorderModel.updateDeliverooStatus(
      orderData.id,
      "canceled"
    );
    await this.deliverooorderModel.updateDeliverooOrderInfo(
      req.params.orderId,
      "ACCEPTED"
    ); */
  }

  private async handleUpdatedOrder(orderData: any, outlet_id: any) {
    console.log(
      "orderstatusupdateeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
      outlet_id,
      orderData.status
    );
    /*  await this.deliverooorderModel.updateDeliverooStatus(
      orderData.id,
      orderData.status
    );
    await this.deliverooorderModel.updateDeliverooOrderInfo(
      req.params.orderId,
      "ACCEPTED"
    ); */
    if (orderData.status == "placed" && orderData.status != "canceled") {
      // return await this.orderService.orderConfirmation({
      //   orderId: orderData.id,
      //   status: "accepted", //"confirmed",
      //   reject_reason: "", //closing_early,busy,ingredient_unavailable,other
      //   notes: null,
      // });
    }
    if (orderData.status == "accepted" /* && orderData.fulfillment_type */) {
      let deliveroo_order_info;
      if (orderData.start_preparing_at) {
        /**
         * !(ODERSTATUS)Scenario 3
         * @order - Accept a placed ASAP order
         * @note will trigger an order event with placed status to your Orders test webhook -> accepting and confirming the order via the update order endpoint -> confirm the order not earlier than timestamp specified in the confirm_at field from the payload
         */
        /**
         * !(ODERSTATUS)Scenario 5
         * @order - Accept ASAP order and observe it being cancelled
         * @note command the bellow update API call for check the Scenario 5
         */
        let confirmOrderRes = await this.orderService.orderConfirmation({
          orderId: orderData.id,
          status: "confirmed", //"confirmed",
          reject_reason: "", //closing_early,busy,ingredient_unavailable,other
          notes: null,
        });
      } else {
        deliveroo_order_info = {
          deliveroo_status: "accepted",
          order_prepare_time: new Date(orderData.prepare_for)
            .toISOString()
            .slice(0, 19)
            .replace("T", " "),
          is_remake_order: orderData.remake_details ? "1" : "0",
          parent_order_id: orderData.remake_details
            ? orderData.remake_details.parent_order_id
            : null,
          deliveroo_order_id: orderData.id,
          outlet_id,
        };
        await this.deliverooorderModel.updateDeliverooOrderInfo(
          deliveroo_order_info
        );
      }
    }
    if (
      orderData.status == "confirmed" &&
      orderData.status != "placed" &&
      orderData.status != "rejected"
    ) {
      /**
       * !(ODERSTATUS)Scenario 3
       * @order - Accept & confirm scheduled order (optional)
       * @note will trigger an order event with placed status to your Orders test webhook -> accepting and confirming the order via the update order endpoint -> confirm the order not earlier than timestamp specified in the confirm_at field from the payload..here update confirm status in db
       */
      let deliveroo_order_info = {
        deliveroo_status: "confirmed",
        order_prepare_time: orderData.start_preparing_at
          ? new Date(orderData.start_preparing_at)
              .toISOString()
              .slice(0, 19)
              .replace("T", " ")
          : new Date(orderData.prepare_for)
              .toISOString()
              .slice(0, 19)
              .replace("T", " "),
        is_remake_order: orderData.remake_details ? "1" : "0",
        parent_order_id: orderData.remake_details
          ? orderData.remake_details.parent_order_id
          : null,
        deliveroo_order_id: orderData.id,
        outlet_id,
      };
      await this.deliverooorderModel.updateDeliverooOrderInfo(
        deliveroo_order_info
      );
    }
    if (orderData.status == "canceled") {
      let deliveroo_order_info = {
        deliveroo_status: "canceled",
        order_prepare_time: new Date(orderData.prepare_for)
          .toISOString()
          .slice(0, 19)
          .replace("T", " "),
        is_remake_order: orderData.remake_details ? "1" : "0",
        parent_order_id: orderData.remake_details
          ? orderData.remake_details.parent_order_id
          : null,
        deliveroo_order_id: orderData.id,
        outlet_id,
      };
      deliveroo_order_info &&
        (await this.deliverooorderModel.updateDeliverooOrderInfo(
          deliveroo_order_info
        ));
    }
  }

  private async handleRiderAssigned(riderData: any) {
    console.log("Rider assigned:", riderData);
    /*  await this.deliverooorderModel.updateDeliverooStatus(
      riderData.order_id,
      "RIDER_ASSIGNED"
    );
    await this.deliverooorderModel.updateDeliverooOrderInfo(
      req.params.orderId,
      "ACCEPTED"
    ); */
  }

  private async handleRiderAtRestaurant(riderData: any) {
    console.log("Rider at restaurant:", riderData);
    /*  await this.deliverooorderModel.updateDeliverooStatus(
      riderData.order_id,
      "RIDER_AT_RESTAURANT"
    );
    await this.deliverooorderModel.updateDeliverooOrderInfo(
      req.params.orderId,
      "ACCEPTED"
    ); */
  }

  private async handleRiderCollected(riderData: any) {
    console.log("Rider collected order:", riderData);
    /* await this.deliverooorderModel.updateDeliverooStatus(
      riderData.order_id,
      "RIDER_COLLECTED"
    );
    await this.deliverooorderModel.updateDeliverooOrderInfo(
      req.params.orderId,
      "ACCEPTED"
    ); */
  }

  private async handleRiderDelivered(riderData: any) {
    console.log("Order delivered:", riderData);
    /* await this.deliverooorderModel.updateDeliverooStatus(
      riderData.order_id,
      "DELIVERED"
    );
    await this.deliverooorderModel.updateDeliverooOrderInfo(
      req.params.orderId,
      "ACCEPTED"
    ); */
  }

  private async convertDeliverooOrderToPOS(deliverooOrder: any) {
    // console.log(deliverooOrder.items, ">>>>>deliverooOrder.items");
    // console.log(deliverooOrder.status_log, ">>>>>deliverooOrder.status_log");
    // console.log(deliverooOrder.total_price, ">>>>>deliverooOrder.total_price");
    // console.log(deliverooOrder.subtotal, ">>>>>deliverooOrder.subtotal");
    // console.log(
    //   deliverooOrder.partner_order_subtotal,
    //   ">>>>>deliverooOrder.partner_order_subtotal"
    // );
    // console.log(
    //   deliverooOrder.offer_discount,
    //   ">>>>>deliverooOrder.offer_discount"
    // );
    // console.log(deliverooOrder.cash_due, ">>>>>deliverooOrder.cash_due");
    // console.log(
    //   deliverooOrder.fee_breakdown,
    //   ">>>>>deliverooOrder.fee_breakdown"
    // );
    // console.log(deliverooOrder.customer, ">>>>>deliverooOrder.customer");
    const dateObj = deliverooOrder.confirm_at
      ? new Date(deliverooOrder.confirm_at)
      : new Date();
    console.log(
      deliverooOrder.asap,
      deliverooOrder.asap ? "1" : "0",
      "deliverooOrder.prepare_fordeliverooOrder.prepare_fordeliverooOrder.prepare_fordeliverooOrder.prepare_fordeliverooOrder.prepare_fors,ssssssswllllllllllllllllllll"
    );
    const location_id = deliverooOrder.location_id;

    if (!location_id) {
      throw new Error("No location_id/site_id found in Deliveroo order");
    }

    // Fetch outlet mapping based on location_id
    const outletMapping = await this.outletMapping.getOutletMappingByLocationId(
      location_id
    );
    let param: any = {
      mgnt_disc_pct: 0,
      mgnt_disc_amt: 0,
      mgnt_disc_reason: "",
      service_charge_pct: 0.0,
      service_charge_amt: 0.0,
      id: null,
      balance: 0,
      biller_id: 0,
      biller_name: deliverooOrder.customer.first_name,
      coupon_code: "",
      coupon_discount: 0,
      customer_id: 0,
      discount: (deliverooOrder.offer_discount.fractional / 100).toFixed(
        2
      ) /* (ODER)Scenario 8 (Send discounted test order) */,
      given_amount: (deliverooOrder.total_price.fractional / 100).toFixed(2),
      is_takeaway: 0,
      order_from: "1",
      kotstatus: "0",
      log_session_id: 0,
      max_order_no: 0,
      miscellaneous: 0,
      miscellaneous_items: "[]",
      order_date: dateObj.toISOString().split("T")[0],
      order_item: [],
      order_no: deliverooOrder.order_number,
      order_tax: [],
      order_time: dateObj.toISOString().split("T")[1].slice(0, 8),
      p_type: 2, // if card/cash based static id fix like pos... cash_due
      split_bill_count: 0,
      status: "Settled",
      sub_total: (deliverooOrder.subtotal.fractional / 100).toFixed(2),
      actual_amount: (deliverooOrder.subtotal.fractional / 100).toFixed(2),
      table_id: 0,
      split_table_id: 0,
      tax: "0.00",
      taxper: 0,
      tip_amount: "0",
      tip_handling: null,
      tip_percentage: "0.00",
      total: (deliverooOrder.total_price.fractional / 100).toFixed(2),
      transaction_id: "0",
      website_url_link: "https://www.eezzypos.co.uk",
      outlet_name: "Mex",
      website_logo: "1-1-wtMzRmGuswGCorZ8mvQj.png",
      restaurant_website_url: "https://mex-chicken.eezzypos.com",
      enable_kot: "1",
      send_mail: "0",
      order_arrival_time: deliverooOrder.prepare_for,
      terminal_id: 0,
      business_id: outletMapping.business_id,
      outlet_id: outletMapping.outlet_id,
      last_update_biller_id: 0,
      order_notes: deliverooOrder.cutlery_notes,
      deliveroo_order_id: deliverooOrder.id,
      deliveroo_display_id: deliverooOrder.display_id,
      platform: "deliveroo",
      deliveroo_status: deliverooOrder.status,
      order_deliver_type: "delivery",
      order_bill_no: 0,
      person_mobile: deliverooOrder.customer.contact_number,
      person_firstname: deliverooOrder.customer.first_name,
      person_lastname: null,
      person_streetname: null,
      person_city: null,
      person_address: null, //`${deliverooOrder.customer.contact_access_code} (contact access code)`,
      customer_type: "guest",
      confirm_at: deliverooOrder.confirm_at,
      is_asap_order: deliverooOrder.asap ? "1" : "0",
      order_prepare_time: new Date(deliverooOrder.prepare_for)
        .toISOString()
        .slice(0, 19)
        .replace("T", " "),
      fulfillment_type: deliverooOrder.fulfillment_type,
    };
    let order_item_list = deliverooOrder.items;
    order_item_list.map((item: any) => {
      param.order_item.push({
        quantity: item.quantity,
        price: (item.unit_price.fractional / 100).toFixed(2),
        prod_id: 0,
        total_price: (item.total_price.fractional / 100).toFixed(2),
        prepared_count: 0,
        item_modifiers: JSON.stringify(item.modifiers), //stringfy
        addOnTotal: null,
        comment: null,
        is_combo: null,
        variPrice: 0,
        generic_name: item.name,
        is_take_away_item: null,
        take_away_qty: null,
        biller_id: 0,
        last_update_biller_id: 0,
        addonGroupData: null,
        status: "Draft",
        item_order_by_no: null,
        sale_unit: null,
        sale_unit_value: null,
        item_prod_id: item.pos_item_id,
        cooking_time: "00:00:00",
      });
    });
    return param;
  }
}
