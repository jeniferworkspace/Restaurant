import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { Order } from "../modules/OrderModule";
import { Auth } from "../modules/AuthModule";
import { Common } from "../modules/CommonModel";
import { CommonSendMail } from "../modules/CommonSendMailModel";
import { tableReservation } from "../modules/TableReservationModule";
import { CartProduct } from "../modules/CartProductModule";
import { Product } from "../modules/ProductModule";
import { WebSocketModule } from "../modules/WebSocketModel";
import { PaymentTransactions } from "../modules/PaymentTransactionModule";
import config from "../config/config";
import path from "path";
import { PaymentService } from "../modules/PaymentServiceModule";
import PaymentCardConfigModel from "../modules/PaymentCardConfigModule";
import { error } from "console";
const moment = require("moment");
let messageObj: any;
/**
 * OrderController
 */
class OrderController {
  /**
   * Insert order details
   * @Params token,order details
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static insert = async (req: Request, res: Response) => {
    let params = req.body;
    const currentDate = moment().format("dddd, MMMM D YYYY [at] h:mmA");
    params = {
      ...params,
      base_url: config.base_url,
      currentDate,
      website_url_link:
        req.body.website_url_link == "" ||
        req.body.website_url_link == undefined
          ? config.base_url
          : req.body.website_url_link.endsWith("/")
          ? req.body.website_url_link.slice(0, -1)
          : req.body.website_url_link,
      restaurant_website_url:
        req.body.restaurant_website_url == "" ||
        req.body.restaurant_website_url == undefined
          ? config.base_url
          : req.body.restaurant_website_url.endsWith("/")
          ? req.body.restaurant_website_url.slice(0, -1)
          : req.body.restaurant_website_url,
      outlet_name: req.body.outlet_name,
      website_logo: req.body.website_logo,
    };
    let orderObj = new Order();
    let authObj = new Auth();
    let log_session_id =
      res.locals.jwtPayload == undefined ||
      res.locals.jwtPayload.log_session_id == undefined
        ? 0
        : res.locals.jwtPayload.log_session_id;
    let terminal_id =
      res.locals.jwtPayload == undefined ||
      res.locals.jwtPayload.terminal_id == undefined
        ? 0
        : res.locals.jwtPayload.terminal_id;
    //insert order_hdr
    let auth_param = {
      business_id: params.business_id,
      outlet_id: params.outlet_id,
    };
    authObj
      .settings(auth_param)
      .then(async (settings) => {
        if (
          (settings[0].enable_kot == "1" && params.status == "kot") ||
          params.status == "Draft" ||
          (settings[0].enable_dinein == "1" && params.is_takeaway == "0")
        ) {
          orderObj
            .insert(params, log_session_id, terminal_id)
            .then(async (result) => {
              // insert order items
              orderObj
                .insertItem(params, result.insertId)
                .then((itemResult) => {
                  if (itemResult == 0) {
                    messageObj = req.__("Internal Server Error");
                    res.status(httpcodes["Internal Server Error"]).json({
                      message: {
                        code: messageObj.code,
                        message: messageObj.message,
                        description: "Something went wrong",
                      },
                    });
                  } else {
                    orderObj
                      .updateOrderNo(params, terminal_id, result.insertId)
                      .then(async (orderno_res) => {
                        if (orderno_res == 0) {
                          messageObj = req.__("Internal Server Error");
                          res.status(httpcodes["Internal Server Error"]).json({
                            message: {
                              code: messageObj.code,
                              message: messageObj.message,
                              description: "Something went wrong",
                            },
                          });
                        } else {
                          result = {
                            ...result,
                            order_bill_no: orderno_res.order_bill_no,
                          };
                          const socket = WebSocketModule.getInstance();
                          socket.sendNotificationToOutlet(params.outlet_id, {
                            title: "Update Biller Number",
                            body: orderno_res,
                            type: "bill_no",
                          });
                          if (params.order_from == "2") {
                            let cart_product = new CartProduct();
                            var cart_clear_param = {
                              session_id: params.session_id,
                              customer_id: params.customer_id,
                              item_exists: "0",
                              order_insert_id: result.insertId, //if 0 order placed succussfully with success payment else send order id for update order process
                            };
                            await cart_product.clear_cart(cart_clear_param);
                            socket.sendNotificationToOutlet(params.outlet_id, {
                              title: "A new QR table order placed",
                              body: {
                                order_no: `${orderno_res.order_no}`,
                                order_id: `${result.insertId}`,
                              },
                              type: "qr_order",
                            });
                            socket.sendNotificationToOutlet(params.outlet_id, {
                              title: `KOT order delete`,
                              body: `KOT order delete`,
                              type: "kot_status_change",
                            });
                            socket.sendNotificationToOutlet(params.outlet_id, {
                              title: "An order completed.",
                              body: params.order_no,
                              type: "kot",
                            });
                          } else if (
                            settings[0].enable_kot == "1" &&
                            params.status == "kot"
                          ) {
                            const socket = WebSocketModule.getInstance();
                            socket.sendNotificationToOutlet(params.outlet_id, {
                              title: "A new KOT order placed.",
                              body: `${orderno_res.order_no}`,
                              type: "kot",
                            });
                          } else if (params.table_id != 0) {
                            const socket = WebSocketModule.getInstance();
                            socket.sendNotificationToOutlet(params.outlet_id, {
                              title: "Refresh Dine in page.",
                              body: `${orderno_res.order_no}`,
                              type: "dine_in",
                              table_id: params.table_id,
                            });
                          }
                          if (
                            params.order_tax == undefined ||
                            params.order_tax == null
                          ) {
                            messageObj = req.__("Success");
                            res.status(httpcodes["Ok"]).json({
                              message: {
                                code: messageObj.code,
                                message: messageObj.message,
                                description: messageObj.description,
                              },
                              data: result,
                            });
                          } else {
                            orderObj
                              .insertTax(params, result.insertId)
                              .then((taxResult) => {
                                if (params.order_from != "1") {
                                  messageObj = req.__("Success");
                                  res.status(httpcodes["Ok"]).json({
                                    message: {
                                      code: messageObj.code,
                                      message: messageObj.message,
                                      description: messageObj.description,
                                    },
                                    data: result,
                                  });
                                } else {
                                  //is order placed from online website
                                  params["id"] = result.insertId;
                                  orderObj
                                    .update(params)
                                    .then(async (result) => {
                                      if (params.status == "Settled") {
                                        //update loyalty points for settled order
                                        orderObj
                                          .calculateLoyalty(params)
                                          .then((itemResult) => {
                                            if (itemResult == 0) {
                                              if (params.is_check == "0") {
                                                orderObj
                                                  .update_customer(params)
                                                  .then((customer_res) => {})
                                                  .catch((error) => {
                                                    console.log(error);
                                                    messageObj = req.__(
                                                      "Internal Server Error"
                                                    );
                                                    res
                                                      .status(
                                                        httpcodes[
                                                          "Internal Server Error"
                                                        ]
                                                      )
                                                      .json({
                                                        message: {
                                                          code: messageObj.code,
                                                          message:
                                                            messageObj.message,
                                                          description:
                                                            error.code,
                                                        },
                                                      });
                                                  });
                                              }
                                              let commonObj = new Common();
                                              let commonSendMail =
                                                new CommonSendMail();
                                              const email_template_path =
                                                path.join(
                                                  __dirname,
                                                  "..",
                                                  "emailTemplate",
                                                  "createOrder.hbs"
                                                );
                                              const mailContent =
                                                commonObj.compileTemplate(
                                                  email_template_path,
                                                  params
                                                );
                                              var param = {
                                                email: params.email,
                                                mail_subject:
                                                  "Order placed successfully",
                                                mailContent: mailContent,
                                              };
                                              commonSendMail.mailsend(param);
                                              messageObj = req.__("Success");
                                              res.status(httpcodes["Ok"]).json({
                                                message: {
                                                  code: messageObj.code,
                                                  message: messageObj.message,
                                                  description:
                                                    messageObj.description,
                                                },
                                                data: result,
                                              });
                                            } else {
                                              messageObj = req.__(
                                                "Internal Server Error"
                                              );
                                              res
                                                .status(
                                                  httpcodes[
                                                    "Internal Server Error"
                                                  ]
                                                )
                                                .json({
                                                  message: {
                                                    code: messageObj.code,
                                                    message: messageObj.message,
                                                    description:
                                                      "Something went wrong",
                                                  },
                                                });
                                            }
                                          })
                                          .catch((error) => {
                                            console.log(error);
                                            messageObj = req.__(
                                              "Internal Server Error"
                                            );
                                            res
                                              .status(
                                                httpcodes[
                                                  "Internal Server Error"
                                                ]
                                              )
                                              .json({
                                                message: {
                                                  code: messageObj.code,
                                                  message: messageObj.message,
                                                  description: error.code,
                                                },
                                              });
                                          });
                                      } else {
                                        messageObj = req.__("Success");
                                        res.status(httpcodes["Ok"]).json({
                                          message: {
                                            code: messageObj.code,
                                            message: messageObj.message,
                                            description: messageObj.description,
                                          },
                                          data: result,
                                        });
                                      }
                                    })
                                    .catch((error) => {
                                      console.log(error);
                                      messageObj = req.__(
                                        "Internal Server Error"
                                      );
                                      res
                                        .status(
                                          httpcodes["Internal Server Error"]
                                        )
                                        .json({
                                          message: {
                                            code: messageObj.code,
                                            message: messageObj.message,
                                            description: error.code,
                                          },
                                        });
                                    });
                                }
                              })
                              .catch((error) => {
                                console.log(error);
                                messageObj = req.__("Internal Server Error");
                                res
                                  .status(httpcodes["Internal Server Error"])
                                  .json({
                                    message: {
                                      code: messageObj.code,
                                      message: messageObj.message,
                                      description: error.code,
                                    },
                                  });
                              });
                          }
                        }
                      })
                      .catch((error) => {
                        console.log(error);
                        messageObj = req.__("Internal Server Error");
                        res.status(httpcodes["Internal Server Error"]).json({
                          message: {
                            code: messageObj.code,
                            message: messageObj.message,
                            description: error.code,
                          },
                        });
                      });
                  }
                })
                .catch((error) => {
                  console.log(error);
                  messageObj = req.__("Internal Server Error");
                  res.status(httpcodes["Internal Server Error"]).json({
                    message: {
                      code: messageObj.code,
                      message: messageObj.message,
                      description: error.code,
                    },
                  });
                });
            })
            .catch((error) => {
              console.log(error);
              messageObj = req.__("Internal Server Error");
              res.status(httpcodes["Internal Server Error"]).json({
                message: {
                  code: messageObj.code,
                  message: messageObj.message,
                  description: error.code,
                },
              });
            });
        } else {
          messageObj = req.__("Method Not Allowed");
          res.status(httpcodes["Method Not Allowed"]).json({
            message: {
              code: messageObj.code,
              description:
                "Something went wrong. refresh the settings before proceed",
              message: messageObj.message,
            },
          });
        }
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };

  static automate_customer_order = async (req: Request, res: Response) => {
    try {
      let params = req.body.order_payload;
      let orderObj = new Order();
      const orderResult = await orderObj.insert(params, 0, 0);

      if (!orderResult || !orderResult.insertId) {
        return res.status(500).json({
          message: {
            code: "0005",
            message: "Order Creation Failed",
            description: "Failed to create order header",
          },
        });
      }

      // Step 4: Insert order items
      const itemResult = await orderObj.insertItem(
        params,
        orderResult.insertId
      );

      if (itemResult === 0) {
        return res.status(500).json({
          message: {
            code: "0006",
            message: "Order Items Creation Failed",
            description: "Failed to create order items",
          },
        });
      }

      // Step 5: Update order number
      const orderNoResult = await orderObj.updateOrderNo(
        params,
        0,
        orderResult.insertId
      );

      if (orderNoResult === 0) {
        return res.status(500).json({
          message: {
            code: "0007",
            message: "Order Number Update Failed",
            description: "Failed to update order number",
          },
        });
      }

      // Step 7: Return success response
      const finalResult = {
        insertId: orderResult.insertId,
        order_no: orderNoResult.order_no,
        order_bill_no: orderNoResult.order_bill_no,
        status: "Draft",
      };

      // return res.status(200).json({
      //   message: {
      //     code: "0001",
      //     message: "Success",
      //     description: "Order placed successfully",
      //   },
      //   data: finalResult,
      // });
      const socket = WebSocketModule.getInstance();

      socket.sendNotificationToOutlet(params.outlet_id, {
        title: `New Order Placed by AI Assistant`,
        body: `${req.body.email_data.customer_name}-${orderNoResult.order_no}`,
        type: "order place",
      });
      return res.status(200).json([
        {
          order_payload: req.body.order_payload,
          email_data: {
            ...req.body.email_data,
            subject: `Payment Request - Order ${orderNoResult.order_no}`,
            order_no: orderNoResult.order_no,
          },
          vapi_response: {
            ...req.body.vapi_response,
            order_number: orderNoResult.order_no,
          },
          order_no: orderNoResult.order_no,
          id: orderResult.insertId,
        },
      ]);
    } catch (error) {
      console.log("Order placement error:", error);
      return res.status(500).json({
        message: {
          code: "0008",
          message: "Internal Server Error",
          description: "Something went wrong while placing the order",
        },
      });
    }
  };

  /**
   * Insert splitbill order details
   * @Params token,splitbill order details
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static insertsplitbill = async (req: Request, res: Response) => {
    let params = req.body;
    let orderObj = new Order();
    let log_session_id = res.locals.jwtPayload.log_session_id;
    let terminal_id = res.locals.jwtPayload.terminal_id;
    orderObj
      .insertsplitbill(params, log_session_id, terminal_id)
      .then(async (result) => {
        orderObj
          .updatesplitbill(params, result.insertId)
          .then(async (res) => {});
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: result,
        });
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  /**
   * Update order details
   * @Params token,id,order details
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static updateOrder = async (req: Request, res: Response) => {
    try {
      let params = req.body;

      const orderObj = new Order();
      const cartProductObj = new CartProduct();
      const log_session_id = 0;

      // Update order_hdr details
      const result = await orderObj.orderUpdate(params, log_session_id);

      // Update order items
      const itemResult = await orderObj.orderUpdateItem(params, params.id);
      if (itemResult === 0) {
        throw new Error("Internal Server Error - Updating items failed");
      }
      if (params.order_from == "2") {
        // cartProductObj.clear_cart({
        //   order_insert_id: 0,
        //   customer_id: params.customer_id,
        // });
        const socket = WebSocketModule.getInstance();
        if (
          !params.qr_order_update_in_pos ||
          params.qr_order_update_in_pos == "0"
        ) {
          socket.sendNotificationToOutlet(params.outlet_id, {
            // title: `An existing QR table order was modified at ${params.table_name}`,
            title: `An existing QR table order was modified at ${
              params.split_table_name
                ? `${params.table_name} ${params.split_table_name}`
                : `${params.table_name}`
            } `,
            body: `${params.order_no}`,
            type: "qr_order",
          });
        }

        socket.sendNotificationToOutlet(params.outlet_id, {
          title: `KOT order delete`,
          body: `KOT order delete`,
          type: "kot_status_change",
        });

        socket.sendNotificationToOutlet(params.outlet_id, {
          title: `order Accepted`,
          body: params.id,
          type: "track_order",
        });

        socket.sendNotificationToOutlet(params.outlet_id, {
          title: "An order completed.",
          body: params.order_no,
          type: "kot",
        });
      } else if (params.enable_kot === "1" && params.status === "kot") {
        const socket = WebSocketModule.getInstance();
        socket.sendNotificationToOutlet(params.outlet_id, {
          title: "A new KOT order placed.",
          body: `${params.order_no}`,
          type: "kot",
        });
      }
      // Check and update tax if present
      if (params.order_tax) {
        await orderObj.orderUpdateTax(params, params.id);
      }
      if (
        (params.order_from == "1" &&
          params.status == "Settled" &&
          params.send_mail == "1") ||
        (params.order_from == "1" &&
          params.status == "Draft" &&
          params.send_mail == "1")
      ) {
        params = {
          ...params,
          base_url: config.base_url,
          first_name: params.person_firstname,
          website_url_link:
            params.website_url_link == "" ||
            params.website_url_link == undefined
              ? config.base_url
              : params.website_url_link.endsWith("/")
              ? params.website_url_link.slice(0, -1)
              : params.website_url_link,
          restaurant_website_url:
            params.restaurant_website_url == "" ||
            params.restaurant_website_url == undefined
              ? config.base_url
              : params.restaurant_website_url.endsWith("/")
              ? params.restaurant_website_url.slice(0, -1)
              : params.restaurant_website_url,
          outlet_name: params.outlet_name,
          website_logo: params.website_logo,
        };
        let commonObj = new Common();
        let commonSendMail = new CommonSendMail();
        const mail_template_path = path.join(
          __dirname,
          "..",
          "emailTemplate",
          "orderStatus.hbs"
        );
        const mail_content = commonObj.compileTemplate(
          mail_template_path,
          params
        );
        var param = {
          email: params.person_email,
          business_id: params.business_id,
          outlet_id: params.outlet_id,
          mail_subject: "Order Status",
          mailContent: mail_content,
        };
        commonSendMail.mailsend(param);
      }

      // Send success response after all operations
      const messageObj: any = req.__("Success");
      res.status(httpcodes["Ok"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: messageObj.description,
        },
        data: result,
      });
    } catch (error) {
      console.error(error);
      const messageObj: any = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: "Error",
        },
      });
    }
  };
  /**
   * Update order item for waiter order
   * @Params token,id,order item details
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static UpdateOrderItem = async (req: Request, res: Response) => {
    try {
      let params = req.body;
      const orderObj = new Order();
      // Update order items
      const itemResult = await orderObj.UpdateOrderItem(params);
      if (itemResult === 0) {
        throw new Error("Internal Server Error - Updating items failed");
      }
      // Send success response after all operations
      const messageObj: any = req.__("Success");
      res.status(httpcodes["Ok"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: messageObj.description,
        },
        data: itemResult,
      });
    } catch (error) {
      console.error(error);
      const messageObj: any = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: "Error",
        },
      });
    }
  };
  /**
   * List all order details
   * @Params token,id,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static get = async (req: Request, res: Response) => {
    let params = req;
    let orderObj = new Order();
    let resonse = await orderObj
      .get(params)
      .then((result) => {
        if (result === 0) {
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: "Somthing went wrong",
            },
          });
        } else {
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
            data: result,
            order_count:
              result.data == undefined
                ? result.length
                : result.data.length > 0
                ? result.data[0].total_count
                : 0,
          });
        }
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  /**
   * List all order details for waiter application
   * @Params token,id,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static waiter_order_get = async (req: Request, res: Response) => {
    let params = req;
    let orderObj = new Order();
    let resonse = await orderObj
      .waiter_order_get(params)
      .then((result: any) => {
        if (result === 0) {
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: "Somthing went wrong",
            },
          });
        } else {
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
            data: result,
            order_count:
              result.data == undefined
                ? result.length
                : result.data.length > 0
                ? result.data[0].total_count
                : 0,
          });
        }
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  /**
   * List ready orders and items histroy
   * @Params token,id,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static kot_ready_orders = async (req: Request, res: Response) => {
    let params = req;
    let orderObj = new Order();
    let resonse = await orderObj
      .kot_ready_orders(params)
      .then((result: any) => {
        if (result === 0) {
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: "Somthing went wrong",
            },
          });
        } else {
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
            data: result,
            order_count:
              result.data == undefined
                ? result.length
                : result.data.length > 0
                ? result.data[0].total_count
                : 0,
          });
        }
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  /**
   * List all split order details
   * @Params token,id,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static getsplitorderinfo = async (req: Request, res: Response) => {
    let params = req;
    let orderObj = new Order();
    let resonse = await orderObj
      .getsplitorderinfo(params)
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: result,
        });
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };

  /**
   * Update order details and loyalty points for settled order
   * @Params token,id,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static update = async (req: Request, res: Response) => {
    let params = req.body;
    let orderObj = new Order();
    // update order details
    let resonse = await orderObj
      .update(params)
      .then(async (result) => {
        if (result === 0) {
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description:
                params.id == undefined
                  ? "param id is empty"
                  : "Something went wrong",
            },
          });
        } else {
          let authObj = new Auth();
          let max_order_no: any = await authObj.settings(params);
          const socket = WebSocketModule.getInstance();
          socket.sendNotificationToOutlet(params.outlet_id, {
            title: "Order Settled",
            body: params.id,
            type: "track_order",
          });
          socket.sendNotificationToOutlet(params.outlet_id, {
            title: "Update Biller Number",
            body: {
              order_no: params.order_no,
              order_bill_no: max_order_no[0].max_order_no,
            },
            type: "bill_no",
          });
          if (
            (params.status == "Settled" &&
              params.split_bill_type !== "Item Split") ||
            params.order_deliver_type == "delivery" ||
            params.order_deliver_type == "collection"
          ) {
            //update loyalty points for settled order
            orderObj
              .calculateLoyalty(params)
              .then((itemResult) => {
                if (itemResult == 0) {
                  messageObj = req.__("Internal Server Error");
                  res.status(httpcodes["Internal Server Error"]).json({
                    message: {
                      code: messageObj.code,
                      message: messageObj.message,
                      description: "Something went wrong",
                    },
                  });
                } else {
                  if (params.enable_kot == "1" && params.kotstatus != 4) {
                    const socket = WebSocketModule.getInstance();
                    socket.sendNotificationToOutlet(params.outlet_id, {
                      title: "A new KOT order placed.",
                      body: `${params.order_no}`,
                      type: "kot",
                    });
                  }
                  orderObj
                    .orderUpdateTax(params, params.id)
                    .then(async (taxResult) => {
                      if (
                        params.table_id != 0 ||
                        params.table_id != undefined
                      ) {
                        await orderObj
                          .join_table(params)
                          .then(async (result) => {
                            messageObj = req.__("Success");
                            res.status(httpcodes["Ok"]).json({
                              message: {
                                code: messageObj.code,
                                message: messageObj.message,
                                description: messageObj.description,
                              },
                              data: result,
                            });
                          })
                          .catch((error) => {
                            console.log(error);
                            return 0;
                          });
                      } else {
                        messageObj = req.__("Success");
                        res.status(httpcodes["Ok"]).json({
                          message: {
                            code: messageObj.code,
                            message: messageObj.message,
                            description: messageObj.description,
                          },
                          data: result,
                        });
                      }
                    })
                    .catch((error) => {
                      console.log(error);
                      return 0;
                    });
                }
              })
              .catch((error) => {
                console.log(error);
                messageObj = req.__("Internal Server Error");
                res.status(httpcodes["Internal Server Error"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: error.code,
                  },
                });
              });
          } else {
            messageObj = req.__("Success");
            res.status(httpcodes["Ok"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: messageObj.description,
              },
              data: result,
            });
          }
        }
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  /**
   * Update feedback
   * @Params token,rating_points,feedback,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update_feedback = async (req: Request, res: Response) => {
    let params = req.body;
    let orderObj = new Order();
    // update order rating points and feedback details
    let resonse = await orderObj
      .update_feedback(params)
      .then(async (result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: result,
        });
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  /**
   * Update split bill order details
   * @Params token,id,business_id,outlet_id,split bill order details
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static updatesplitbill = async (req: Request, res: Response) => {
    let params = req.body;
    let orderObj = new Order();
    let resonse = await orderObj
      .updatesplitbill(params, res)
      .then(async (result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: result,
        });
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };

  /**
   * update return order status
   * @Params token,id,business_id,outlet_id,split bill order details
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static returnOrder = async (req: Request, res: Response) => {
    let params = req.body;
    params = {
      ...params,
      base_url: config.base_url,
      website_url_link:
        req.body.website_url_link == "" ||
        req.body.website_url_link == undefined
          ? config.base_url
          : req.body.website_url_link.endsWith("/")
          ? req.body.website_url_link.slice(0, -1)
          : req.body.website_url_link,
      restaurant_website_url:
        req.body.restaurant_website_url == "" ||
        req.body.restaurant_website_url == undefined
          ? config.base_url
          : req.body.restaurant_website_url.endsWith("/")
          ? req.body.restaurant_website_url.slice(0, -1)
          : req.body.restaurant_website_url,
      outlet_name: req.body.outlet_name,
      website_logo: req.body.website_logo,
      name: params.first_name,
    };
    let orderObj = new Order();
    let commonObj = new Common();
    let commonSendMail = new CommonSendMail();
    let paymentTransactions = new PaymentTransactions();
    if (params.order_refund_type == "refund_and_cancel") {
      await PaymentCardConfigModel.getAll(
        params.business_id,
        params.outlet_id,
        "stripe"
      )
        .then(async (stripeConfig: any) => {
          if (stripeConfig.length > 0) {
            let stripe = require("stripe")(stripeConfig[0].secret_key);
            params = {
              ...params,
              refund_type: "payment_refund",
              transactionId: params.transaction_id,
            };
            await paymentTransactions
              .refundPayment(stripe, params)
              .then(async (refund_res: any) => {
                if (refund_res.success) {
                  //refund email send
                  const mail_template_path = path.join(
                    __dirname,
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
                  let resonse = await orderObj
                    .returnOrder(params)
                    .then((result) => {
                      if (result === 0) {
                        messageObj = req.__("Internal Server Error");
                        res.status(httpcodes["Internal Server Error"]).json({
                          message: {
                            code: messageObj.code,
                            message: messageObj.message,
                            description:
                              params.id == undefined
                                ? "Param id is missing"
                                : "Something went wrong",
                          },
                        });
                      } else {
                        messageObj = req.__("Success");
                        res.status(httpcodes["Ok"]).json({
                          message: {
                            code: messageObj.code,
                            message: messageObj.message,
                            description: messageObj.description,
                          },
                          data: result,
                        });
                      }
                    })
                    .catch((error) => {
                      console.log(error);
                      messageObj = req.__("Internal Server Error");
                      res.status(httpcodes["Internal Server Error"]).json({
                        message: {
                          code: messageObj.code,
                          message: messageObj.message,
                          description: error.code,
                        },
                      });
                    });
                } else {
                  messageObj = req.__("Internal Server Error");
                  res.status(httpcodes["Internal Server Error"]).json({
                    message: {
                      code: messageObj.code,
                      message: messageObj.message,
                      description: refund_res.message,
                    },
                  });
                }
              })
              .catch((error) => {
                console.log(error);
                messageObj = req.__("Internal Server Error");
                res.status(httpcodes["Internal Server Error"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: "Something went wrong in refund payment...",
                  },
                });
              });
          } else {
            console.log("stripe config error", error);
            let message = req.__("Bad Request");
            res.status(httpcodes["Ok"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: "Stripe account not configured...",
              },
              error: error,
            });
          }
        })
        .catch((error) => {
          console.log("stripe config error", error);
          let message = req.__("Bad Request");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: "Stripe account not configured...",
            },
            error: error,
          });
        });
    } else {
      let resonse = await orderObj
        .returnOrder(params)
        .then((result) => {
          if (result === 0) {
            messageObj = req.__("Internal Server Error");
            res.status(httpcodes["Internal Server Error"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description:
                  params.id == undefined
                    ? "Param id is missing"
                    : "Something went wrong",
              },
            });
          } else {
            messageObj = req.__("Success");
            res.status(httpcodes["Ok"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: messageObj.description,
              },
              data: result,
            });
          }
        })
        .catch((error) => {
          console.log(error);
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: error.code,
            },
          });
        });
    }
  };
  /**
   * get coupon_loyalty and map with customer
   * @Params token,id,business_id,outlet_id,split bill order details
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static get_coupon_loyalty_values = async (req: Request, res: Response) => {
    let params = req.body;
    let orderObj = new Order();
    if (params.type.toLowerCase() == "coupon") {
      //get coupon loyalty
      let resonse = await orderObj
        .get_coupon_loyalty_values(params)
        .then(async (result) => {
          if (result === 0) {
            messageObj = req.__("Internal Server Error");
            res.status(httpcodes["Internal Server Error"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: "Something went wrong",
              },
            });
          } else {
            if (result.length > 0) {
              var coupon_id = result[0].id;
              //map Coupon with Customer
              orderObj
                .checkCouponCustomerMap(params, coupon_id)
                .then((checkCustomer) => {
                  if (checkCustomer.length > 0) {
                    messageObj = req.__("Valid Coupon");
                    res.status(httpcodes["Ok"]).json({
                      message: {
                        code: messageObj.code,
                        message: messageObj.message,
                        description: messageObj.description,
                      },
                      data: result,
                    });
                  } else {
                    messageObj = req.__("Invalid Coupon");
                    res.status(httpcodes["Ok"]).json({
                      message: {
                        code: messageObj.code,
                        message: messageObj.message,
                        description: messageObj.description,
                      },
                      data: [],
                    });
                  }
                })
                .catch((error) => {
                  messageObj = req.__("Internal Server Error");
                  res.status(httpcodes["Internal Server Error"]).json({
                    message: {
                      code: messageObj.code,
                      message: messageObj.message,
                      description: error.code,
                    },
                  });
                });
            } else {
              messageObj = req.__("Invalid Coupon");
              res.status(httpcodes["Ok"]).json({
                message: {
                  code: messageObj.code,
                  message: messageObj.message,
                  description: messageObj.description,
                },
                data: [],
              });
            }
          }
        })
        .catch((error) => {
          console.log(error);
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: error.code,
            },
          });
        });
    } else {
      let resonse = await orderObj
        .findCustomer(params)
        .then(async (result) => {
          if (result.length > 0) {
            var loyalty_points = result[0].loyalty_points;
            orderObj
              .getLoyaltyRedemtions(params, loyalty_points)
              .then((redeemPoints) => {
                if (redeemPoints.length > 0) {
                  if (result[0].loyalty_points >= redeemPoints[0].redemptions) {
                    let points = redeemPoints[0].points;
                    let value = redeemPoints[0].value;

                    var customerEarnValue = params.value / points;
                    var customerRedeemValue = customerEarnValue * value;

                    var objAry = [
                      {
                        id: 1,
                        coupon_code: params.value,
                        disc_value: customerRedeemValue,
                      },
                    ];

                    messageObj = req.__("Valid Coupon");
                    res.status(httpcodes["Ok"]).json({
                      message: {
                        code: messageObj.code,
                        message: messageObj.message,
                        description: messageObj.description,
                      },
                      data: objAry,
                    });
                  } else {
                    messageObj = req.__("Invalid Coupon");
                    res.status(httpcodes["Ok"]).json({
                      message: {
                        code: messageObj.code,
                        message: "Not a enough points to redeem",
                        description: "Not a enough points to redeem",
                      },
                      data: [],
                    });
                  }
                } else {
                  messageObj = req.__("Invalid Coupon");
                  res.status(httpcodes["Ok"]).json({
                    message: {
                      code: messageObj.code,
                      message: "Not a enough points to redeem",
                      description: "Not a enough points to redeem",
                    },
                    data: [],
                  });
                }
              })
              .catch((error) => {
                messageObj = req.__("Internal Server Error");
                res.status(httpcodes["Internal Server Error"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: error.code,
                  },
                });
              });
          } else {
            messageObj = req.__("Invalid Coupon");
            res.status(httpcodes["Ok"]).json({
              message: {
                code: messageObj.code,
                message: "Not a enough points to redeem",
                description: "Not a enough points to redeem",
              },
              data: [],
            });
          }
        })
        .catch((error) => {
          console.log(error);
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: error.code,
            },
          });
        });
    }
  };
  /**
   * get tables for dine-in
   * @Params token,id,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static tabledetails = async (req: Request, res: Response) => {
    let params = req.query;
    let orderObj = new Order();
    let resonse = await orderObj
      .get_table_details(params)
      .then(async (result: any) => {
        let success = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: success,
          data: result,
        });
      })
      .catch((error: any) => {
        console.log(error);
        res
          .status(httpcodes["Internal Server Error"])
          .json({ error: error.code, message: "Internal Server Error" });
      });
  };
  /**
   * update is anyother user process with same order
   * @Params token,order_id,biller_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static is_order_in_billing = async (req: Request, res: Response) => {
    let params = req.body;
    let orderObj = new Order();
    let resonse = await orderObj
      .is_order_in_billing(req.params.id, params)
      .then(async (result: any) => {
        let success = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: success,
          data: result,
        });
      })
      .catch((error: any) => {
        console.log(error);
        res
          .status(httpcodes["Internal Server Error"])
          .json({ error: error.code, message: "Internal Server Error" });
      });
  };
  /**
   * update order status
   * @Params token,id,order_status,service_person
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update_order_status = async (req: Request, res: Response) => {
    let params = req.body;
    params = {
      ...params,
      base_url: config.base_url,
      website_url_link:
        req.body.website_url_link == "" ||
        req.body.website_url_link == undefined
          ? config.base_url
          : req.body.website_url_link.endsWith("/")
          ? req.body.website_url_link.slice(0, -1)
          : req.body.website_url_link,
      restaurant_website_url:
        req.body.restaurant_website_url == "" ||
        req.body.restaurant_website_url == undefined
          ? config.base_url
          : req.body.restaurant_website_url.endsWith("/")
          ? req.body.restaurant_website_url.slice(0, -1)
          : req.body.restaurant_website_url,
      outlet_name: req.body.outlet_name,
      website_logo: req.body.website_logo,
      name: params.first_name,
    };

    let orderObj = new Order();
    let commonObj = new Common();
    let commonSendMail = new CommonSendMail();
    let paymentTransactions = new PaymentTransactions();
    // const stripeConfigObj = new StripeConfig();
    const mail_template_path = path.join(
      __dirname,
      "..",
      "emailTemplate",
      "orderStatus.hbs"
    );
    const mail_content = commonObj.compileTemplate(mail_template_path, params);
    var param = {
      email: params.person_email,
      business_id: params.business_id,
      outlet_id: params.outlet_id,
      mail_subject: "Order Status",
      mailContent: mail_content,
    };
    if (
      params.order_status == 5 &&
      params.order_refund_type == "refund_and_cancel"
    ) {
      await PaymentCardConfigModel.getAll(
        params.business_id,
        params.outlet_id,
        "stripe"
      )
        .then(async (stripeConfig: any) => {
          if (stripeConfig.length > 0) {
            let stripe = require("stripe")(stripeConfig[0].secret_key);
            params = {
              ...params,
              refund_type: "payment_refund",
              transactionId: params.transaction_id,
            };
            await paymentTransactions
              .refundPayment(stripe, params)
              .then(async (refund_res: any) => {
                if (refund_res.success) {
                  //refund mail send
                  const mail_template_path = path.join(
                    __dirname,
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
                  commonSendMail.mailsend(refund_mail_param);
                  let resonse = await orderObj
                    .update_order_status(params)
                    .then(async (result) => {
                      //order status mail
                      commonSendMail.mailsend(param);
                      messageObj = req.__("Success");
                      res.status(httpcodes["Ok"]).json({
                        message: {
                          code: messageObj.code,
                          message: messageObj.message,
                          description: messageObj.description,
                        },
                        data: result,
                      });
                    })
                    .catch((error) => {
                      console.log(error);
                      messageObj = req.__("Internal Server Error");
                      res.status(httpcodes["Internal Server Error"]).json({
                        message: {
                          code: messageObj.code,
                          message: messageObj.message,
                          description: error.code,
                        },
                      });
                    });
                } else {
                  messageObj = req.__("Internal Server Error");
                  res.status(httpcodes["Internal Server Error"]).json({
                    message: {
                      code: messageObj.code,
                      message: messageObj.message,
                      description: refund_res.message,
                    },
                  });
                }
              })
              .catch((error) => {
                console.log(error);
                messageObj = req.__("Internal Server Error");
                res.status(httpcodes["Internal Server Error"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: "Something went wrong in refund payment...",
                  },
                });
              });
          } else {
            res.status(httpcodes["Ok"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: "stripe a/c is not configured... ",
              },
              data: stripeConfig,
            });
          }
        })
        .catch((error) => {
          console.log("stripe config error", error);
          let message = req.__("Bad Request");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: "Stripe account not configured...",
            },
            error: error,
          });
        });
    } else {
      //if call this API for only online orders no need to handle this else part change as single /one functionality base
      let resonse = await orderObj
        .update_order_status(params)
        .then(async (result) => {
          commonSendMail.mailsend(param);
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
            data: result,
          });
        })
        .catch((error) => {
          console.log("error in update order status", error);
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: error.code,
            },
          });
        });
    }
  };
  /**
   * get pending orders in dine in
   * @Params token,id,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static unclear_tbl_orders = async (req: Request, res: Response) => {
    let params = req.query;
    let orderObj = new Order();
    let resonse = await orderObj
      .unclear_tbl_orders(params)
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: result,
        });
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  static get_tbl_orders = async (req: Request, res: Response) => {
    let params = req.query;
    let orderObj = new Order();
    let resonse = await orderObj
      .tbl_orders({
        business_id: params.business_id,
        outlet_id: params.outlet_id,
        customer_id: params.customer_id,
        table_id: params.table_id,
      })
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: result,
        });
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  /**
   * update dine in order status
   * @Params token,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update_unclear_orders = async (req: Request, res: Response) => {
    let params = req.body;
    let orderObj = new Order();
    // update order details
    let resonse = await orderObj
      .update_unclear_orders(params)
      .then(async (result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: result,
        });
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  /**
   * Take order with merge table
   * @Params token,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static join_table = async (req: Request, res: Response) => {
    let params = req.body;
    let orderObj = new Order();
    // update order details
    let resonse = await orderObj
      .join_table(params)
      .then(async (result) => {
        const socket = WebSocketModule.getInstance();
        socket.sendNotificationToOutlet(params.outlet_id, {
          title: "Refresh Dine in page.",
          body: "tbl merge",
          type: "dine_in",
          table_id: params.merge_tbl_id.join(", "),
        });
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: result,
        });
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  /**
   * Split table
   * @Params token,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static split_table = async (req: Request, res: Response) => {
    let params = req.body;
    let orderObj = new Order();
    // update order details
    let resonse = await orderObj
      .split_table(params)
      .then(async (result) => {
        const socket = WebSocketModule.getInstance();
        socket.sendNotificationToOutlet(params.outlet_id, {
          title: "Refresh Dine in page.",
          body: "tbl split",
          type: "dine_in",
          table_id: params.table_id,
        });
        if (result == 1) {
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
            data: result,
          });
        } else if (result == 0) {
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: "Orders placed with splited table...",
              description: "Orders placed with splited table...",
            },
            data: result,
          });
        } else {
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: "you could not split table bellow " + result,
              description: "you could not split table bellow " + result,
            },
            data: result,
          });
        }
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  static getOrdersCount = async (req: Request, res: Response) => {
    let params = req.query;
    let orderObj = new Order();
    let resonse = await orderObj
      .getOrdersCount(params)
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: result,
        });
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
}

export default OrderController;
