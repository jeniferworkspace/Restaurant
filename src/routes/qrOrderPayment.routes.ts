import { Router } from "express";
import qrPaymentController from "../controller/QROrderPaymentController";
const QROrderPaymentRouter = Router();
/* online orders */
QROrderPaymentRouter.post("/payment", qrPaymentController.qr_payments);
QROrderPaymentRouter.get("/payment/success", qrPaymentController.success);
QROrderPaymentRouter.get("/payment/cancel", qrPaymentController.cancel);

export default QROrderPaymentRouter;
