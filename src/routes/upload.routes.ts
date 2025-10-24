import { Router } from "express";
import uploadController from "../controller/UploadController";
const uploadRouter = Router();
const upload = require("../middleware/upload");
//product upload
uploadRouter.post(
  "/excel/productUpload",
  upload.single("file"),
  uploadController.upload
);
uploadRouter.post(
  "/excel/categoryupload",
  upload.single("file"),
  uploadController.category_upload
);
// product download
uploadRouter.get("/excel/productDownload", uploadController.download);
uploadRouter.get(
  "/excel/download_invoice_excel",
  uploadController.download_invoice_excel
);
uploadRouter.get(
  "/pdf/download_invoice_pdf",
  uploadController.download_invoice_pdf
);

export default uploadRouter;
