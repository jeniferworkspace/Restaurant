import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { WebsiteAboutUs } from "../modules/WebsiteAboutUsModule";
let messageObj: any;
/**
 * Website setup About us
 */
class websiteAboutUsController {
  /**
   * Insert website setup About us details
   * @Params token,About us param details,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static insert = async (req: Request, res: Response) => {
    let params = req.body;
    const websiteAboutus = new WebsiteAboutUs();
    websiteAboutus
      .insert(params)
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Record inserted successfully",
          },
          data: result[0],
        });
      })
      .catch((error) => {
        console.log(error);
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
   * Update website setup About us details
   * @Params token,About us param details,business_id,outlet_id,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update = async (req: Request, res: Response) => {
    let params = req.body;
    const websiteAboutus = new WebsiteAboutUs();
    websiteAboutus
      .update(params)
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Record updated successfully",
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
   * Get website setup About us details
   * @Params token,About us param details,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get = async (req: Request, res: Response) => {
    let params = req.query;
    const websiteAboutus = new WebsiteAboutUs();
    websiteAboutus
      .get(params)
      .then((result) => {
        if (result.length > 0) {
          let data = result[0];
          data.about_section_two_layout_images =
            data.about_section_two_layout_images.split(",");
          data.about_section_three_layout_images =
            data.about_section_three_layout_images.split(",");
          data.about_section_three_point_one_icon = {
            id: data.about_section_three_point_one_icon_id,
            image: data.about_section_three_point_one_icon,
          };
          data.about_section_three_point_two_icon = {
            id: data.about_section_three_point_two_icon_id,
            image: data.about_section_three_point_two_icon,
          };
          data.about_section_three_point_three_icon = {
            id: data.about_section_three_point_three_icon_id,
            image: data.about_section_three_point_three_icon,
          };
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
            data: data,
          });
        } else {
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
            data: result,
          });
        }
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

export default websiteAboutUsController;
