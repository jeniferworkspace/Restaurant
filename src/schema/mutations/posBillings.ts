/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLBoolean, GraphQLID, GraphQLString } from "graphql";
import { MessageType } from "../typedefs/messages";
import { getManager, Like } from "typeorm";
import { WebSocketModule } from "../../modules/WebSocketModel";
import PaymentCardConfigModel from "../../modules/PaymentCardConfigModule";
import { PaymentTransactions } from "../../modules/PaymentTransactionModule";
import path from "path";
import { Common } from "../../modules/CommonModel";
import { CommonSendMail } from "../../modules/CommonSendMailModel";
import config from "../../config/config";

import { first } from "underscore";
// Cancel  Orders
export const CANCEL_ORDER = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    reason: { type: GraphQLString },
    type: { type: GraphQLString },
    request_from: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    order_no: { type: GraphQLString },
    restaurant_website_url: { type: GraphQLString },
    outlet_name: { type: GraphQLString },
    website_logo: { type: GraphQLString },
    website_url_link: { type: GraphQLString },
    order_refund_type: { type: GraphQLString },
    card_payment_type: { type: GraphQLString },
    transaction_id: { type: GraphQLString },
    first_name: { type: GraphQLString },
    person_email: { type: GraphQLString },
    amount: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    let {
      id,
      reason,
      type,
      request_from,
      order_no,
      outlet_id,
      restaurant_website_url,
      website_logo,
      website_url_link,
      outlet_name,
      order_refund_type,
      card_payment_type,
      business_id,
      transaction_id,
      amount,
      first_name,
      person_email,
    } = args;

    let paymentTransactions = new PaymentTransactions();

    if (type == "delete") {
      var entityManager = getManager();
      let status = {
        is_active: "0",
        last_update_biller_id: context.contextReq.locals.jwtPayload.userId,
      };
      let updateCancel = "UPDATE ps_m_order_hdr SET? where id=? ";
      var updateResult = await entityManager.query(updateCancel, [status, id]);
      const socket = WebSocketModule.getInstance();
      socket.sendNotificationToOutlet(outlet_id, {
        title: `KOT order delete`,
        body: `KOT order delete`,
        type: "kot_status_change",
      });
      var data = {
        successful: 1,
        data: updateResult,
        message: context.contextReq.__("Deleted Successfully"),
      };
      return data;
    } else if (type == "close_order") {
      var entityManager = getManager();
      let status = {
        status: "Settled",
        order_status: 4,
        reason: "Order closed in admin",
        last_update_biller_id: context.contextReq.locals.jwtPayload.userId,
      };
      let updateCancel = "UPDATE ps_m_order_hdr SET? where id=? ";
      var updateResult = await entityManager.query(updateCancel, [status, id]);
      var data = {
        successful: 1,
        data: updateResult,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    } else {
      var entityManager = getManager();
      var sql = "SELECT * FROM ps_m_order_hdr where  id=?";
      var result = await entityManager.query(sql, [id]);

      if (
        result[0].order_status == 1 ||
        request_from == "1" ||
        request_from == "2"
      ) {
        let status = {
          status: "Cancelled",
          order_status: 5,
          reason: reason,
          rtn_cancel_biller_id: context.contextReq.locals.jwtPayload.userId,
        };
        let updateCancel = "UPDATE ps_m_order_hdr SET? where id=? ";

        // Refund amount
        if (
          order_refund_type == "refund_and_cancel" &&
          card_payment_type == "stripe"
        ) {
          try {
            const stripeConfig = await PaymentCardConfigModel.getAll(
              business_id,
              outlet_id,
              "stripe"
            );

            if (stripeConfig.length > 0) {
              let stripe = require("stripe")(stripeConfig[0].secret_key);
              let params = {
                ...args,
                refund_type: "payment_refund",
                transactionId: transaction_id,
                name: first_name,
                base_url: config.base_url,
              };

              try {
                const refund_res = await paymentTransactions.refundPayment(
                  stripe,
                  params
                );

                if (refund_res.success) {
                  let commonObj = new Common();
                  let commonSendMail = new CommonSendMail();
                  const mail_template_path = path.join(
                    __dirname,
                    "..",
                    "..",
                    "emailTemplate",
                    "refundPayment.hbs"
                  );
                  const mail_content = commonObj.compileTemplate(
                    mail_template_path,
                    params
                  );
                  var refund_mail_param = {
                    email: params.person_email,
                    business_id: params.business_id,
                    outlet_id: params.outlet_id,
                    mail_subject: "Refund Payment",
                    mailContent: mail_content,
                  };
                  //refund mail send
                  commonSendMail.mailsend(refund_mail_param);
                  var updateResult = await entityManager.query(updateCancel, [
                    status,
                    id,
                  ]);
                  await entityManager.query(
                    "UPDATE ps_m_order_item SET status = ? where o_hdr_id=?",
                    ["Cancelled", id]
                  );

                  // Send notification if not from admin
                  if (request_from != "1") {
                    const socket = WebSocketModule.getInstance();
                    socket.sendNotificationToOutlet(outlet_id, {
                      title: "Order Cancelled.",
                      body: `${order_no} `,
                      type: "order place",
                    });
                  }

                  return {
                    successful: 1,
                    data: updateResult,
                    message: context.contextReq.__("Success"),
                  };
                } else {
                  return {
                    successful: 0,
                    message: refund_res.message,
                  };
                }
              } catch (error: any) {
                console.log(error);
                return {
                  successful: 0,
                  message: `${error.code} - Refund failed`,
                };
              }
            } else {
              return {
                successful: 0,
                message: "Stripe account not configured...",
              };
            }
          } catch (error) {
            console.log("stripe config error", error);
            return {
              successful: 0,
              message: "Stripe account not configured...",
            };
          }
        } else {
          // Handle non-refund cancellation
          var updateResult = await entityManager.query(updateCancel, [
            status,
            id,
          ]);
          await entityManager.query(
            "UPDATE ps_m_order_item SET status = ? where o_hdr_id=?",
            ["Cancelled", id]
          );

          if (request_from != "1") {
            const socket = WebSocketModule.getInstance();
            socket.sendNotificationToOutlet(outlet_id, {
              title: "Order Cancelled.",
              body: request_from == "2" ? id : `${order_no} `,
              type: request_from == "2" ? "track_order" : "order place",
            });
          }

          return {
            successful: 1,
            data: updateResult,
            message: context.contextReq.__("Success"),
          };
        }
      } else if (result[0].order_status == 5) {
        return {
          successful: 0,
          message:
            "Apologies, but the order was cancelled due to unforeseen circumstances.",
        };
      } else {
        return {
          successful: 0,
          message:
            "The order has been moved to the kitchen, and you cannot cancel the order.",
        };
      }
    }
  },
};
// Close kot Orders
export const CLOSE_KOT_ORDER = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    kotstatus: { type: GraphQLString },
    order_status: { type: GraphQLString },
    cooking_start_time: { type: GraphQLString },
    cooking_end_time: { type: GraphQLString },
    is_recall_order: { type: GraphQLString },
    request_from: { type: GraphQLString },
    item_id: { type: GraphQLID },
    cooking_btn_status: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    prepared_count: { type: GraphQLID },
    item_complete: { type: GraphQLBoolean },
  },
  async resolve(parent: any, args: any, context: any) {
    const {
      id,
      kotstatus,
      order_status,
      cooking_start_time,
      cooking_end_time,
      cooking_btn_status,
      outlet_id,
      item_id,
      item_complete,
      is_recall_order,
      prepared_count,
      request_from,
    } = args;
    var entityManager = getManager();
    let status = {
      kotstatus: kotstatus,
      order_status: order_status,
      cooking_start_time: cooking_start_time,
      cooking_end_time: cooking_end_time,
      cooking_btn_status: cooking_btn_status,
      is_recall_order: is_recall_order == undefined ? "0" : is_recall_order,
    };
    if (request_from == "2") {
      const socket = WebSocketModule.getInstance();
      socket.sendNotificationToOutlet(outlet_id, {
        title: `item kot status update`,
        body: id,
        type: "track_order",
      });
    }
    if (item_id == 0 || item_id == undefined) {
      if (kotstatus == "4") {
        let item_data = await entityManager.query(
          "select * from ps_m_order_item WHERE o_hdr_id=? ",
          [id]
        );
        for (const item of item_data) {
          await entityManager.query(
            "UPDATE ps_m_order_item SET  prepared_count=?, addon=? WHERE id=? and status not in ('Cancelled','Hold')",
            [
              // kotstatus, //kotstatus 4 = Finished,  kotstatus 2 = Queue
              item.quantity,
              item.addon == "" || item.addon == null
                ? item.addon
                : JSON.stringify(
                    JSON.parse(item.addon).map((addon: any) => ({
                      ...addon,
                      prepared_count: addon.quantity,
                    }))
                  ),
              item.id,
            ]
          );
        }
        await entityManager.query(
          "UPDATE ps_m_order_hdr SET order_status=?, kot_ready_time=current_timestamp() where id=? ",
          [3, id]
        );
      }
      let updateKotStatus = "UPDATE ps_m_order_hdr SET ? where id=?";
      var updateResult = await entityManager.query(updateKotStatus, [
        status,
        id,
      ]);
      const socket = WebSocketModule.getInstance();
      socket.sendNotificationToOutlet(outlet_id, {
        title: `KOT Order status changed`,
        body: `KOT Order - ${
          kotstatus == 1
            ? "Deleted"
            : kotstatus == 2
            ? "Queue"
            : kotstatus == 3
            ? "Preparing"
            : kotstatus == 4
            ? "Ready"
            : ""
        }.`,
        type: "kot_status_change",
      });
      var data = {
        successful: 1,
        data: updateResult,
        message: context.contextReq.__("Success"),
      };
      return data;
    } else {
      try {
        let updateResult = await entityManager.query(
          "UPDATE ps_m_order_item SET kotStatus=?,prepared_count=? WHERE id=? ",
          [item_complete == true ? 4 : 2, prepared_count, item_id]
        );
        const socket = WebSocketModule.getInstance();
        socket.sendNotificationToOutlet(outlet_id, {
          title: `KOT order item status changed`,
          body: ``,
          type: "kot_status_change",
        });

        var data = {
          successful: 1,
          data: updateResult,
          message: context.contextReq.__("Success"),
        };
        return data;
      } catch (error) {
        console.log(error);
      }
    }
  },
};

//bulk kot orders complete status update
export const BULK_KOT_ORDER_CLOSE = {
  type: MessageType,
  args: {
    order_ids: { type: GraphQLString }, // Comma separated IDs or "all"
    type: { type: GraphQLString }, // "delete" or "ready"
    date: { type: GraphQLString },
    business_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { order_ids, type, date, outlet_id } = args;
    var entityManager = getManager();

    try {
      // Get order IDs based on input
      let targetOrderIds: string[] = [];

      if (order_ids.toLowerCase() === "all") {
        // Get all orders for the given date
        const orders = await entityManager.query(
          "SELECT id FROM ps_m_order_hdr WHERE is_active = '1' and DATE(c_ts) = ? AND outlet_id = ? and status='Settled' and is_takeaway = '1' and order_Status in (2,3) and (order_from <> '1' or order_from is null)",
          [date, outlet_id]
        );
        targetOrderIds = orders.map((order: any) => order.id);
      } else {
        targetOrderIds = order_ids.split(",").map((id: string) => id.trim());
      }

      if (targetOrderIds.length === 0) {
        return {
          successful: 0,
          message: "No orders found",
        };
      }

      if (type.toLowerCase() === "delete") {
        // Handle deletion (update is_active)
        await entityManager.query(
          "UPDATE ps_m_order_hdr SET is_active = '0' WHERE id IN (?)",
          [targetOrderIds]
        );
      } else if (type.toLowerCase() === "ready") {
        // Handle ready status updates
        for (const orderId of targetOrderIds) {
          // Update order header
          await entityManager.query(
            "UPDATE ps_m_order_hdr SET kotStatus = 4, order_status = 4, kot_ready_time = CURRENT_TIMESTAMP() WHERE id = ?",
            [orderId]
          );

          // Get and update order items
          const items = await entityManager.query(
            "SELECT * FROM ps_m_order_item WHERE o_hdr_id = ?",
            [orderId]
          );

          for (const item of items) {
            await entityManager.query(
              "UPDATE ps_m_order_item SET kotstatus = 4, prepared_count = ?, addon = ? WHERE id = ?",
              [
                item.quantity,
                item.addon == "" || item.addon == null
                  ? item.addon
                  : JSON.stringify(
                      JSON.parse(item.addon).map((addon: any) => ({
                        ...addon,
                        prepared_count: addon.quantity,
                      }))
                    ),
                item.id,
              ]
            );
          }
        }
      } else {
        return {
          successful: 0,
          message: "Invalid operation type. Must be 'delete' or 'ready'",
        };
      }

      // Send WebSocket notification
      const socket = WebSocketModule.getInstance();
      socket.sendNotificationToOutlet(outlet_id, {
        title: `Bulk KOT Order Update`,
        body: `${targetOrderIds.length} KOT Orders ${
          type === "delete" ? "Deleted" : "Marked as Ready"
        }`,
        type: "kot_status_change",
      });

      return {
        successful: 1,
        message: context.contextReq.__("Success"),
        affected_orders: targetOrderIds,
      };
    } catch (error: any) {
      console.error("Bulk KOT Operation Error:", error);
      return {
        successful: 0,
        message: context.contextReq.__("Operation failed"),
        error: error.message,
      };
    }
  },
};
