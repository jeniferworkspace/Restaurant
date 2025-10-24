import { Router } from "express";
const multer = require("multer");
import * as unituploadController from "../controller/UnitUploadController";

import * as categoryuploadController from "../controller/CategoryUploadController";

const uploadRouter = Router();

// Multer configuration for file upload
const storage = multer.diskStorage({
  destination: function (req: any, file: any, cb: any) {
    cb(null, "./uploads/");
  },
  filename: function (req: any, file: any, cb: any) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage: storage });

// Unit Routes
uploadRouter.get("/excel/unit_download", unituploadController.downloadUnit);
uploadRouter.post(
  "/excel/unit_upload",
  upload.single("file"),
  unituploadController.uploadUnit
);

// Category Routes
// Category Routes
uploadRouter.get(
  "/excel/category_download",
  categoryuploadController.downloadCategory
);
uploadRouter.post(
  "/excel/category_upload",
  upload.single("file"),
  categoryuploadController.uploadCategory
);

export default uploadRouter;
