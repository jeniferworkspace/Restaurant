import { Request, Response, NextFunction } from "express";
import * as jwt from "jsonwebtoken";
import config from "../config/config";
import { httpcodes } from "../config/httpcodes";
import { logger } from "../helper/default.logger";
const NAMESPACE = "auth Middleware";
export const checkJwt = (req: Request, res: Response, next: NextFunction) => {
  let token = <string>req.headers["token"];
  if (!token) token = <string>req.query.token;
  var _ = require("underscore"),
    nonSecurePaths = [
      "/api/v1/auth",
      "/api/v1/auth/login_customer",
      "/api/v1/auth/forgot-password",
      "/api/v1/auth/register_customer",
      "/api/v1/auth/sendOTP",
      "/api/v1/auth/get_outlet",
      "/api/v1/auth/get_outlet_users",
      "/api/v1/onlineOrder/payment/success",
      "/api/v1/product/list_all",
      "/api/v1/onlineOrder/payment/cancel",
      "/api/v1/onlinePayment/pay_additional_due_amount",
      "/api/v1/onlinePayment/automate_customer_order_payment",
      "/api/v1/order/automate_customer_order",
      "/api/v1/onlinePayment/success",
      "/api/v1/onlinePayment/cancel",
      "/api/v1/qrOrderPayment/payment/success",
      "/api/v1/qrOrderPayment/payment/cancel",
      "/api/v1/upload/excel/productDownload",
      // "/api/v1/inventory_reports/excel/unit_download",
      // "/api/v1/inventory_reports/excel/unit_upload",
      // "/api/v1/inventory_reports/excel/category_download",
      // "/api/v1/inventory_reports/excel/category_upload",
      "/api/v1/upload/excel/download_invoice_excel",
      "/api/v1/upload/pdf/download_invoice_pdf",
      "/api/v1/payment_card/webhook/dojo",
      "/api/v1/payment_card/webhook/stripe",
      "api/v1/onlineOrder/payment/webhook/stripe",
      "/api/v1/deliveroo/webhooks/order",
      "/api/v1/deliveroo/webhooks/menu",
      "/api/v1/deliveroo/webhooks/order_pickup",
      "/api/v1/dynoSwiggyZomato/webhooks/orders",
    ];
  console.log(
    req.path,
    ">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>"
  );
  const webhookPatterns = [
    /^\/api\/v1\/dynoSwiggyZomato\/webhooks\/orders\/\d+\/status$/,
  ];
  if (webhookPatterns.some((pattern) => pattern.test(req.path))) {
    return next();
  }
  if (_.contains(nonSecurePaths, req.path)) return next();
  //Try to validate the token and get data
  try {
    if (token) {
      jwt.verify(token, config.jwtSecret, function (err, result) {
        if (err) {
          console.error("Unauthorized:", err);
          return res.status(httpcodes["Unauthorized"]).send("Not Authorized");
        } else {
          res.locals.jwtPayload = result;
          return next();
        }
      });
    } else {
      console.error("Token Not Available");
      return res.status(httpcodes["Forbidden"]).json({
        status: httpcodes["Forbidden"],
        data: "Your access forbidden: Token Not available",
      });
    }
  } catch (error) {
    console.error("Token Invalid:", error);
    return res.status(httpcodes["Forbidden"]).json({
      status: httpcodes["Forbidden"],
      data: "Your access forbidden: Token invalid",
    });
  }
};
