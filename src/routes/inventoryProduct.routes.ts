import { Router } from "express";
import inventoryProdController from "../controller/InventoryProductController";
const inventoryProdRouter = Router();

inventoryProdRouter.post("/insert", inventoryProdController.insert);
inventoryProdRouter.put("/update/:id", inventoryProdController.update);
inventoryProdRouter.get("/", inventoryProdController.get);
inventoryProdRouter.get("/:id", inventoryProdController.get);
inventoryProdRouter.delete("/delete/:id", inventoryProdController.delete);

export default inventoryProdRouter;
