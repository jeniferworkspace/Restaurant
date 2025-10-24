import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import config from "../config/config";
import { OnlinePayment } from "../modules/OnlinePaymentModule";
import { Common } from "../modules/CommonModel";
import { CommonSendMail } from "../modules/CommonSendMailModel";
import { PaymentTransactions } from "../modules/PaymentTransactionModule";
import { Order } from "../modules/OrderModule";
import { CartProduct } from "../modules/CartProductModule";
import { PaymentService } from "../modules/PaymentServiceModule";
import PaymentCardConfigModel from "../modules/PaymentCardConfigModule";
import { WebSocketModule } from "../modules/WebSocketModel";
import { OnlineOrder } from "../modules/OnlineOrderModule";
import { CustomerAddressMap } from "../modules/CustomerAddressMapModule";

import path from "path";
const moment = require("moment");

const YOUR_DOMAIN = config.base_url;
let cart_data: any;
let payment_session_id: any;
let payment_session_url: any;
let stripe: any;
let messageObj: any;
/**
 * StripeConfigurationController
 */
class onlinePaymentController {
  /**
   * Online order payment integration
   * @Params token,Stripe Configuration details, Cart details, Customer email
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static payments = async (req: Request, res: Response) => {
    try {
      const currentDate = moment().format("dddd, MMMM D YYYY [at] h:mmA");
      let { product } = req.body;
      // Parse the stringified JSON in person_address
      let addressValue = "";
      try {
        const addressObj = JSON.parse(product.person_address);
        addressValue = addressObj.address || "";
      } catch (e) {
        // Handle case where person_address is not valid JSON
        addressValue = "";
      }
      // Collect all address components, filtering out null or empty values
      const addressComponents = [
        addressValue,
        product.person_streetname,
        product.person_city,
        product.zipcode,
      ].filter((component) => component && component.trim() != "");
      // Join the non-empty components with commas
      try {
        const parsedData = JSON.parse(product.order_arrival_time);
        if (
          typeof parsedData === "object" &&
          (parsedData === null || parsedData === void 0
            ? void 0
            : parsedData.value)
        ) {
          product.order_arrival_time = parsedData.value;
        }
      } catch (error) {
        product.order_arrival_time = product.order_arrival_time;
      }
      const fullAddress = addressComponents.join(", ");
      const formattedTime = new Date(
        `2000-01-01T${product.order_arrival_time}`
      ).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
      product = {
        ...product,
        postcode: product.zipcode,
        base_url: config.base_url,
        currentDate,
        website_url_link:
          product.website_url_link.website_url_link == "" ||
          product.website_url_link.website_url_link == undefined
            ? config.base_url
            : product.website_url_link.website_url_link.endsWith("/")
            ? product.website_url_link.website_url_link.slice(0, -1)
            : product.website_url_link.website_url_link,
        restaurant_website_url:
          product.restaurant_website_url == "" ||
          product.restaurant_website_url == undefined
            ? config.base_url
            : product.restaurant_website_url.endsWith("/")
            ? product.restaurant_website_url.slice(0, -1)
            : product.restaurant_website_url,
        outlet_name: product.outlet_name,
        website_logo: product.website_logo,
        address: fullAddress,
        order_deliver_time: formattedTime,
      };

      if (product.customer_type == "new_customer") {
        let customer_params = {
          email: product.person_email,
          first_name: product.person_firstname,
          last_name: product.person_lastname,
          mobile: product.person_mobile,
          password: product.person_password,
          area: product.person_city,
          zipcode: product.zipcode,
          address1:
            product.person_address == null ||
            product.person_address == undefined ||
            product.person_address == ""
              ? product.person_streetname +
                "," +
                product.person_city +
                "," +
                product.zipcode
              : JSON.parse(product.person_address).address,
          outlet_id: product.outlet_id,
          business_id: product.business_id,
          is_online_customer: "1",
          is_active: "1",
        };
        let onlineOrder = new OnlineOrder();
        let customer_address_map = new CustomerAddressMap();

        await onlineOrder
          .register_customer(customer_params)
          .then((result) => {
            product.customer_id = result.insertId;
            let cus_address_data = {
              address:
                product.person_address == null ||
                product.person_address == undefined ||
                product.person_address == ""
                  ? product.person_streetname +
                    "," +
                    product.person_city +
                    "," +
                    product.zipcode
                  : JSON.parse(product.person_address).address,
              is_primary: "1",
              customer_id: result.insertId,
              address2: product.person_address2,
              street_name: product.person_streetname,
              city: product.person_city,
              postcode: product.zipcode,
            };
            customer_address_map
              .insert(cus_address_data)
              .then((cus_address_res) => {
                let commonObj = new Common();
                let commonSendMail = new CommonSendMail();
                const email_template_path = path.join(
                  __dirname,
                  "..",
                  "emailTemplate",
                  "customerRegister.hbs"
                );
                let email_template_params = {
                  ...customer_params,
                  address:
                    product.person_address == null ||
                    product.person_address == undefined ||
                    product.person_address == ""
                      ? product.person_streetname +
                        "," +
                        product.person_city +
                        "," +
                        product.zipcode
                      : JSON.parse(product.person_address).address,
                  city: product.person_city,
                  base_url: config.base_url,
                  currentDate: moment().format("dddd, MMMM D YYYY [at] h:mmA"),
                  website_url_link:
                    product.website_url_link.website_url_link == "" ||
                    product.website_url_link.website_url_link == undefined
                      ? config.base_url
                      : product.website_url_link.website_url_link.endsWith("/")
                      ? product.website_url_link.website_url_link.slice(0, -1)
                      : product.website_url_link.website_url_link,
                  restaurant_website_url:
                    product.restaurant_website_url == "" ||
                    product.restaurant_website_url == undefined
                      ? config.base_url
                      : product.restaurant_website_url.endsWith("/")
                      ? product.restaurant_website_url.slice(0, -1)
                      : product.restaurant_website_url,
                  outlet_name: product.outlet_name,
                  website_logo: product.website_logo,
                };
                const mailContent = commonObj.compileTemplate(
                  email_template_path,
                  email_template_params
                );

                var param = {
                  email: product.email,
                  first_name: product.first_name,
                  last_name: product.last_name,
                  mail_subject: "Restaurant Customer Registration",
                  mailContent: mailContent,
                  business_id: product.business_id,
                  outlet_id: product.outlet_id,
                };
                commonSendMail.mailsend(param);
                product.email = product.person_email;
                product.first_name = product.person_firstname;
                product.last_name = product.person_lastname;
              })
              .catch((error: any) => {
                console.log(error);
                messageObj = req.__("Internal Server Error");
                res.status(httpcodes["Internal Server Error"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: error,
                  },
                });
              });
          })
          .catch((error: any) => {
            console.log(error);
            messageObj = req.__("Internal Server Error");
            res.status(httpcodes["Internal Server Error"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: error,
              },
            });
          });
      } else if (product.customer_type == "guest") {
        product.email = product.person_email;
        product.first_name = product.person_firstname;
        product.last_name = product.person_lastname;
      }
      cart_data = product;
      let order_insert_id: any = product.order_insert_id;
      const params = {
        business_id: product.business_id,
        outlet_id: product.outlet_id,
      };
      let order_no = product.order_no;
      if (product.pay_by == "Card" && product.card_payment_type == "stripe") {
        await PaymentCardConfigModel.getAll(
          product.business_id,
          product.outlet_id,
          "stripe"
        )
          .then((stripeConfig: any) => {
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
      product.status = "Draft";
      let log_session_id = 0;
      let terminal_id = 0;
      let orderObj = new Order();
      if (order_insert_id == 0 || order_insert_id == undefined) {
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
                  .then((orderno_res: any) => {
                    order_no = orderno_res.order_no;
                    const socket = WebSocketModule.getInstance();
                    socket.sendNotificationToOutlet(product.outlet_id, {
                      title: "Update Biller Number",
                      body: orderno_res,
                      type: "bill_no",
                    });
                    if (
                      product.order_tax == undefined ||
                      product.order_tax == null
                    ) {
                      payment(order_insert_id, order_no, product, stripe);
                    } else {
                      orderObj
                        .insertTax(product, result.insertId)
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
        //update order_hdr details
        orderObj
          .orderUpdate(product, log_session_id)
          .then(async (result) => {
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
    }

    // Integrate payment process based on payment types
    async function payment(id: any, order_no: any, product: any, stripe: any) {
      const onlinePayment = new OnlinePayment();
      const commonObj = new Common();
      let order_insert_id: any = id;
      if (order_insert_id == 0) {
        let order_id: any = await onlinePayment.getId(
          product.business_id,
          product.outlet_id,
          product.customer_id,
          product.session_id
        );
        order_no = order_no;
        product.order_no = order_no;
        order_insert_id = order_id[0].id;
      } else {
        order_no = product.order_no;
        product.order_no = order_no;
        order_insert_id = id;
      }
      let Loyalty_args: any = {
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
        order_id: order_insert_id,
        customer_email: product.person_email,
        customer_mobile: product.person_mobile,
        payment_intent_id: commonObj.randomNumberGenerator(),
        charge_id: "",
        amount: product.total,
        unit_amount: Math.round(
          parseFloat(product.total) + parseFloat(product.tip_amount) * 100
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
        person_email: product.person_email,
        website_url_link:
          product.website_url_link.website_url_link == "" ||
          product.website_url_link.website_url_link == undefined
            ? config.base_url
            : product.website_url_link.website_url_link.endsWith("/")
            ? product.website_url_link.website_url_link.slice(0, -1)
            : product.website_url_link.website_url_link,
        restaurant_website_url:
          product.restaurant_website_url == "" ||
          product.restaurant_website_url == undefined
            ? config.base_url
            : product.restaurant_website_url.endsWith("/")
            ? product.restaurant_website_url.slice(0, -1)
            : product.restaurant_website_url,
        outlet_name: product.outlet_name,
        website_logo: product.website_logo,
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
              `${YOUR_DOMAIN}api/v1/onlineOrder/payment/success` +
              "?data=" +
              base64Payload,
            cancel_url:
              `${YOUR_DOMAIN}api/v1/onlineOrder/payment/cancel` +
              "?data=" +
              base64Payload,
            currency_code: product.currency_code,
            name: `ORDER NUMBER: ${order_no}`,
            unit_amount: Math.round(
              parseFloat(product.total) + parseFloat(product.tip_amount) * 100
            ),
            order_no: order_no,
            order_id: order_insert_id,
            business_id: product.business_id,
            outlet_id: product.outlet_id,
          };

          let payment_process = new PaymentService();
          await payment_process
            .stripe_payment(card_params, stripe)
            .then(async (payment_res: any) => {
              payment_session_id = payment_res.id;
              payment_session_url = payment_res.url;
              let paymentTransaction = new PaymentTransactions();
              //insert initiated payment transaction details for the order stripe payment
              await paymentTransaction
                .savePaymentTransaction({
                  ...Loyalty_args,
                  session_id: payment_session_id,
                  session_url: payment_session_url,
                  status: "pending",
                })
                .then(async (transaction_res) => {})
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
          if (typeof parsedData === "object" && parsedData?.label) {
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
              let commonObj = new Common();
              let commonSendMail = new CommonSendMail();
              const email_template_path = path.join(
                __dirname,
                "..",
                "emailTemplate",
                "createOrder.hbs"
              );
              const mailContent = commonObj.compileTemplate(
                email_template_path,
                product
              );
              const emails = [product.email];
              if (product.enable_send_res_email == "1") {
                emails.push(product.res_email);
              }
              if (product.enable_send_online_support_email == "1") {
                emails.push(product.online_support_email);
              }
              var param = {
                session_id: product.session_id,
                email: emails,
                business_id: product.business_id,
                outlet_id: product.outlet_id,
                mail_subject: "Order placed successfully",
                mailContent: mailContent,
                customer_id: product.customer_id,
                order_insert_id: 0, //if 0 order placed succussfully with success payment else send order id for update order process
              };
              commonSendMail.mailsend(param);
              const socket = WebSocketModule.getInstance();
              socket.sendNotificationToOutlet(product.outlet_id, {
                title: "A order placed.",
                body: product.order_no,
                type: "orderPlace",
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
    params.status = "Settled";
    params.transaction_no = params.transaction_no;
    await order
      .update_payment_status(params)
      .then(async (order_status: any) => {
        if (params.order_payment_in == "AIOder") {
          res.redirect(`${params.website_url}/order-success`);
        } else {
          // send order confomation mail to the customer
          let commonObj = new Common();
          let commonSendMail = new CommonSendMail();
          try {
            const parsedData = JSON.parse(params.order_arrival_time);
            if (typeof parsedData === "object" && parsedData?.label) {
              params.order_arrival_time = parsedData.label;
            }
          } catch (error) {
            params.order_arrival_time = params.order_arrival_time;
          }
          const email_template_path = path.join(
            __dirname,
            "..",
            "emailTemplate",
            "createOrder.hbs"
          );
          const mailContent = commonObj.compileTemplate(
            email_template_path,
            params
          );
          const emails = [params.email];
          if (params.enable_send_res_email == "1") {
            emails.push(params.res_email);
          }
          if (params.enable_send_online_support_email == "1") {
            emails.push(params.online_support_email);
          }
          var param = {
            email: emails,
            business_id: params.business_id,
            outlet_id: params.outlet_id,
            mail_subject: "Order placed successfully",
            mailContent: mailContent,
          };
          commonSendMail.mailsend(param);
          const socket = WebSocketModule.getInstance();
          let cart_product = new CartProduct();

          socket.sendNotificationToOutlet(params.outlet_id, {
            title: "A order placed.",
            body: params.order_no,
            type: "order place",
          });
          let transaction_res;
          if (params.card_payment_type == "stripe") {
            let session_data = await paymentService.getPaymentIntentFromSession(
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
                  await PaymentCardConfigModel.order_by_intent({
                    order_id: params.id,
                  })
                )[0].transaction_id
              : params.payment_intent_id;
          await order.update({
            ...params,
            transaction_id:
              params.card_payment_type == "stripe"
                ? transaction_res.insertId
                : params.payment_intent_id,
          });
          await order.calculateLoyalty(params);
          var cart_clear_param = {
            session_id: params.session_id,
            customer_id: params.customer_id,
            order_insert_id: 0, //if 0 order placed succussfully with success payment else send order id for update order process
          };
          await cart_product.clear_cart(cart_clear_param);
          res.redirect(`${params.website_url}/order-success`);
        }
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
    await paymentService
      .getPaymentIntentFromSession(stripe, payment_session_id)
      .then(async (session_data: any) => {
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
                  order_insert_id: params.id, //if 0 order placed succussfully with success payment else send order id for update order process
                };
                cart_product
                  .clear_cart(cart_clear_param)
                  .then((cart_res) => {
                    res.redirect(
                      `${
                        params.website_url
                      }/order-failure?${new URLSearchParams(
                        queryParams
                      ).toString()}`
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

export default onlinePaymentController;
