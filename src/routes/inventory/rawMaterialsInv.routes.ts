import { raw, Router } from "express";
import rawMaterialController from "../../controller/Inventory/rawMaterialInvController"
const rawMaterialinv = Router();

rawMaterialinv.post("/", rawMaterialController.insert);
rawMaterialinv.put("/:id", rawMaterialController.update);
rawMaterialinv.get("/", rawMaterialController.get);
rawMaterialinv.get("/:id", rawMaterialController.get);
rawMaterialinv.delete("/:id", rawMaterialController.delete);

export default rawMaterialinv;
