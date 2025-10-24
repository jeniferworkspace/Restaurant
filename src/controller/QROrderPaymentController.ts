import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import config from "../config/config";
import path from "path";
import PaymentCardConfigModule from "../modules/PaymentCardConfigModule";
import { OnlinePayment } from "../modules/OnlinePaymentModule";
import { Common } from "../modules/CommonModel";
import { CommonSendMail } from "../modules/CommonSendMailModel";
import { PaymentTransactions } from "../modules/PaymentTransactionModule";
import { Order } from "../modules/OrderModule";
import { CartProduct } from "../modules/CartProductModule";
import { PaymentService } from "../modules/PaymentServiceModule";
import PaymentCardConfigModel from "../modules/PaymentCardConfigModule";
import { WebSocketModule } from "../modules/WebSocketModel";
const moment = require("moment");
const YOUR_DOMAIN = config.base_url;
let cart_data;
let payment_session_id: any;
let payment_session_url: any;
let stripe: any;
let messageObj: any;
let order_api_type: any;
/**
 * StripeConfigurationController
 */
class QRPaymentController {
  /**
   * QR order payment integration
   * @Params token,Stripe Configuration details, Cart details, Customer email
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static qr_payments = async (req: Request, res: Response) => {
    try {
      const currentDate = moment().format("dddd, MMMM D YYYY [at] h:mmA");
      let { product } = req.body;
      product = {
        ...product,
        base_url: config.base_url,
        currentDate,
      };
      cart_data = product;
      let order_insert_id = product.order_insert_id;
      let order_no = product.order_no;
      console.log(
        product.pay_by,
        product.card_payment_type,
        product.session_id,
        product.session_id,
        "sesssssssssssssoioooooooooonnn",
        "product.card_payment_typeproduct.card_payment_type"
      );
      if (product.pay_by == "Card" && product.card_payment_type == "stripe") {
        await PaymentCardConfigModule.getAll(
          product.business_id,
          product.outlet_id,
          "stripe"
        )
          .then((stripeConfig) => {
            console.log(stripeConfig);
            // check business_id and outlet id with type as stripe ......here need to check is stripe / dojo payment based on that need to implement
            if (stripeConfig.length > 0) {
              stripe = require("stripe")(stripeConfig[0].secret_key);
              processOrder(product, order_insert_id, order_no, stripe);
            } else {
              let message = req.__("Bad Request");
              res.status(httpcodes["Ok"]).json({
                message: {
                  code: messageObj.code,
                  message: messageObj.message,
                  description: messageObj.description,
                },
                data: stripeConfig,
              });
            }
          })
          .catch((error) => {
            console.log(error);
            let message = req.__("Bad Request");
            res.status(httpcodes["Ok"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: messageObj.description,
              },
              error: error,
            });
          });
      } else if (product.pay_by == "Cash") {
        processOrder(product, order_insert_id, order_no, stripe);
      } else if (
        product.pay_by == "Card" &&
        product.card_payment_type == "dojo"
      ) {
        processOrder(product, order_insert_id, order_no, stripe);
      }
    } catch (error) {
      console.log(error);
      res.status(httpcodes["Internal Server Error"]).json({ data: 0 });
    }
    // Implement order insert or update process before the payment
    async function processOrder(
      product: any,
      order_insert_id: any,
      order_no: any,
      stripe: any
    ) {
      // console.log(
      //   order_api_type,
      //   product.status,
      //   order_insert_id,
      //   "beforeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeehhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhorder_insert_idorder_insert_idorder_insert_id"
      // );
      let log_session_id = 0;
      let terminal_id = 0;
      let orderObj = new Order();

      if (order_insert_id == 0 || order_insert_id == undefined) {
        order_api_type = "insert";
        product.status = "Draft";

        //insert order_hdr
        orderObj
          .insert(product, log_session_id, terminal_id)
          .then(async (result) => {
            // insert order items
            orderObj
              .insertItem(product, result.insertId)
              .then((itemResult) => {
                //update order number
                orderObj
                  .updateOrderNo(product, terminal_id, result.insertId)
                  .then(async (orderno_res: any) => {
                    console.log(
                      orderno_res,
                      orderno_res.order_no,
                      product.session_id,
                      "sesssssssssssssoioooooooooonnn",
                      "orderno_res.order_novvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv"
                    );
                    order_no = orderno_res.order_no;
                    if (
                      product.order_tax == undefined ||
                      product.order_tax == null
                    ) {
                      payment(
                        result.insertId,
                        orderno_res.order_no,
                        product,
                        stripe
                      );
                    } else {
                      orderObj
                        .insertTax(product, result.insertId)
                        .then((taxResult) => {
                          payment(
                            result.insertId,
                            orderno_res.order_no,
                            product,
                            stripe
                          );
                        })
                        .catch((error) => {
                          console.log(error);
                          messageObj = req.__("Internal Server Error");
                          res.status(httpcodes["Internal Server Error"]).json({
                            message: {
                              code: messageObj.code,
                              description: error.code,
                              message: messageObj.message,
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
                        description: error.code,
                        message: messageObj.message,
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
                    description: error.code,
                    message: messageObj.message,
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
                description: error.code,
                message: messageObj.message,
              },
            });
          });
      } else {
        order_api_type = "update";
        product.status = product.status;
        //update order_hdr details
        orderObj
          .orderUpdate(product, log_session_id)
          .then(async (result) => {
            console.log(
              product.order_from,
              "yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy"
            );
            //update order items
            orderObj
              .orderUpdateItem(product, order_insert_id)
              .then((itemResult) => {
                if (
                  product.order_tax == undefined ||
                  product.order_tax == null
                ) {
                  payment(order_insert_id, order_no, product, stripe);
                } else {
                  orderObj
                    //update tax for inserted order id
                    .orderUpdateTax(product, product.id)
                    .then((taxResult) => {
                      payment(order_insert_id, order_no, product, stripe);
                    })
                    .catch((error) => {
                      console.log(error);
                      messageObj = req.__("Internal Server Error");
                      res.status(httpcodes["Internal Server Error"]).json({
                        message: {
                          code: messageObj.code,
                          description: error.code,
                          message: messageObj.message,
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
                    description: error.code,
                    message: messageObj.message,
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
                description: error.code,
                message: messageObj.message,
              },
            });
          });
      }
      // console.log(
      //   order_api_type,
      //   product.status,
      //   order_insert_id,
      //   "afterrrrrrrrrrrrrrrrrrrrrrrrrrrrhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhorder_insert_idorder_insert_idorder_insert_id"
      // );
    }
    // Integrate payment process based on payment types
    async function payment(id: any, order_no: any, product: any, stripe: any) {
      console.log(
        order_no,
        product.status,
        parseFloat(product.total),
        parseFloat(product.tip_amount),
        parseFloat(product.total) + parseFloat(product.tip_amount) * 100,
        product.total,
        parseFloat(product.total) + parseFloat(product.tip_amount) * 100,
        // Math.round(
        //   parseFloat(product.total) + parseFloat(product.tip_amount) * 100
        // ),
        "product.statusproduct.statuspmnetfunctionnnnnnnnnnnnnnnnnnnnnnnnnn"
      );
      const onlinePayment = new OnlinePayment();
      const commonObj = new Common();
      let order_insert_id = id;
      if (order_insert_id == 0) {
        let order_id = await onlinePayment.getId(
          product.business_id,
          product.outlet_id,
          product.customer_id,
          product.session_id
        );
        order_no = order_no;
        product.order_no = order_no;
        order_insert_id = order_id[0].id;
      } else {
        order_no = order_no; //product.order_no;
        product.order_no = order_no;
        order_insert_id = id;
      }
      let Loyalty_args = {
        total: product.total,
        id: order_insert_id,
        outlet_id: product.outlet_id,
        business_id: product.business_id,
        type: product.type,
        p_type: product.p_type,
        card_machine: product.card_machine,
        transaction_no: commonObj.randomNumberGenerator(), //Math.floor(Math.random() * (10000 - 1 + 1)) + 1,
        given_amount: product.given_amount,
        balance: product.balance,
        status: product.status,
        sub_total: product.sub_total,
        actual_amount: product.actual_amount,
        redeem_points: product.redeem_points,
        redeem_value: product.redeem_value,
        coupon_code: product.coupon_code,
        coupon_discount: product.coupon_discount,
        coupon_id: product.coupon_id,
        customer_id: product.customer_id,
        order_from: product.order_from,
        is_other_pay: product.is_other_pay,
        order_no: order_no,
        website_url: product.website_url,
        discount: product.discount,
        tax: product.tax,
        delivery_charge: product.delivery_charge,
        postcode: product.postcode,
        customer_type: product.customer_type,
        order_deliver_type: product.order_deliver_type,
        order_arrival_time: product.order_arrival_time,
        session_id: product.session_id,
        tip_percentage: product.tip_percentage,
        address: product.address,
        person_mobile: product.person_mobile,
        tip_amount: product.tip_amount,
        online_support_email: product.online_support_email,
        enable_send_res_email: product.enable_send_res_email,
        enable_send_online_support_email:
          product.enable_send_online_support_email,
        order_deliver_time: product.order_deliver_time,
        payment_session_id: product.payment_session_id,
        order_id: order_insert_id,
        customer_email: product.person_email,
        kotstatus: product.kotstatus,
        order_status: product.order_status,
        customer_mobile: product.person_mobile,
        table_id: product.table_id,
        payment_intent_id: commonObj.randomNumberGenerator(),
        charge_id: "",
        amount: product.total,
        unit_amount: Math.round(
          parseFloat(product.additional_payment_due) * 100
        ),
        paid_amount: 0.0,
        refund_amount: 0.0,
        payment_method: "card",
        currency: product.currency_code,
        payment_for: "website order place",
        mgnt_disc_amt: product.mgnt_disc_amt,
        mgnt_disc_pct: product.mgnt_disc_pct,
        order_notes: product.order_notes,
        card_payment_type: product.card_payment_type,
        transaction_id: product.transaction_id,
        email: product.email,
      };
      if (product.pay_by === "Card" && product.card_payment_type == "stripe") {
        // get stripe a/c keys for integrate stripe payment
        try {
          const base64Payload = Buffer.from(
            JSON.stringify(Loyalty_args)
          ).toString("base64");
          //Set params to send in success or cancel url for loyalty/coupon calculation
          let card_params = {
            success_url:
              `${YOUR_DOMAIN}api/v1/qrOrderPayment/payment/success` +
              "?data=" +
              base64Payload,
            cancel_url:
              `${YOUR_DOMAIN}api/v1/qrOrderPayment/payment/cancel` +
              "?data=" +
              base64Payload,
            currency_code: product.currency_code,
            name: `ORDER NUMBER: ${order_no}`,
            // unit_amount:
            //   parseFloat(product.total) + parseFloat(product.tip_amount) * 100,
            unit_amount: Math.round(
              parseFloat(product.additional_payment_due) * 100
            ),
            order_no: order_no,
            order_id: order_insert_id,
            business_id: product.business_id,
            outlet_id: product.outlet_id,
          };
          console.log(card_params, "card_paramscard_params");
          let payment_process = new PaymentService();
          await payment_process
            .stripe_payment(card_params, stripe)
            .then(async (payment_res) => {
              payment_session_id = payment_res.id;
              payment_session_url = payment_res.url;
              console.log(
                payment_res.id,
                payment_session_id,
                payment_session_url,
                "payment_session_urlpayment_session_url"
              );
              let paymentTransaction = new PaymentTransactions();
              //insert initiated payment transaction details for the order stripe payment
              await paymentTransaction
                .savePaymentTransaction({
                  ...Loyalty_args,
                  session_id: payment_session_id,
                  session_url: payment_session_url,
                  status: "pending",
                })
                .then(async (transaction_res) => {
                  // messageObj = req.__("Success");
                  // res.status(httpcodes_1.httpcodes["Created"]).json({
                  //   message: {
                  //     code: messageObj.code,
                  //     description: messageObj.code,
                  //     message: messageObj.message,
                  //   },
                  //   data: {
                  //     id: payment_res.id,
                  //     order_no: order_no,
                  //     order_insert_id: order_insert_id,
                  //     type: "card",
                  //   },
                  // });
                })
                .catch((error) => {
                  console.log(error);
                  messageObj = req.__("Internal Server Error");
                  res.status(httpcodes["Internal Server Error"]).json({
                    message: {
                      code: messageObj.code,
                      description: error.code,
                      message: messageObj.message,
                    },
                  });
                });
              messageObj = req.__("Success");
              res.status(httpcodes["Created"]).json({
                message: {
                  code: messageObj.code,
                  description: messageObj.code,
                  message: messageObj.message,
                },
                data: {
                  id: payment_res.id,
                  order_no: order_no,
                  order_insert_id: order_insert_id,
                  type: "card",
                },
              });
            })
            .catch((error) => {
              console.log(error);
              messageObj = req.__("Internal Server Error");
              res.status(httpcodes["Internal Server Error"]).json({
                message: {
                  code: messageObj.code,
                  description: "Stripe Error",
                  message: "stripe error",
                },
              });
            });
        } catch (error) {
          console.log(error);
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              description: "Stripe Authentication Error",
              message: "stripe error",
            },
          });
        }
      } else {
        // cash payment
        let order = new Order();
        let cart_product = new CartProduct();
        try {
          const parsedData = JSON.parse(product.order_arrival_time);
          if (
            typeof parsedData === "object" &&
            (parsedData === null || parsedData === void 0
              ? void 0
              : parsedData.label)
          ) {
            product.order_arrival_time = parsedData.label;
          }
        } catch (error) {
          product.order_arrival_time = product.order_arrival_time;
        }
        order
          .calculateLoyalty(Loyalty_args)
          .then((loyalty_res) => {
            if (product.card_payment_type == "dojo") {
              messageObj = req.__("Success");
              res.status(httpcodes["Created"]).json({
                message: {
                  code: messageObj.code,
                  description: messageObj.code,
                  message: messageObj.message,
                },
                data: {
                  order_insert_id: order_insert_id,
                  order_no: order_no,
                  type: "card",
                },
              });
            } else {
              var param = {
                session_id: product.session_id,
                business_id: product.business_id,
                outlet_id: product.outlet_id,
                customer_id: product.customer_id,
                item_exists: "1",
                order_insert_id: order_insert_id, //if 0 order placed succussfully with success payment else send order id for update order process
              };
              const socket = WebSocketModule.getInstance();
              order_api_type == "insert"
                ? socket.sendNotificationToOutlet(product.outlet_id, {
                    title: "A new QR table order placed",
                    body: `${product.order_no}`,
                    type: "qr_order",
                  })
                : socket.sendNotificationToOutlet(product.outlet_id, {
                    title: `An existing QR table order was modified at ${
                      product.split_table_name
                        ? `${product.table_name} (${product.split_table_name})`
                        : `${product.table_name}`
                    } `,
                    body: `${product.order_no}`,
                    type: "qr_order",
                  });
              cart_product
                .clear_cart(param)
                .then((cart_res) => {
                  messageObj = req.__("Success");
                  res.status(httpcodes["Created"]).json({
                    message: {
                      code: messageObj.code,
                      description: messageObj.code,
                      message: messageObj.message,
                    },
                    data: {
                      order_insert_id: id,
                      order_no: order_no,
                      type: "cash",
                    },
                  });
                })
                .catch((error) => {
                  messageObj = req.__("Internal Server Error");
                  res.status(httpcodes["Internal Server Error"]).json({
                    message: {
                      code: messageObj.code,
                      description: error,
                      message: messageObj.message,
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
                description: error,
                message: messageObj.message,
              },
            });
          });
      }
    }
  };
  //  payment success
  static success = async (req: Request, res: Response) => {
    const base64Payload: any = req.query.data;
    let params = JSON.parse(
      Buffer.from(base64Payload, "base64").toString("utf-8")
    );
    let order = new Order();
    let paymentTransaction = new PaymentTransactions();
    let paymentService = new PaymentService();
    params.status = order_api_type == "insert" ? "Settled" : params.status;
    params.transaction_no = params.transaction_no;
    await order
      .update_payment_status(params)
      .then(async (order_status) => {
        // console.log(`${params.website_url}/order-success`);
        // res.redirect(`https://mangomiststockport.eezzypos.com/order-success`);
        // send order confomation mail to the customer
        // const socket = WebSocketModel_1.WebSocketModule.getInstance();
        // let cart_product = new CartProductModule_1.CartProduct();
        // socket.sendNotificationToOutlet(params.outlet_id, {
        //   title: "A order placed.",
        //   body: params.order_no,
        //   type: "order place",
        // });
        let transaction_res;
        let session_data;
        if (params.card_payment_type == "stripe") {
          console.log(
            params.status,
            order_api_type,
            payment_session_id,
            params.payment_session_id,
            "payment_session_urlpayment_session_url"
          );
          session_data = await paymentService.getPaymentIntentFromSession(
            stripe,
            payment_session_id
          );
          transaction_res = await paymentTransaction.savePaymentTransaction({
            ...params,
            paid_amount: params.amount,
            payment_intent_id: session_data.payment_intent,
            session_id: payment_session_id,
            session_url: payment_session_url,
            status: "completed",
          });
        }
        params.payment_intent_id =
          params.card_payment_type == "dojo"
            ? (
                await PaymentCardConfigModule.order_by_intent({
                  order_id: params.id,
                })
              )[0].transaction_id
            : params.payment_intent_id;
        console.log(
          params.status,
          params.order_status,
          params.session_id,
          params.customer_id,
          params.id,
          order_api_type,
          "payment_session_urlpayment_session_urljjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjj"
        );
        await order.update({
          ...params,
          item_payment_complete: "1",
          additional_payment_due: 0.0,
          transaction_id:
            params.card_payment_type == "stripe"
              ? session_data.payment_intent
              : params.payment_intent_id,
        });
        await order.calculateLoyalty(params);
        var cart_clear_param = {
          session_id: params.session_id,
          customer_id: params.customer_id,
          item_exists: "1",
          order_insert_id: params.id, //if 0 order placed succussfully with success payment else send order id for update order process
        };
        // await cart_product.clear_cart(cart_clear_param);
        if (params.order_from == "2") {
          const socket = WebSocketModule.getInstance();
          let cart_product = new CartProduct();
          var cart_clear_param = {
            session_id: params.session_id,
            customer_id: params.customer_id,
            item_exists: "1",
            order_insert_id: params.id, //if 0 order placed succussfully with success payment else send order id for update order process
          };
          await cart_product.clear_cart(cart_clear_param);
          socket.sendNotificationToOutlet(params.outlet_id, {
            title: "A new QR table order placed",
            body:
              order_api_type == "insert"
                ? {
                    order_no: `${params.order_no}`,
                    order_id: `${params.id}`,
                    table_id: `${params.table_id}`,
                  }
                : `${params.order_no}`,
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
        }
        res.redirect(`https://mangomiststockport.eezzypos.com/order-success`);
        // res.redirect(`${params.website_url}/order-success`);
      })
      .catch((error) => {
        console.log(error);
      });
  };
  // payment cancel
  static cancel = async (req: Request, res: Response) => {
    const base64Payload: any = req.query.data;
    let params = JSON.parse(
      Buffer.from(base64Payload, "base64").toString("utf-8")
    );
    let order = new Order();
    let paymentTransaction = new PaymentTransactions();
    let paymentService = new PaymentService();
    params.status = "Draft";
    params.transaction_no = "";
    const queryParams = {
      inserted_id: params.id,
    };
    // res.redirect(`http://localhost:3000/order-failure`);
    await paymentService
      .getPaymentIntentFromSession(stripe, payment_session_id)
      .then(async (session_data) => {
        await paymentTransaction
          .savePaymentTransaction({
            ...params,
            status: "failed",
            session_id: payment_session_id,
            session_url: payment_session_url,
          })
          .then(async (transaction_res) => {
            params = {
              ...params,
              transaction_id: transaction_res.insertId,
            };
            let resonse = await order
              .update(params)
              .then(async (result) => {
                let cart_product = new CartProduct();
                var cart_clear_param = {
                  session_id: params.session_id,
                  customer_id: params.customer_id,
                  item_exists: "0",
                  order_insert_id: params.id, //if 0 order placed succussfully with success payment else send order id for update order process
                };
                cart_product
                  .clear_cart(cart_clear_param)
                  .then((cart_res) => {
                    res.redirect(
                      `https://mangomiststockport.eezzypos.com/order-failure`
                      // `${params.website_url}/order-failure?${new URLSearchParams(
                      //   queryParams
                      // ).toString()}`
                    );
                  })
                  .catch((error) => {
                    res.redirect(
                      `${
                        params.website_url
                      }/order-failure?${new URLSearchParams(
                        queryParams
                      ).toString()}`
                    );
                    console.log(error);
                    messageObj = req.__("Internal Server Error");
                    res.status(httpcodes["Internal Server Error"]).json({
                      message: {
                        code: messageObj.code,
                        description: error.code,
                        message: messageObj.message,
                      },
                    });
                  });
              })
              .catch(async (error) => {
                res.redirect(
                  `${params.website_url}/order-failure?${new URLSearchParams(
                    queryParams
                  ).toString()}`
                );
                console.log(error);
                messageObj = req.__("Internal Server Error");
                res.status(httpcodes["Internal Server Error"]).json({
                  message: {
                    code: messageObj.code,
                    description: error.code,
                    message: messageObj.message,
                  },
                });
              });
          })
          .catch(async (error) => {
            res.redirect(
              `${params.website_url}/order-failure?${new URLSearchParams(
                queryParams
              ).toString()}`
            );
            console.log(error);
            messageObj = req.__("Internal Server Error");
            res.status(httpcodes["Internal Server Error"]).json({
              message: {
                code: messageObj.code,
                description: error.code,
                message: messageObj.message,
              },
            });
          });
      })
      .catch(async (error) => {
        res.redirect(
          `${params.website_url}/order-failure?${new URLSearchParams(
            queryParams
          ).toString()}`
        );
      });
    //update payment status as failled
  };
}
export default QRPaymentController;
