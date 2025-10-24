import { Router } from "express";
import CouponController from "../controller/CouponController";
const couponRouter = Router();

couponRouter.post("/insert", CouponController.insert);
couponRouter.get("/:id", CouponController.get);

export default couponRouter;
