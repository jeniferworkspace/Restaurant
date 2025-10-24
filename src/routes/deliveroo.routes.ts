import { Router } from "express";
import DeliverooController from "../controller/DeliverooController";
import DeliverooMenuController from "../controller/DeliverooMenuController";
import DeliverooOrderController from "../controller/DeliverooOrderController";
import { verifyDeliverooSignature } from "../middleware/deliverooMiddleware";

const deliverooRouter = Router();
const deliverooController = new DeliverooController();
const deliverooMenuController = new DeliverooMenuController();
const deliverooOrderController = new DeliverooOrderController();

/* API endpoints for POS system (senarios) */
deliverooRouter.put(
  "/site/map_outlet/:site_id",
  deliverooController.mapOutletSiteId
);

/* Webhook endpoints (with signature verification) */
deliverooRouter.post(
  "/webhooks/order",
  // verifyDeliverooSignature,
  deliverooOrderController.handleOrderEvents
);
deliverooRouter.post(
  "/webhooks/order_pickup",
  // verifyDeliverooSignature,
  deliverooOrderController.handlePickupOrderEvents
);
deliverooRouter.post(
  "/webhooks/menu",
  // verifyDeliverooSignature,
  deliverooMenuController.handleMenuEvents
);

/* API endpoints for POS system (Orders) */
deliverooRouter.get("/orders", deliverooOrderController.getOrders);
deliverooRouter.get("/orders/:orderId", deliverooOrderController.getOrder);
//accept order in restaurant
deliverooRouter.post(
  "/orders/:orderId/accept",
  // deliverooController.acceptOrder
  deliverooOrderController.orderConfirmation
);
deliverooRouter.post(
  "/orders/:orderId/prep-stage",
  deliverooOrderController.markOrderReady
);
// cancel order in restaurant
deliverooRouter.post(
  "/orders/:orderId/cancel",
  deliverooOrderController.orderConfirmation
);

/* API endpoints for POS system (Menus) */
deliverooRouter.post("/menu/upload", deliverooMenuController.uploadMenu);
// deliverooRouter.post("/menu/upload", deliverooController.uploadMenu);
deliverooRouter.put(
  "/menu/availability/:itemId",
  deliverooMenuController.updateItemAvailability
);

export default deliverooRouter;
