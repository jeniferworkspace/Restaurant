/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, August 2021
 */
import { Router } from "express";
import superAdminController from "../controller/SuperAdminConroller";
const superAdminRouter = Router();

superAdminRouter.post("/genschema", superAdminController.generateSchema);
export default superAdminRouter;
