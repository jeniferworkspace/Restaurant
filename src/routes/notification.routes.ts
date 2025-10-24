import { Router } from "express";
import NotificationController from "../controller/NotificationController";
const upload = require("../middleware/upload");
const notificationRouter = Router();

notificationRouter.get("/sendreport", NotificationController.sendreport);

export default notificationRouter;
