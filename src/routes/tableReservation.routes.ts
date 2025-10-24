import { Router } from "express";
const tableReservationRouter = Router();
import tableReservationController from "../controller/TableReservationController";

tableReservationRouter.post(
  "/book_table",
  tableReservationController.book_table
);
tableReservationRouter.get("/", tableReservationController.get);
tableReservationRouter.get("/:id", tableReservationController.get);
tableReservationRouter.put(
  "/update_status/:id",
  tableReservationController.update_status
);

export default tableReservationRouter;
