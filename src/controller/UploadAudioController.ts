import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { UploadAudio } from "../modules/UploadAudioModule";
const upload = require("../middleware/upload");
import { Common } from "../modules/CommonModel";
let messageObj: any;
/**
 * Upload Image
 */
class uploadAudioController {
  /**
   * Insert audio file in server folder and save that file name in database
   * @Params token,image name,file type,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static insert = async (req: any, res: any) => {
    try {
      upload.fields([{ name: "file", maxCount: 10 }])(
        req,
        res,
        function (err: any) {
          if (err) {
            messageObj = req.__("Avatar Upload Failed");
            res.status(httpcodes["Method Not Allowed"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: err,
              },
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
            }
            let img_file_name = "";
            img_file_name = img_fle_name(req.files["file"]);
            let params = {
              outlet_id: req.body.outlet_id,
              business_id: req.body.business_id,
              image_name: img_file_name,
            };
            const uploadAudio = new UploadAudio();
            uploadAudio
              .insert(params)
              .then((result) => {
                result["image_name"] = img_file_name;
                messageObj = req.__("Success");
                res.status(httpcodes["Ok"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: messageObj.description,
                  },
                  data: result,
                });
              })
              .catch((error) => {
                console.log(error);
                messageObj = req.__("Internal Server Error");
                res.status(500).json({
                  code: messageObj.code,
                  message: messageObj.message,
                  description: error.code,
                });
              });
          }
        }
      );
    } catch (error) {
      console.error(error);
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: error,
        },
      });
    }
  };
  /**
   * Update image file in server folder and save that file name in database
   * @Params token,image name,file type,business_id,outlet_id,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update = async (req: any, res: any) => {
    try {
      // Use the multer middleware in your controller
      upload.fields([{ name: "file", maxCount: 10 }])(
        req,
        res,
        function (err: any) {
          if (err) {
            console.log(err);
            messageObj = req.__("Avatar Upload Failed");
            res.status(httpcodes["Method Not Allowed"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: err,
              },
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
            }
            let params = req.body;
            const image_file: any =
              typeof req.body.file === "string"
                ? req.body.file
                : img_fle_name(req.files["file"]);

            let args = {
              image_name: image_file,
            };
            const uploadAudio = new UploadAudio();
            uploadAudio
              .update(args, params.id)
              .then((result) => {
                messageObj = req.__("Success");
                res.status(httpcodes["Ok"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: messageObj.description,
                  },
                  data: result,
                });
              })
              .catch((error) => {
                messageObj = req.__("Internal Server Error");
                res.status(httpcodes["Internal Server Error"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: error.code,
                  },
                });
              });
          }
        }
      );
    } catch (error) {
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: error,
        },
      });
    }
  };
  /**
   * get image names
   * @Params token,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get = async (req: Request, res: Response) => {
    let params = req.query;
    const uploadAudio = new UploadAudio();
    uploadAudio
      .get(params)
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: result,
        });
      })
      .catch((error) => {
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  /**
   * delete image names
   * @Params token,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static delete = async (req: Request, res: Response) => {
    let params = req.query;
    const uploadAudio = new UploadAudio();
    uploadAudio
      .delete(params.id)
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: result,
        });
      })
      .catch((error) => {
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
}

export default uploadAudioController;
