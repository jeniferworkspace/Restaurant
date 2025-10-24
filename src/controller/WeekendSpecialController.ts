import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import config from "../config/config";
import { weekendSpecial } from "../modules/WeekendSpecialModule";
const upload = require("../middleware/upload");
/**
 * weekend Special
 */
class weekendSpecialController {
  /**
   * Insert weekend special gif image and file
   * @Params token,gif image and pdf file, start date, end date,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static insert = async (req: any, res: any) => {
    try {
      // Use the multer middleware in your controller
      upload.fields([
        { name: "weekendspl_img", maxCount: 5 },
        { name: "weekendspl_file", maxCount: 5 },
      ])(req, res, function (err: any) {
        if (err) {
          console.log(err);
          res.status(httpcodes["Bad Request"]).json({
            message: "Multer error",
            error: err.message,
          });
        } else {
          function img_fle_name(images: any) {
            const fileNames =
              images.length > 0
                ? images
                    .map(
                      (image: any) =>
                        `${req.body.business_id}-${req.body.outlet_id}-${image.originalname}`
                    )
                    .join(",")
                : "";
            return fileNames;
          }
          let weekendspl_img: any = img_fle_name(req.files["weekendspl_img"]);
          let weekendspl_file: any = img_fle_name(req.files["weekendspl_file"]);

          let params = req.body;
          let args = {
            start_date: params.start_date,
            end_date: params.end_date,
            business_id: params.business_id,
            outlet_id: params.outlet_id,
            weekendspl_file: weekendspl_file,
            weekendspl_img: weekendspl_img,
          };
          const homePage = new weekendSpecial();
          homePage
            .insert(args)
            .then((result) => {
              let success = req.__("Success");
              res.status(httpcodes["Ok"]).json({
                message: success,
                data: result,
              });
            })
            .catch((error) => {
              console.log(error);
              res
                .status(500)
                .json({ message: "Internal server error", error: error });
              return 0;
            });
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal server error" });
    }
  };
  /**
   * Update weekend special images and files
   * @Params token,weekendSpl_img,weekendSpl_file,start_date,end_date,setup_tab,image_type,business_id,outlet_id,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update = async (req: any, res: any) => {
    try {
      // Use the multer middleware in your controller
      upload.fields([
        { name: "weekendspl_img", maxCount: 5 },
        { name: "weekendspl_file", maxCount: 5 },
      ])(req, res, function (err: any) {
        if (err) {
          console.log(err);
          res.status(httpcodes["Method Not Allowed"]).json({
            message: err,
          });
        } else {
          function img_fle_name(images: any) {
            const imageNames =
              images.length > 0
                ? images
                    .map(
                      (image: any) =>
                        `${req.body.business_id}-${req.body.outlet_id}-${image.originalname}`
                    )
                    .join(",")
                : "";
            return imageNames;
            // Handle text field logic
          }
          let params = req.body;
          let weekendspl_img: any =
            typeof req.body.weekendspl_img === "string"
              ? req.body.weekendspl_img
              : img_fle_name(req.files["weekendspl_img"]);
          let weekendspl_file: any =
            typeof req.body.weekendspl_file === "string"
              ? req.body.weekendspl_file
              : img_fle_name(req.files["weekendspl_file"]);
          let args = {
            weekendspl_img: weekendspl_img,
            weekendspl_file: weekendspl_file,
            start_date: params.start_date,
            end_date: params.end_date,
            outlet_id: params.outlet_id,
            business_id: params.business_id,
            id: params.id,
          };

          const websiteSetup = new weekendSpecial();
          websiteSetup
            .update(args, params.id)
            .then((result) => {
              let success = req.__("Success");
              res.status(httpcodes["Ok"]).json({
                message: success,
                data: result,
              });
            })
            .catch((error) => {
              console.log(error);
              res
                .status(500)
                .json({ message: "Internal server error", error: error });
              return 0;
            });
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal server error" });
    }
  };
  /**
   * get weekend special details
   * @Params token,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get = async (req: Request, res: Response) => {
    let params = req.query;
    const websiteSetup = new weekendSpecial();
    websiteSetup
      .get(params)
      .then((result) => {
        if (result.length > 0) {
          let data = result[result.length - 1];
          let success = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: success,
            data: data,
          });
        } else {
          let success = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: success,
            data: result,
          });
        }
      })
      .catch((error) => {
        console.log(error);
        res
          .status(httpcodes["Internal Server Error"])
          .json({ error: error.code, message: "Internal server error" });
      });
  };
}

export default weekendSpecialController;
