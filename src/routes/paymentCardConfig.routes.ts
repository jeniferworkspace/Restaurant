import express from "express";
import * as PaymentCardController from "../controller/paymentCardConfigController";
import bodyParser from "body-parser";

const PaymentCardRouter = express.Router();
PaymentCardRouter.get(
  "/get_terminal_sessions",
  PaymentCardController.getTerminalSessionController
);
PaymentCardRouter.put(
  "/terminal_sessions",
  PaymentCardController.cancelTerminalSessionController
);
PaymentCardRouter.get(
  "/dojo_payment_intent/:paymentIntentId",
  PaymentCardController.getPaymentIntentController
);
PaymentCardRouter.delete(
  "/dojo_payment_intent/:paymentIntentId",
  PaymentCardController.cancelPaymentIntentController
);
PaymentCardRouter.get("/", PaymentCardController.getAllConfigs);
PaymentCardRouter.get("/:id", PaymentCardController.getConfigById);
PaymentCardRouter.post("/", PaymentCardController.insertConfig);
PaymentCardRouter.put("/:id", PaymentCardController.updateConfig);
PaymentCardRouter.delete("/:id", PaymentCardController.deleteConfig);
PaymentCardRouter.post(
  "/dojo_payment_intent",
  PaymentCardController.processPaymentIntent
);
PaymentCardRouter.post(
  "/dojo_payment_link",
  PaymentCardController.processPaymentLink
);

PaymentCardRouter.post(
  "/terminal_sessions",
  PaymentCardController.processTerminalSession
);
PaymentCardRouter.post(
  "/terminal_sessions_refund",
  PaymentCardController.createUnlinkedRefundController
);
PaymentCardRouter.post(
  "/terminal_sessions/create",
  PaymentCardController.createSessionController
);
PaymentCardRouter.put(
  "/tm_session_verify/:terminalSessionId",
  PaymentCardController.SessionSignatureVerification
);
PaymentCardRouter.post(
  "/webhook/stripe",
  express.json({ type: "application/json" }),
  PaymentCardController.listenStripeWebhook
);
PaymentCardRouter.post(
  "/webhook/dojo",
  PaymentCardController.listendojoWebhook
);

export default PaymentCardRouter;
