import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { WebsiteSetup } from "../modules/WebsiteSetupModule";
let messageObj: any;
/**
 * website setup theme style and bussiness location
 */
class websiteSetupController {
  /**
   * Insert Website setup theme style and bussiness location
   * @Params token,theme style and bussiness location details,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static insert = async (req: Request, res: Response) => {
    let params = req.body;
    const websiteSetup = new WebsiteSetup();
    websiteSetup
      .insert(params)
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Record inserted successfully",
          },
          data: result,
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
   * Update Website setup theme style and bussiness location
   * @Params token,theme style and bussiness location details,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update = async (req: Request, res: Response) => {
    let params = req.body;
    const websiteSetup = new WebsiteSetup();
    websiteSetup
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
   * get Website setup theme style and bussiness location details
   * @Params token,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get = async (req: Request, res: Response) => {
    let params = req.query;
    const websiteSetup = new WebsiteSetup();
    websiteSetup
      .get(params)
      .then((result) => {
        if (result.length > 0) {
          let data = result[0];
          data.color_style = JSON.parse(data.color_style);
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
}

export default websiteSetupController;
