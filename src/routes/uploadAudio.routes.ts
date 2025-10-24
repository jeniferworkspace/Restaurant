import { Router } from "express";
import uploadAudioController from "../controller/UploadAudioController";
const uploadAudioRouter = Router();

uploadAudioRouter.post("/insert", uploadAudioController.insert);
uploadAudioRouter.put("/update/:id", uploadAudioController.update);
uploadAudioRouter.get("/", uploadAudioController.get);
// delete online order setup images from folder based on business_id and outlet_id
uploadAudioRouter.delete("/delete", uploadAudioController.delete);

export default uploadAudioRouter;
