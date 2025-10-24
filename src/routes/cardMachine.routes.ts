import { Router } from "express";
import CardMachineController from "../controller/CardMachineController";
const cardMachineRouter = Router();

cardMachineRouter.post("/insert", CardMachineController.insert);
cardMachineRouter.get("/", CardMachineController.get);
cardMachineRouter.get("/machinename", CardMachineController.getMachinename);
cardMachineRouter.get("/:id", CardMachineController.get);
cardMachineRouter.put("/update/:id", CardMachineController.update);
cardMachineRouter.put(
  "/update_pairCode/:id",
  CardMachineController.update_pairId
);
cardMachineRouter.delete("/delete/:id", CardMachineController.delete);

export default cardMachineRouter;
