import { Router } from "express";
import stockOutController from "../controller/StockOutController";
const stockOutRouter = Router();

stockOutRouter.post("/insert", stockOutController.insert);
stockOutRouter.get("/:id", stockOutController.get);
stockOutRouter.get("/", stockOutController.get);
stockOutRouter.put("/update/:id", stockOutController.update);
stockOutRouter.delete("/delete/:id", stockOutController.delete);

export default stockOutRouter;
