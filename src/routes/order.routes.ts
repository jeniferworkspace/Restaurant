import { Router } from "express";
import OrderController from "../controller/OrderController";
const orderRouter = Router();

orderRouter.get("/tabledetails", OrderController.tabledetails);
orderRouter.get("/orders_count", OrderController.getOrdersCount);
orderRouter.post("/insert", OrderController.insert);
orderRouter.post(
  "/automate_customer_order",
  OrderController.automate_customer_order
);
orderRouter.post("/insertsplitbill", OrderController.insertsplitbill);
orderRouter.get("/tbl_orders", OrderController.get_tbl_orders);
orderRouter.get("/kot_active_orders", OrderController.waiter_order_get);
orderRouter.get("/kot_ready_orders", OrderController.kot_ready_orders);
orderRouter.get("/", OrderController.get);
orderRouter.get("/unclear_tbl_orders", OrderController.unclear_tbl_orders);
orderRouter.get("/:id", OrderController.get);
orderRouter.put("/update/:id", OrderController.update);
orderRouter.put("/update_feedback/:id", OrderController.update_feedback);
orderRouter.put("/order_in_billing/:id", OrderController.is_order_in_billing);
//order status update
orderRouter.put(
  "/update_order_status/:id",
  OrderController.update_order_status
);
orderRouter.put("/updatesplitbill/:id", OrderController.updatesplitbill);
orderRouter.put("/return", OrderController.returnOrder);
orderRouter.post("/apply_coupon", OrderController.get_coupon_loyalty_values);
orderRouter.put("/update_order", OrderController.updateOrder);
orderRouter.put("/update_order_item", OrderController.UpdateOrderItem);
orderRouter.put(
  "/update_unclear_orders",
  OrderController.update_unclear_orders
);
orderRouter.put("/join_table", OrderController.join_table);
orderRouter.post("/split_table", OrderController.split_table);
orderRouter.get("/splitbillnfo/:id", OrderController.getsplitorderinfo);

export default orderRouter;
