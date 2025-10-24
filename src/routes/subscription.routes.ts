/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jenifer <jenifer@efficient-works.com>, May 2023
 */
import { Router } from "express";
import subscriptionController from "../controller/SubscriptionController";
const supscriptionRouter = Router();

supscriptionRouter.post("/insert", subscriptionController.insert);
supscriptionRouter.get("/", subscriptionController.get);
supscriptionRouter.get("/:id", subscriptionController.get);
export default supscriptionRouter;
