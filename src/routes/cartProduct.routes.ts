import { Router } from "express";
import cartProductController from "../controller/CartProductController";
const cartProductRouter = Router();

cartProductRouter.post("/insert", cartProductController.insert);
cartProductRouter.put("/update/:id", cartProductController.update);
cartProductRouter.get("/", cartProductController.get);
cartProductRouter.put("/delete/:id", cartProductController.delete);
cartProductRouter.put("/clear_cart", cartProductController.clear_cart);

export default cartProductRouter;
