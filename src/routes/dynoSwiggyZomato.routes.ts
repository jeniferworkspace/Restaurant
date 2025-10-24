import { Router } from "express";
import DynoSwiggyZomatoOrderController from "../controller/DynoSwiggyZomatoOrderController";

const dynoSwiggyZomatoRouter = Router();
const dynoSwiggyZomatoOrderController = new DynoSwiggyZomatoOrderController();

/* Webhook endpoints  */
dynoSwiggyZomatoRouter.post(
  "/webhooks/orders",
  dynoSwiggyZomatoOrderController.handleOrderEvents
);
dynoSwiggyZomatoRouter.post(
  "/webhooks/orders/*/status",
  (req, res, next) => {
    // Extract orderId from path manually
    const orderId = req.path.split("/")[3]; // Gets the ID from path
    req.params.orderId = orderId;
    next();
  },
  dynoSwiggyZomatoOrderController.handleOrderStatus
);

/* API endpoints for POS system (Orders) */
/* dynoSwiggyZomatoRouter.get("/orders", dynoSwiggyZomatoOrderController.getOrders);
dynoSwiggyZomatoRouter.get("/orders/:orderId", dynoSwiggyZomatoOrderController.getOrder); */

//accept order in restaurant
dynoSwiggyZomatoRouter.post(
  "/orders/:orderId/accept",
  dynoSwiggyZomatoOrderController.orderConfirmationStatus
);
dynoSwiggyZomatoRouter.post(
  "/orders/:orderId/prep-stage",
  dynoSwiggyZomatoOrderController.orderConfirmationStatus
);
// cancel order in restaurant
dynoSwiggyZomatoRouter.post(
  "/orders/:orderId/cancel",
  dynoSwiggyZomatoOrderController.orderConfirmationStatus
);

export default dynoSwiggyZomatoRouter;
