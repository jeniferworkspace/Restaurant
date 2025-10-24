import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { PaymentService } from "../modules/PaymentServiceModule";
import config from "../config/config";
import PaymentCardConfigModel from "../modules/PaymentCardConfigModule";

let messageObj: any;
const YOUR_DOMAIN = config.base_url;

/**
 * PaymentServiceController
 */
class PaymentServiceController {
  /**
   * payment session/url create
   * @Params token,Stripe Configuration details, currency, amount, business_id, outlet_id, Customer email
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  // stripe payment
  static create_checkout_session = async (req: Request, res: Response) => {
    const params: any = req.body;

    const base64Payload = Buffer.from(JSON.stringify(params)).toString(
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
      currency_code: params.currency_code,
      name: params.name,
      unit_amount: Math.round(params.total * 100),
      metadata: {
        order_no: params.order_no,
        order_insert_id: params.order_insert_id,
        business_id: params.business_id,
        outlet_id: params.outlet_id,
      },
    };
    let type = "stripe"; // store payment type in database and create payment session url based on customer payment service configuration(razor,worlpay,erc.)
    await PaymentCardConfigModel.getAll(
      params.business_id,
      params.outlet_id,
      "stripe"
    )
      .then(async (stripeConfig: any) => {
        if (stripeConfig.length > 0) {
          let stripe = require("stripe")(stripeConfig[0].secret_key);
          let payment_service = new PaymentService();

          await payment_service
            .stripe_payment(card_params, stripe)
            .then((payment_res: any) => {
              messageObj = req.__("Success");
              res.status(httpcodes["Created"]).json({
                message: {
                  code: messageObj.code,
                  description: messageObj.code,
                  message: messageObj.message,
                },
                data: {
                  id: payment_res.id,
                  url: payment_res.url,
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
  };
}

export default PaymentServiceController;
