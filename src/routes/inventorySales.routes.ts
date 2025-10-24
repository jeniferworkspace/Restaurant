import { Router } from "express";
import inventorysaleController from "../controller/InventorySaleController";
const InventorySaleRouter = Router();
InventorySaleRouter.get("/", inventorysaleController.get);
InventorySaleRouter.get("/:id", inventorysaleController.get);
InventorySaleRouter.post("/insert", inventorysaleController.insert);
InventorySaleRouter.post("/return", inventorysaleController.return);
InventorySaleRouter.put("/update/:id", inventorysaleController.update);

InventorySaleRouter.delete("/delete/:id", inventorysaleController.delete);

export default InventorySaleRouter;
