import { Router } from "express";
import uploadImageController from "../controller/UploadImageController";
const uploadImageRouter = Router();

uploadImageRouter.post("/insert", uploadImageController.insert);
uploadImageRouter.put("/update/:id", uploadImageController.update);
uploadImageRouter.get("/", uploadImageController.get);
// delete online order setup images from folder based on business_id and outlet_id
uploadImageRouter.delete("/delete", uploadImageController.delete);

export default uploadImageRouter;
