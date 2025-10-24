import { Request, Response } from "express";
import PaymentCardConfigModel from "../modules/PaymentCardConfigModule";
import { Order } from "../modules/OrderModule";
import {
  createPaymentIntent,
  getPaymentIntent,
  cancelPaymentIntent,
  createTerminalSession,
  getTerminalSession,
  cancelTerminalSession,
  createUnlinkedRefundSession,
  createRefundOrSaleSession,
  dojoPaymentLink,
  signatureVerification,
} from "../helper/dojo_payment.helper";
import { WebSocketModule } from "../modules/WebSocketModel";
import { CartProduct } from "../modules/CartProductModule";
import path from "path";
import { error } from "console";
import { Common } from "../modules/CommonModel";
import { CommonSendMail } from "../modules/CommonSendMailModel";
import config from "../config/config";

export const getAllConfigs = async (req: Request, res: Response) => {
  const { business_id, outlet_id, type } = req.query;
  try {
    const data = await PaymentCardConfigModel.getAll(
      business_id,
      outlet_id,
      type
    );
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Error fetching data" });
  }
};

export const getConfigById = async (req: Request, res: Response) => {
  try {
    const data = await PaymentCardConfigModel.getById(
      req,
      Number(req.params.id)
    );
    if (!data) return res.status(404).json({ message: "Not found" });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Error fetching data" });
  }
};

export const insertConfig = async (req: Request, res: Response) => {
  try {
    let param = req.body;
    if (param.type === "dojo") {
      const existingSerial = await PaymentCardConfigModel.validatedata({
        terminal_name: param.terminal_name,
        terminal_id: param.terminal_id,
        tm_id: param.tm_id,
        business_id: param.business_id,
        outlet_id: param.outlet_id,
        serial_number: param.serial_number,
      });
      if (existingSerial.length > 0) {
        return res.status(409).json({
          error: "Terminal details must be unique values",
          field: "Terminal Name, Terminal ID, TM ID",
        });
      }
    }
    if (param.type === "stripe") {
      const existingPublishable = await PaymentCardConfigModel.validatedata({
        publishable_key: param.publishable_key,
        secret_key: param.secret_key,
        business_id: param.business_id,
        outlet_id: param.outlet_id,
      });
      if (existingPublishable.length > 0) {
        return res.status(409).json({
          error: "Stripe Account Already Registered",
          field: "publishable key, secret key",
        });
      }
    }
    await PaymentCardConfigModel.insert(req);
    res.status(201).json({ message: "Inserted successfully" });
  } catch (error: any) {
    console.log(error);
    res.status(500).json({ error: "Insertion failed", code: error.code });
  }
};

export const updateConfig = async (req: Request, res: Response) => {
  try {
    let param = req.body;
    if (param.type === "dojo") {
      const existingSerial = await PaymentCardConfigModel.validatedata({
        terminal_name: param.terminal_name,
        terminal_id: param.terminal_id,
        tm_id: param.tm_id,
        business_id: param.business_id,
        outlet_id: param.outlet_id,
        id: Number(req.params.id),
        serial_number: param.serial_number,
      });
      if (existingSerial.length > 0) {
        return res.status(409).json({
          error: "Terminal details must be unique values",
          field: "Terminal Name, Terminal ID, TM ID",
        });
      }
    }
    if (param.type === "stripe") {
      const existingPublishable = await PaymentCardConfigModel.validatedata({
        publishable_key: param.publishable_key,
        secret_key: param.secret_key,
        business_id: param.business_id,
        outlet_id: param.outlet_id,
        id: Number(req.params.id),
      });
      if (existingPublishable.length > 0) {
        return res.status(409).json({
          error: "Stripe Account Already Registered",
          field: "publishable key, secret key",
        });
      }
    }
    const result = await PaymentCardConfigModel.update(
      req,
      Number(req.params.id),
      req.body
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Not found" });
    res.json({ message: "Updated successfully" });
  } catch (error: any) {
    console.log(error);
    res.status(500).json({ error: "Update failed", code: error.code });
  }
};

export const deleteConfig = async (req: Request, res: Response) => {
  try {
    const result = await PaymentCardConfigModel.delete(
      req,
      Number(req.params.id)
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Deletion failed" });
  }
};
export const processPaymentIntent = async (req: any, res: Response) => {
  const {
    amount,
    reference,
    captureMode,
    business_id,
    outlet_id,
    tm_id,
    order_id,
  } = req.body;

  if (!amount?.value || !amount?.currencyCode || !reference) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const paymentIntent = await createPaymentIntent(
      amount.value,
      amount.currencyCode,
      reference,
      business_id,
      outlet_id,
      tm_id,
      order_id,
      captureMode
    );
    if (paymentIntent.status == "Created") {
      const response = await createRefundOrSaleSession(
        tm_id,
        "Sale",
        paymentIntent.id,
        amount.value,
        amount.currencyCode,
        business_id,
        outlet_id
      );
      return res
        .status(200)
        .json({ success: true, paymentIntent, session: response });
    } else {
      return res
        .status(400)
        .json({ success: false, error: "Payment Intent creation failed" });
    }
  } catch (error: any) {
    let statusCode = 500;
    let errorMessage = "Unknown error";
    let errorCode = "UNKNOWN";
    let err = null;
    statusCode =
      error.status || error.statusCode || error.response?.status || 500;
    errorMessage =
      error.message || error.response?.statusText || "Unknown error";
    errorCode = error.code || error.response?.data?.code || "UNKNOWN";
    err = error.err || error.message;
    // 10. Send response with whatever we found
    res.status(500).json({
      success: false,
      error:
        error.err instanceof Error
          ? error.err.message
          : "Internal Server Error",
      code: statusCode,
      dojoStatusCode: statusCode,
      // err: err,
    });
  }
};
export const processPaymentLink = async (req: any, res: Response) => {
  const { amount, reference, captureMode, business_id, outlet_id, tm_id } =
    req.body;

  if (!amount?.value || !amount?.currencyCode || !reference) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  const commonObj = new Common();
  try {
    const parsedData = JSON.parse(req.body.order_arrival_time);
    if (
      typeof parsedData === "object" &&
      (parsedData === null || parsedData === void 0 ? void 0 : parsedData.value)
    ) {
      req.body.order_arrival_time = parsedData.value;
    }
  } catch (error) {
    req.body.order_arrival_time = req.body.order_arrival_time;
  }
  const formattedTime = new Date(
    `2000-01-01T${req.body.order_arrival_time}`
  ).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  let order_data: any = {
    total: req.body.total,
    id: req.body.order_id,
    outlet_id: req.body.outlet_id,
    business_id: req.body.business_id,
    type: req.body.type,
    p_type: req.body.p_type,
    card_machine: req.body.card_machine,
    transaction_no: commonObj.randomNumberGenerator(), //Math.floor(Math.random() * (10000 - 1 + 1)) + 1,
    given_amount: req.body.given_amount,
    balance: req.body.balance,
    status: req.body.status,
    sub_total: req.body.sub_total,
    actual_amount: req.body.actual_amount,
    redeem_points: req.body.redeem_points,
    redeem_value: req.body.redeem_value,
    coupon_code: req.body.coupon_code,
    coupon_discount: req.body.coupon_discount,
    coupon_id: req.body.coupon_id,
    customer_id: req.body.customer_id,
    order_from: req.body.order_from,
    is_other_pay: req.body.is_other_pay,
    order_no: req.body.order_no,
    website_url: req.body.website_url,
    discount: req.body.discount,
    tax: req.body.tax,
    delivery_charge: req.body.delivery_charge,
    postcode: req.body.postcode,
    customer_type: req.body.customer_type,
    order_deliver_type: req.body.order_deliver_type,
    order_arrival_time: formattedTime,
    session_id: req.body.session_id,
    tip_percentage: req.body.tip_percentage,
    address: req.body.address,
    person_mobile: req.body.person_mobile,
    tip_amount: req.body.tip_amount,
    online_support_email: req.body.online_support_email,
    enable_send_res_email: req.body.enable_send_res_email,
    enable_send_online_support_email: req.body.enable_send_online_support_email,
    order_deliver_time: req.body.order_deliver_time,
    order_id: req.body.order_id,
    customer_email: req.body.person_email,
    customer_mobile: req.body.person_mobile,
    payment_intent_id: commonObj.randomNumberGenerator(),
    charge_id: "",
    amount: req.body.total,
    unit_amount: Math.round(req.body.total * 100),
    paid_amount: 0.0,
    refund_amount: 0.0,
    payment_method: "card",
    currency: req.body.currency_code,
    payment_for: "website order place",
    mgnt_disc_amt: req.body.mgnt_disc_amt,
    mgnt_disc_pct: req.body.mgnt_disc_pct,
    order_notes: req.body.order_notes,
    card_payment_type: req.body.card_payment_type,
    first_name: req.body.first_name,
    last_name: req.body.last_name,
    email: req.body.email ?? req.body.person_email,
    website_url_link:
      req.body.website_url_link == "" || req.body.website_url_link == undefined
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
    kotstatus: req.body.kotstatus,
    order_status: req.body.order_status,
    table_id: req.body.table_id,
    transaction_id: req.body.transaction_id,
    additional_payment_due: req.body.additional_payment_due,
  };

  try {
    const paymentIntent = await dojoPaymentLink(
      amount.value,
      amount.currencyCode,
      reference,
      business_id,
      outlet_id,
      tm_id,
      order_data
    );

    if (paymentIntent.status == "Created") {
      let order = new Order();
      await order.update_payment_status({
        update_order_intent_id: "1",
        transaction_id: paymentIntent.id,
        id: req.body.order_id,
      });
      return res.status(200).json({ success: true, paymentIntent });
    } else {
      return res
        .status(400)
        .json({ success: false, error: "Payment Intent creation failed" });
    }
  } catch (error: any) {
    let statusCode = 500;
    let errorMessage = "Unknown error";
    let errorCode = "UNKNOWN";
    let err = null;
    statusCode =
      error.status || error.statusCode || error.response?.status || 500;
    errorMessage =
      error.message || error.response?.statusText || "Unknown error";
    errorCode = error.code || error.response?.data?.code || "UNKNOWN";
    err = error.err || error.message;
    // 10. Send response with whatever we found
    res.status(500).json({
      success: false,
      error:
        error.err instanceof Error
          ? error.err.message
          : "Internal Server Error", //errorMessage,
      code: statusCode,
      dojoStatusCode: statusCode,
      // err: err,
    });
  }
};

export const processTerminalSession = async (req: Request, res: Response) => {
  try {
    const { terminalId, details, business_id, outlet_id, tm_id } = req.body;

    if (!terminalId || !details?.sale?.paymentIntentId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const session = await createTerminalSession(
      terminalId,
      details.sale.paymentIntentId,
      business_id,
      outlet_id,
      tm_id
    );
    res.status(200).json({ success: true, session });
  } catch (error: any) {
    let statusCode = 500;
    let errorMessage = "Unknown error";
    let errorCode = "UNKNOWN";
    let err = null;
    statusCode =
      error.status || error.statusCode || error.response?.status || 500;
    errorMessage =
      error.err instanceof Error ? error.err.message : "Internal Server Error";
    errorCode = error.code || error.response?.data?.code || "UNKNOWN";
    err = error.err || error.message;
    // 10. Send response with whatever we found
    res.status(500).json({
      success: false,
      error: errorMessage,
      code: statusCode,
      dojoStatusCode: statusCode,
      // err: err,
    });
  }
};
export const SessionSignatureVerification = async (
  req: Request,
  res: Response
) => {
  try {
    const { accepted, business_id, outlet_id, tm_id } = req.body;
    const { terminalSessionId } = req.params;
    const session = await signatureVerification(
      accepted,
      terminalSessionId,
      business_id,
      outlet_id,
      tm_id
    );
    res.status(200).json({ success: true, session });
  } catch (error: any) {
    let statusCode = 500;
    let errorMessage = "Unknown error";
    let errorCode = "UNKNOWN";
    let err = null;
    statusCode =
      error.status || error.statusCode || error.response?.status || 500;
    errorMessage =
      error.err instanceof Error ? error.err.message : "Internal Server Error";
    errorCode = error.code || error.response?.data?.code || "UNKNOWN";
    err = error.err || error.message;
    // 10. Send response with whatever we found
    res.status(500).json({
      success: false,
      error: errorMessage,
      code: statusCode,
      dojoStatusCode: statusCode,
      err: err,
    });
  }
};
export const getTerminalSessionController = async (
  req: Request,
  res: Response
) => {
  try {
    const terminalSessionId = req.query.terminalSessionId;
    const business_id = req.query.business_id;
    const outlet_id = req.query.outlet_id;
    const tm_id = req.query.tm_id;
    const sessionDetails = await getTerminalSession(
      terminalSessionId,
      business_id,
      outlet_id,
      tm_id
    );
    res.json(sessionDetails);
  } catch (error: any) {
    let statusCode = 500;
    let errorMessage = "Unknown error";
    let errorCode = "UNKNOWN";
    let err = null;
    statusCode =
      error.status || error.statusCode || error.response?.status || 500;
    errorMessage =
      error.err instanceof Error ? error.err.message : "Internal Server Error";
    errorCode = error.code || error.response?.data?.code || "UNKNOWN";
    err = error.err || error.message;
    // 10. Send response with whatever we found
    res.status(500).json({
      success: false,
      error: errorMessage,
      code: statusCode,
      dojoStatusCode: statusCode,
      err: err,
    });
  }
};
export const cancelTerminalSessionController = async (
  req: Request,
  res: Response
) => {
  const { terminalSessionId, business_id, outlet_id, tm_id } = req.query;

  if (!terminalSessionId) {
    return res
      .status(400)
      .json({ success: false, error: "Missing terminalSessionId" });
  }

  try {
    const data = await cancelTerminalSession(
      terminalSessionId,
      business_id,
      outlet_id,
      tm_id
    );
    res.json({ success: true, data });
  } catch (error: any) {
    let statusCode = 500;
    let errorMessage = "Unknown error";
    let errorCode = "UNKNOWN";
    let err = null;
    statusCode =
      error.status || error.statusCode || error.response?.status || 500;
    errorMessage =
      error.err instanceof Error ? error.err.message : "Internal Server Error";
    errorCode = error.code || error.response?.data?.code || "UNKNOWN";
    err = error.err || error.message;
    // 10. Send response with whatever we found
    res.status(500).json({
      success: false,
      error: errorMessage,
      code: statusCode,
      dojoStatusCode: statusCode,
      err: err,
    });
  }
};
export const getPaymentIntentController = async (
  req: Request,
  res: Response
) => {
  try {
    const { paymentIntentId } = req.params;
    const { business_id, outlet_id, tm_id } = req.body;

    if (!paymentIntentId) {
      return res
        .status(400)
        .json({ success: false, error: "Missing paymentIntentId" });
    }

    const response = await getPaymentIntent(
      paymentIntentId,
      business_id,
      outlet_id,
      tm_id
    );

    return res.status(200).json({ success: true, data: response });
  } catch (error: any) {
    let statusCode = 500;
    let errorMessage = "Unknown error";
    let errorCode = "UNKNOWN";
    let err = null;
    statusCode =
      error.status || error.statusCode || error.response?.status || 500;
    errorMessage =
      error.err instanceof Error ? error.err.message : "Internal Server Error";
    errorCode = error.code || error.response?.data?.code || "UNKNOWN";
    err = error.err || error.message;
    // 10. Send response with whatever we found
    res.status(500).json({
      success: false,
      error: errorMessage,
      code: statusCode,
      dojoStatusCode: statusCode,
      err: err,
    });
  }
};
export const cancelPaymentIntentController = async (
  req: Request,
  res: Response
) => {
  try {
    const { paymentIntentId, tm_id, business_id, outlet_id } = req.params;

    if (!paymentIntentId) {
      return res
        .status(400)
        .json({ success: false, error: "Missing paymentIntentId" });
    }

    const response = await cancelPaymentIntent(
      paymentIntentId,
      tm_id,
      business_id,
      outlet_id
    );

    return res.status(200).json({ success: true, data: response });
  } catch (error: any) {
    let statusCode = 500;
    let errorMessage = "Unknown error";
    let errorCode = "UNKNOWN";
    let err = null;
    statusCode =
      error.status || error.statusCode || error.response?.status || 500;
    errorMessage =
      error.err instanceof Error ? error.err.message : "Internal Server Error";
    errorCode = error.code || error.response?.data?.code || "UNKNOWN";
    err = error.err || error.message;
    // 10. Send response with whatever we found
    res.status(500).json({
      success: false,
      error: errorMessage,
      code: statusCode,
      dojoStatusCode: statusCode,
      err: err,
    });
  }
};
export const createUnlinkedRefundController = async (
  req: Request,
  res: Response
) => {
  try {
    const { terminalId, details, business_id, outlet_id, tm_id } = req.body;

    if (
      !terminalId ||
      !details?.unlinkedRefund?.amount?.value ||
      !details?.unlinkedRefund?.amount?.currencyCode
    ) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields in request body",
      });
    }

    const { value, currencyCode } = details.unlinkedRefund.amount;

    const response = await createUnlinkedRefundSession(
      terminalId,
      value,
      currencyCode,
      business_id,
      outlet_id,
      tm_id
    );

    return res.status(200).json({ success: true, data: response });
  } catch (error: any) {
    let statusCode = 500;
    let errorMessage = "Unknown error";
    let errorCode = "UNKNOWN";
    let err = null;
    statusCode =
      error.status || error.statusCode || error.response?.status || 500;
    errorMessage =
      error.err instanceof Error ? error.err.message : "Internal Server Error";
    errorCode = error.code || error.response?.data?.code || "UNKNOWN";
    err = error.err || error.message;
    // 10. Send response with whatever we found
    res.status(500).json({
      success: false,
      error: errorMessage,
      code: statusCode,
      dojoStatusCode: statusCode,
      err: err,
    });
  }
};

export const createSessionController = async (req: Request, res: Response) => {
  try {
    const {
      terminalId,
      sessionType,
      paymentIntentId,
      amount,
      currencyCode,
      business_id,
      outlet_id,
      order_from,
    } = req.body;

    if (
      (order_from != "1" && order_from != "2" && !terminalId) ||
      !sessionType
    ) {
      return res
        .status(400)
        .json({ success: false, error: "Missing required fields" });
    }

    const response = await createRefundOrSaleSession(
      terminalId,
      sessionType,
      paymentIntentId,
      amount,
      currencyCode,
      business_id,
      outlet_id,
      order_from
    );
    if (order_from == "1") {
      let commonObj = new Common();
      let commonSendMail = new CommonSendMail();
      const mail_template_path = path.join(
        __dirname,
        "..",
        "emailTemplate",
        "refundPayment.hbs"
      );
      const mail_content = commonObj.compileTemplate(mail_template_path, {
        ...req.body,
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
        name: req.body.first_name,
        amount: req.body.amount / 100,
      });
      var refund_mail_param = {
        email: req.body.person_email,
        business_id: req.body.business_id,
        outlet_id: req.body.outlet_id,
        mail_subject: "Refund Payment",
        mailContent: mail_content,
      };
      commonSendMail.mailsend(refund_mail_param);
      return res.status(200).json({ success: true, data: response.data });
    } else {
      return res.status(200).json({ success: true, data: response });
    }
  } catch (error: any) {
    let statusCode = 500;
    let errorMessage = "Unknown error";
    let errorCode = "UNKNOWN";
    let err = null;
    statusCode =
      error.status || error.statusCode || error.response?.status || 500;
    errorMessage =
      error.err instanceof Error ? error.err.message : "Internal Server Error";
    errorCode = error.code || error.response?.data?.code || "UNKNOWN";
    err = error.err || error.message;
    // 10. Send response with whatever we found
    res.status(500).json({
      success: false,
      error: errorMessage,
      code: statusCode,
      dojoStatusCode: statusCode,
      err: err,
    });
  }
};
export const listendojoWebhook = async (req: Request, res: Response) => {
  try {
    const event = req.body;
    const socket = WebSocketModule.getInstance();
    if (!event || !event?.data?.paymentStatus) {
      console.error("Invalid webhook payload");
      return res.status(400).send("Bad Request");
    }
    if (event.data.paymentStatus == "Captured") {
      const intentId = event.data.paymentIntentId;
      try {
        const result = await PaymentCardConfigModel.order_by_intent({
          intent_id: intentId,
        });
        console.log(result, "webbhook order result");
        if (!result || result.length === 0) {
          return res
            .status(404)
            .json({ success: false, error: "Order not found" });
        }

        const cart_clear_param = {
          session_id: result[0].session_id,
          customer_id: result[0].customer_id,
          order_insert_id: 0,
        };

        const cart_product = new CartProduct();

        result[0].order_from == "1"
          ? await cart_product.clear_cart(cart_clear_param)
          : "";

        socket.sendNotificationToOutlet(result[0].outlet_id, {
          title: "Order payment successful",
          body: "Dojo payment completed",
          type: "order_update",
          id: result[0].id,
          amount: result[0].additional_payment_due,
          additional_pay_type: "dojo",
          order_from: result[0].order_from,
          payment_status: event.data.paymentStatus,
        });
        return res.status(200).send("Webhook processed successfully");
      } catch (err: any) {
        console.error("Error during processing:", err.message);
        return res.status(500).json({ success: false, error: err.message });
      }
    } else if (event.event_type === "payment_failed") {
      return res.status(200).send("Webhook received (payment failed)");
    } else if (event.data.paymentStatus) {
      const intentId = event.data.paymentIntentId;
      const result = await PaymentCardConfigModel.order_by_intent({
        intent_id: intentId,
      });
      console.log(result, "webbhook order result");
      if (!result || result.length === 0) {
        return res
          .status(404)
          .json({ success: false, error: "Order not found" });
      }
      socket.sendNotificationToOutlet(result[0].outlet_id, {
        title: "Dojo transaction process",
        body: event.data.paymentStatus,
        type: "dojo_status_update",
        //  id: result[0].id,
        //  amount: result[0].additional_payment_due,
        //  additional_pay_type: "dojo",
        //  order_from: result[0].order_from,
      });
      return res.status(200).send("Webhook received (payment failed)");
    }

    return res.status(200).send("Webhook event ignored");
  } catch (error: any) {
    console.error("Unhandled error in webhook:", error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

export const listenStripeWebhook = async (req: Request, res: Response) => {
  let event;
  let order_id;
  let outlet_id;
  let order_no;
  let order = new Order();

  try {
    const metadata = req.body?.data?.object?.metadata;
    if (metadata) {
      order_id = metadata.order_id;
      outlet_id = metadata.outlet_id;
      order_no = metadata.order_no;
    } else {
      throw new Error("No metadata found in session");
    }
    event = req.body;
  } catch (err: any) {
    console.error("Webhook Error:", err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  // Handle the event
  switch (event.type) {
    case "checkout.session.completed":
      const checkoutSessionCompleted = event.data.object;
      // Handle session completed
      if (checkoutSessionCompleted.metadata?.order_id) {
        await order.update_payment_status({
          status: "Settled",
          id: checkoutSessionCompleted.metadata.order_id,
        });
        const socket = WebSocketModule.getInstance();
        socket.sendNotificationToOutlet(outlet_id, {
          title: "A order placed.",
          body: order_no,
          type: "order place",
        });
      }
      break;
    case "checkout.session.async_payment_failed":
      const checkoutSessionAsyncPaymentFailed = event.data.object;
      // Handle async payment failed
      if (checkoutSessionAsyncPaymentFailed.metadata?.order_id) {
        await order.update_payment_status({
          status: "Failed",
          id: checkoutSessionAsyncPaymentFailed.metadata.order_id,
        });
      }
      break;

    case "checkout.session.async_payment_succeeded":
      const checkoutSessionAsyncPaymentSucceeded = event.data.object;
      // Handle async payment succeeded
      if (checkoutSessionAsyncPaymentSucceeded.metadata?.order_id) {
        await order.update_payment_status({
          status: "Settled",
          id: checkoutSessionAsyncPaymentSucceeded.metadata.order_id,
        });
      }
      break;

    case "checkout.session.expired":
      const checkoutSessionExpired = event.data.object;
      // Handle session expired
      if (checkoutSessionExpired.metadata?.order_id) {
        await order.update_payment_status({
          status: "Expired",
          id: checkoutSessionExpired.metadata.order_id,
        });
      }
      break;

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.status(200).send("Webhook processed successfully");
};
