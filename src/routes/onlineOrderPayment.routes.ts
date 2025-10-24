import { Router } from "express";
import onlinePaymentController from "../controller/OnlinePaymentController";
const express = require("express");
const OnlinePaymentRouter = Router();
/* online orders */
OnlinePaymentRouter.post("/payment", onlinePaymentController.payments);
OnlinePaymentRouter.get("/payment/success", onlinePaymentController.success);
OnlinePaymentRouter.get("/payment/cancel", onlinePaymentController.cancel);

export default OnlinePaymentRouter;
