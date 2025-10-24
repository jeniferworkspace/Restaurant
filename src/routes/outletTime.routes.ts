/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, August 2021
 */
import { Router } from "express";
import outletTimeController from "../controller/OutletTimeController";
const outletTimeRouter = Router();

outletTimeRouter.post(
  "/insertOutletTime",
  outletTimeController.insertOutletTime
);
outletTimeRouter.get("/insertOutletTime", outletTimeController.get);
export default outletTimeRouter;
