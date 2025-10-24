const multer = require("multer");
const path = require("path");
const fs = require("fs");
import { FILE_PATH_DIR } from "../config/config";
const excelFilter = (req: any, file: any, cb: any) => {
  if (req.body.upload_type == "image") {
    if (
      file.mimetype == "image/png" ||
      file.mimetype == "image/jpg" ||
      file.mimetype == "image/jpeg" ||
      file.mimetype == "image/svg+xml" ||
      file.mimetype == "application/pdf" ||
      file.mimetype == "image/gif"
    ) {
      cb(null, true);
    } else {
      cb("Please upload only .png, .jpg and .jpeg image format files.", false);
    }
  } else {
    if (
      file.mimetype.includes("excel") ||
      file.mimetype.includes("spreadsheetml")
    ) {
      cb(null, true);
    } else {
      cb("Please upload only excel file.", false);
    }
  }
};
var storage = multer.diskStorage({
  destination: (req: any, file: any, cb: any) => {
    var uploaddir = get_upload_dir(req.body.setup_tab);
    cb(null, uploaddir);
  },
  filename: (req: any, file: any, cb: any) => {
    const isImage = req.body.upload_type === "image";
    const fileName = isImage
      ? `${req.body.business_id}-${req.body.outlet_id}-${file.originalname}`
      : `${Date.now()}-epos_porduct_upload-${file.originalname}`;

    const filePath = path.join(get_upload_dir(req.body.setup_tab), fileName);
    // Check if the file already exists
    fs.access(filePath, (err: any) => {
      if (err) {
        console.log(err);
        // File does not exist, proceed with the filename
        cb(null, fileName);
      } else {
        // File already exists, handle the conflict (skip or append file)
        fs.unlink(filePath, (unlinkError: any) => {
          if (unlinkError) {
            // Handle unlink error, maybe log it or take other actions
          }
          // Continue with the original filename
          cb(null, fileName);
        });
      }
    });
  },
});
function get_upload_dir(setup_tab: any) {
  return setup_tab == "website_order"
    ? path.join(__dirname, "", FILE_PATH_DIR.order)
    : setup_tab == "header_footer"
    ? path.join(__dirname, "", FILE_PATH_DIR.headerFooter)
    : setup_tab == "about_us"
    ? path.join(__dirname, "", FILE_PATH_DIR.aboutUs)
    : setup_tab == "home page"
    ? path.join(__dirname, "", FILE_PATH_DIR.homePage)
    : setup_tab == "weekendSpl"
    ? path.join(__dirname, "", FILE_PATH_DIR.weekendSpecial)
    : setup_tab == "icon"
    ? path.join(__dirname, "", FILE_PATH_DIR.icon)
    : path.join(__dirname, "../uploads/");
}
var uploadFile = multer({ storage: storage, fileFilter: excelFilter });
module.exports = uploadFile;
