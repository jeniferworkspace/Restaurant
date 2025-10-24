import { Router } from "express";
import rawMaterialinv from "./rawMaterialsInv.routes";
import supplierInv from "./supplierInv.routes";
import purchaseOrderInv from "./purchaseOrderInv.routes";
const routes = Router();
// Implement API base paths with their corresponding resources and the associated actions performed in their respective containing files.
routes.use("/raw_materials", rawMaterialinv);
routes.use("/supplier", supplierInv);
routes.use("/purchase_order", purchaseOrderInv);

export default routes;