import { Router } from "express";
import { SupplierController } from "../../controller/Inventory/SupplierInvController";

const supplierInv = Router();

supplierInv.post("/", SupplierController.insert);
supplierInv.put("/:id", SupplierController.update);
supplierInv.get("/", SupplierController.get);
supplierInv.get("/:id", SupplierController.get);
supplierInv.delete("/:id", SupplierController.delete);

export default supplierInv;