import { Router } from "express";
import PaymentTransactionController from "../controller/PaymentTransactionController";
const PaymentRouter = Router();
PaymentRouter.get(
  "/pay_additional_due_amount",
  PaymentTransactionController.completeDuePayment
);
PaymentRouter.get(
  "/automate_customer_order_payment",
  PaymentTransactionController.automate_customer_order_payment
);
PaymentRouter.post(
  "/send_payment_link",
  PaymentTransactionController.sendPaymentLink
);
PaymentRouter.put(
  "/refund_payment",
  PaymentTransactionController.refundPayment
);
PaymentRouter.get("/success", PaymentTransactionController.success);
PaymentRouter.get("/cancel", PaymentTransactionController.cancel);

export default PaymentRouter;
