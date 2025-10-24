/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jenifer <jenifer@efficient-works.com>, May 2023
 */
import { Router } from "express";
import featureOptionsController from "../controller/FeatureOptionsController";
const featureOptionsRouter = Router();

featureOptionsRouter.post("/insert", featureOptionsController.insert);
featureOptionsRouter.get("/", featureOptionsController.get);
featureOptionsRouter.get("/:id", featureOptionsController.get);
featureOptionsRouter.put("/update/:id", featureOptionsController.update);
featureOptionsRouter.delete("/delete/:id", featureOptionsController.delete);
export default featureOptionsRouter;
