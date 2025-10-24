import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import config from "../config/config";
import { Common } from "../modules/CommonModel";
import { CommonSendMail } from "../modules/CommonSendMailModel";
import { PaymentTransactions } from "../modules/PaymentTransactionModule";
import { PaymentService } from "../modules/PaymentServiceModule";
import { WebSocketModule } from "../modules/WebSocketModel";
import PaymentCardConfigModel from "../modules/PaymentCardConfigModule";
import { dojoPaymentLink } from "../helper/dojo_payment.helper";
import path from "path";

const YOUR_DOMAIN = config.base_url;
let cart_data: any;
let payment_session_id: any;
let payment_session_url: any;
let messageObj: any;
let stripe: any;
/**
 * StripeConfigurationController
 */
class PaymentTransactionController {
  /**
   * Additional Payment
   * @Params token,Stripe Configuration details, Cart details, Customer email
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static sendPaymentLink = async (req: Request, res: Response) => {
    try {
      let param = req.body;
      param = {
        ...param,
        base_url: config.base_url,
        website_url_link:
          param.website_url_link.website_url_link == "" ||
          param.website_url_link.website_url_link == undefined
            ? config.base_url
            : param.website_url_link.website_url_link.endsWith("/")
            ? param.website_url_link.website_url_link.slice(0, -1)
            : param.website_url_link.website_url_link,
        restaurant_website_url:
          param.restaurant_website_url == "" ||
          param.restaurant_website_url == undefined
            ? config.base_url
            : param.restaurant_website_url.endsWith("/")
            ? param.restaurant_website_url.slice(0, -1)
            : param.restaurant_website_url,
        website_url: param.website_url,
        outlet_name: param.outlet_name,
        website_logo: param.website_logo,
        payment_url: param.payment_url,
        card_payment_type: param.card_payment_type,
      };
      // mail send for request payment
      let commonSendMail = new CommonSendMail();
      let commonObj = new Common();
      const email_template_path = path.join(
        __dirname,
        "..",
        "emailTemplate",
        "requestPayment.hbs"
      );
      // const mailContent = param.payment_url;
      const mail_content = commonObj.compileTemplate(
        email_template_path,
        param
      );
      var mail_param = {
        email: param.customer_email,
        mail_subject: `Payment Request Link (${param.card_payment_type})`,
        mailContent: mail_content,
        business_id: param.business_id,
        outlet_id: param.outlet_id,
      };
      param.payment_url !== "" ? commonSendMail.mailsend(mail_param) : "";
      messageObj = req.__("Success");
      res.status(httpcodes["Ok"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description:
            param.payment_url == ""
              ? "payment link getting empty"
              : "Payment URL link send to customer email...",
        },
      });
    } catch (error) {
      console.log(error);
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: "Something went wrong",
        },
        error: error,
      });
    }
  };

  /**
   * Partial Payment Refund
   * @Params token,Stripe Configuration details, Cart details, Customer email, Refund Amount
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static refundPayment = async (req: Request, res: Response) => {
    try {
      let param = req.body;
      let paymentTransaction = new PaymentTransactions();
      let commonObj = new Common();
      let commonSendMail = new CommonSendMail();
      await PaymentCardConfigModel.getAll(
        param.business_id,
        param.outlet_id,
        "stripe"
      )
        .then(async (stripeConfig: any) => {
          if (stripeConfig.length > 0) {
            let stripe = require("stripe")(stripeConfig[0].secret_key);
            param = {
              ...param,
              refund_type: "partial_amt_refund",
              transactionId: param.transaction_id,
              name: param.first_name,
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
            };
            await paymentTransaction
              .refundPayment(stripe, param)
              .then(async (refund_res: any) => {
                if (refund_res.success) {
                  const mail_template_path = path.join(
                    __dirname,
                    "..",
                    "emailTemplate",
                    "refundPayment.hbs"
                  );
                  const mail_content = commonObj.compileTemplate(
                    mail_template_path,
                    param
                  );
                  var refund_mail_param = {
                    email: param.person_email,
                    business_id: param.business_id,
                    outlet_id: param.outlet_id,
                    mail_subject: "Refund Payment",
                    mailContent: mail_content,
                  };
                  commonSendMail.mailsend(refund_mail_param);

                  messageObj = req.__("Success");
                  res.status(httpcodes["Ok"]).json({
                    message: {
                      code: messageObj.code,
                      message: messageObj.message,
                      description: messageObj.description,
                    },
                    data: refund_res,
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
            messageObj = req.__("Success");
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
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: "Stripe account not configured...",
            },
            error: error,
          });
        });
    } catch (error) {
      console.log(error);
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: "Something went wrong",
        },
        error: error,
      });
    }
  };
  //  Complte
  static completeDuePayment = async (req: Request, res: Response) => {
    try {
      let commonObj = new Common();
      let req_param: any = {
        business_id: req.query.business_id,
        outlet_id: req.query.outlet_id,
        order_id: req.query.order_id,
        currency: req.query.currency,
      };
      let order = await PaymentCardConfigModel.order_by_intent({
        order_id: req_param.order_id,
      });
      if (order[0].additional_payment_due > 0) {
        let param: any = {
          total: order[0].total,
          card_payment_type: order[0].card_payment_type,
          p_type: order[0].p_type,
          id: order[0].id,
          order_id: order[0].id,
          order_no: order[0].order_no,
          customer_id: order[0].customer_id,
          customer_email: order[0].customer_email,
          customer_mobile: order[0].customer_mobile,
          amount: order[0].additional_payment_due,
          unit_amount: Math.round(order[0].additional_payment_due * 100),
          currency: order[0].currency,
          payment_for: "additional pay",
          business_id: order[0].business_id,
          outlet_id: order[0].outlet_id,
          status:
            order[0].card_payment_type == "stripe" ? "pending" : "unknown",
          paid_amount: 0.0,
          refund_amount: 0.0,
          payment_method: `card ${order[0].card_payment_type}`,
          charge_id: "",
        };
        await PaymentCardConfigModel.getAll(
          req_param.business_id,
          req_param.outlet_id,
          param.card_payment_type == "stripe"
            ? "stripe"
            : param.card_payment_type == "dojo"
            ? "dojo"
            : undefined
        )
          .then(async (cardConfig: any) => {
            if (cardConfig.length > 0) {
              if (param.card_payment_type == "stripe") {
                stripe = require("stripe")(cardConfig[0].secret_key);
                try {
                  const base64Payload = Buffer.from(
                    JSON.stringify(param)
                  ).toString("base64");
                  //Set params to send in success or cancel url for loyalty/coupon calculation
                  let card_params = {
                    success_url:
                      `${YOUR_DOMAIN}api/v1/onlinePayment/success` +
                      "?data=" +
                      base64Payload,
                    cancel_url:
                      `${YOUR_DOMAIN}api/v1/onlinePayment/cancel` +
                      "?data=" +
                      base64Payload,
                    currency_code: req_param.currency,
                    name: `ORDER NUMBER: ${param.order_no}`,
                    unit_amount: Math.round(param.amount * 100),
                  };
                  let payment_process = new PaymentService();
                  await payment_process
                    .stripe_payment(card_params, stripe)
                    .then(async (payment_res: any) => {
                      payment_session_id = payment_res.id;
                      payment_session_url = payment_res.url;
                      let paymentTransaction = new PaymentTransactions();
                      await paymentTransaction
                        .savePaymentTransaction({
                          ...param,
                          session_id: payment_res.id,
                          session_url: payment_res.url,
                          payment_intent_id: commonObj.randomNumberGenerator(),
                        })
                        .then(async (transaction_res) => {
                          res.redirect(payment_res.url);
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
              } else if (param.card_payment_type == "dojo") {
                let card_terminal = cardConfig.filter(
                  (card: any) => card.is_accept == "1"
                );
                if (card_terminal.length > 0) {
                  if (!param.unit_amount || !req_param.currency) {
                    return res
                      .status(400)
                      .json({ error: "Missing required fields" });
                  }
                  try {
                    const paymentIntent = await dojoPaymentLink(
                      param.unit_amount,
                      req_param.currency,
                      param.order_no,
                      param.business_id,
                      param.outlet_id,
                      card_terminal[0].tm_id
                    );
                    if (paymentIntent.status == "Created") {
                      let paymentTransaction = new PaymentTransactions();
                      await paymentTransaction
                        .savePaymentTransaction({
                          ...param,
                          status: "pending",
                          session_id: paymentIntent.id,
                          session_url: paymentIntent.paymentLink,
                          payment_intent_id: paymentIntent.id,
                        })
                        .then(async (transaction_res) => {
                          res.redirect(paymentIntent.paymentLink);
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
                      return res.status(400).json({
                        success: false,
                        error: "Payment Intent creation failed",
                      });
                    }
                  } catch (error) {
                    res.status(500).json({
                      success: false,
                      error:
                        error instanceof Error
                          ? error.message
                          : "Internal Server Error",
                    });
                  }
                } else {
                  return res
                    .status(400)
                    .json({ error: "Card terminal are empty" });
                }
              }
            } else {
              messageObj = req.__("Success");
              res.status(httpcodes["Ok"]).json({
                message: {
                  code: messageObj.code,
                  message: messageObj.message,
                  description: "stripe a/c is not configured... ",
                },
                data: cardConfig,
              });
            }
          })
          .catch((error) => {
            console.log("card config error", error);
            messageObj = req.__("Success");
            res.status(httpcodes["Ok"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: "Card config error...",
              },
              error: error.code,
            });
          });
      } else {
        res.send("Session Expired / No Due Payment Available");
      }
    } catch (error) {
      console.log(error);
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: "Something went wrong",
        },
        error: error,
      });
    }
  };
  //  Complte
  static automate_customer_order_payment = async (
    req: Request,
    res: Response
  ) => {
    try {
      let req_param: any = {
        business_id: req.query.business_id,
        outlet_id: req.query.outlet_id,
        order_no: req.query.order_no,
        currency: req.query.currency,
        amount: req.query.amount,
        id: req.query.id,
        order_payment_in: req.query.order_payment_in,
        website_url: "https://mex-chicken.eezzypos.com",
      };
      let cardConfig = await PaymentCardConfigModel.getAll(
        req.query.business_id,
        req.query.outlet_id,
        "stripe"
      );

      if (cardConfig.length > 0) {
        stripe = require("stripe")(cardConfig[0].secret_key);
        try {
          const base64Payload = Buffer.from(JSON.stringify(req_param)).toString(
            "base64"
          );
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
            currency_code: req_param.currency,
            name: `ORDER NUMBER: ${req_param.order_no}`,
            unit_amount: Math.round(req_param.amount * 100),
          };
          let payment_process = new PaymentService();
          await payment_process
            .stripe_payment(card_params, stripe)
            .then(async (payment_res: any) => {
              payment_session_id = payment_res.id;
              payment_session_url = payment_res.url;
              res.redirect(payment_res.url);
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
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "stripe a/c is not configured... ",
          },
          data: cardConfig,
        });
      }
    } catch (error) {
      console.log(error);
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: "Something went wrong",
        },
        error: error,
      });
    }
  };

  // payment cancel
  static success = async (req: Request, res: Response) => {
    const base64Payload: any = req.query.data;
    let params = JSON.parse(
      Buffer.from(base64Payload, "base64").toString("utf-8")
    );
    let paymentTransaction = new PaymentTransactions();
    let paymentService = new PaymentService();
    params.transaction_no = params.transaction_no;
    const socket = WebSocketModule.getInstance();
    socket.sendNotificationToOutlet(params.outlet_id, {
      title: "order additional payment success.",
      body: params.order_no,
      type: "order_update",
      id: params.id,
      amount: params.amount,
      additional_pay_type: "stripe",
    });
    await paymentService
      .getPaymentIntentFromSession(stripe, payment_session_id)
      .then(async (session_data: any) => {
        // update payment success transaction info for the created order transation details
        await paymentTransaction
          .savePaymentTransaction({
            ...params,
            paid_amount: params.amount,
            payment_intent_id: session_data.payment_intent,
            session_id: payment_session_id,
            session_url: payment_session_url,
            status: "completed",
          })
          .then((transaction_res) => {
            //update payment transaction id in orders table
            params = {
              ...params,
              transaction_id: transaction_res.insertId,
            };
            // send order confomation mail to the customer
            // res.redirect(`${params.website_url}/order-success`);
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
  };
  static cancel = async (req: Request, res: Response) => {
    const base64Payload: any = req.query.data;
    let params = JSON.parse(
      Buffer.from(base64Payload, "base64").toString("utf-8")
    );
    let paymentTransaction = new PaymentTransactions();
    params.transaction_no = "";
    let commonObj = new Common();
    await paymentTransaction
      .savePaymentTransaction({
        ...params,
        status: "failed",
        payment_intent_id: commonObj.randomNumberGenerator(),
        session_id: payment_session_id,
        session_url: payment_session_url,
      })
      .then(async (transaction_res) => {
        params = {
          ...params,
          transaction_id: transaction_res.insertId,
        };
        // res.redirect(`${params.website_url}`);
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
  };
}

export default PaymentTransactionController;
