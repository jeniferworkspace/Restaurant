import { Router } from "express";
import CustomerAddressMapController from "../controller/CustomerAddressMapController";
const CustomerAddressMapRouter = Router();

CustomerAddressMapRouter.get("/", CustomerAddressMapController.get);
CustomerAddressMapRouter.get("/:id", CustomerAddressMapController.get);
CustomerAddressMapRouter.post("/insert", CustomerAddressMapController.insert);
CustomerAddressMapRouter.put(
  "/update/:id",
  CustomerAddressMapController.update
);
CustomerAddressMapRouter.delete(
  "/delete/:id",
  CustomerAddressMapController.delete
);

export default CustomerAddressMapRouter;
