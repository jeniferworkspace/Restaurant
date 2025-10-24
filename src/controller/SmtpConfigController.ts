import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { SmtpConfig } from "../modules/SmtpConfigModule";
let messageObj: any;
/**
 * BusinessMailConfigurationController
 */
class SmtpConfigController {
  /**
   * Insert mail Configuration details
   * @Params token,smtp_host,smtp_port,mail_address,password
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static insert = async (req: Request, res: Response) => {
    let params = req.body;
    let stripConfigObj = new SmtpConfig();
    stripConfigObj
      .insert(params)
      .then(async (result) => {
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
            description: error.code,
            message: messageObj.message,
          },
        });
      });
  };
  /**
   * Update smtp Configuration detail
   * @Params token,business mail Configuration details,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update = async (req: Request, res: Response) => {
    let SmtpConfigObj = new SmtpConfig();
    SmtpConfigObj.update(req.body, req.params.id)
      .then(async (result) => {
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
            description: error.code,
            message: messageObj.message,
          },
        });
      });
  };
  /**
   * List all Stripe Configuration details
   * @Params token,id,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get = async (req: Request, res: Response) => {
    let params = req.query; //req.params;//req.body;
    let SmtpConfigObj = new SmtpConfig();
    let resonse = await SmtpConfigObj.get(params)
      .then((result) => {
        if (result.length > 0) {
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
            data: result,
          });
        } else {
          let message = req.__("Bad Request");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              description: messageObj.code,
              message: messageObj.message,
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
            description: error.code,
            message: messageObj.message,
          },
        });
      });
  };
  /**
   * delete Stripe Configuration detail
   * @Params token,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static delete = async (req: Request, res: Response) => {
    let params = req.body; //req.query
    let SmtpConfigObj = new SmtpConfig();
    let resonse = await SmtpConfigObj.delete(params)
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Record deleted successfully",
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
            description: error.code,
            message: messageObj.message,
          },
        });
      });
  };
}

export default SmtpConfigController;
