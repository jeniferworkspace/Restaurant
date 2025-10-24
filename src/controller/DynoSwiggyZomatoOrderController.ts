import { Request, Response } from "express";
import { ZomatoOrderService } from "../service/DynoZomato/OrderService";
import { DynoSwiggyZomatoOrder } from "../modules/DynoSwiggyZomatoOrderModule";
import { Order } from "../modules/OrderModule";
import { WebSocketModule } from "../modules/WebSocketModel";

export default class DynoSwiggyZomatoOrderController {
  private orderService: ZomatoOrderService;
  private dynoSwiggyZomatoOrderModel: DynoSwiggyZomatoOrder;
  private orderModel: Order;
  private webSocketModule: WebSocketModule;

  constructor() {
    this.orderService = new ZomatoOrderService();
    this.dynoSwiggyZomatoOrderModel = new DynoSwiggyZomatoOrder();
    this.orderModel = new Order();
    this.webSocketModule = new WebSocketModule();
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
          await this.handleUpdatedOrder(event_args.body.order);
          // await this.handlePickupStatusUpdate(event_args.order);
          // await this.orderService.orderConfirmation({
          //   orderId: event_args.body.id,
          //   status: "rejected", //"confirmed",
          //   reject_reason: "other", //closing_early,busy,ingredient_unavailable,other
          //   notes: null,
          // });
          // break;
          break;
        default:
          console.log("Unknown event type:", event_args.event);
      }
      res.status(200).json({ message: "Event processed successfully" });
    } catch (error: any) {
      console.error("Error handling order event:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
  // Handle order status updates events webhook
  handleOrderStatus = async (req: Request, res: Response) => {
    try {
      const event_args = req.body;
      console.log("Deliveroo order webhook event received:", event_args);
      /* 
      If the status is 1 from the GET request, client exe would accept the order and update the status as 2. Which depicts as 'Accepted'
      If the status is 3 from the GET request, client exe would mark the order as ready and update the status as 4. Which depicts as 'Marked Ready'
      */
      let event_order_status = event_args.statusCode;
      if (event_order_status == 1) {
      } else if (event_order_status == 3) {
      }
      res.status(200).json({
        message: "Event processed successfully with event_order_status",
        event_order_status,
      });
    } catch (error: any) {
      console.error("Error handling order event:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
  // Handle order pickup events webhook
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

  orderConfirmationStatus = async (req: Request, res: Response) => {
    try {
      const result = await this.orderService.orderConfirmationStatus(
        req.params.orderId,
        req.body,
        req.body.status
      );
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
        "handlenedwwwwwwwwwwwwwwwwwwwwwwww>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>-------------------->>>>>>>>>>>wwwwwhhhhhhhhhh-------->>>>>>>>>>>>>>>>>>ssssss============="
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
        const posOrder = this.convertDeliverooOrderToPOS(orderData);
        const result = await this.orderModel.insert(posOrder, 0, 0);

        // Insert order items
        await this.orderModel.insertItem(posOrder, result.insertId);

        // Insert tax information
        await this.orderModel.insertTax(posOrder, result.insertId);
        console.log(`Order ${orderData.id} successfully processed and stored`);
        const socket = WebSocketModule.getInstance();
        socket.sendNotificationToOutlet(1 /* product.outlet_id */, {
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
          };
        } else if (
          orderData.status == "placed" &&
          orderData.status != "canceled"
        ) {
          /**
           * !(ODERSTATUS)Scenario 1
           * @order - Accept a placed ASAP order
           * @note will trigger an order event with placed status to your Orders test webhook -> webhook will need to respond to this accept order by deliveroo Update Order Status endpoint
           */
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
          };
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
  private async handleUpdatedOrder(orderData: any) {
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
      if (orderData.start_preparing_at && orderData.confirm_at) {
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
        };
        await this.dynoSwiggyZomatoOrderModel.updateDeliverooOrderInfo(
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
      };
      await this.dynoSwiggyZomatoOrderModel.updateDeliverooOrderInfo(
        deliveroo_order_info
      );
    }
  }

  private convertDeliverooOrderToPOS(deliverooOrder: any) {
    const dateObj = new Date(deliverooOrder.confirm_at);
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
      business_id: 1,
      outlet_id: 1,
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
