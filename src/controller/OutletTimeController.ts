import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { OutletTime } from "../modules/OutletTimeModule";
import { error } from "console";
let messageObj: any;
/**
 *OutletTimeController
 */
class OutletTimeController {
  /**
   * Insert Outlet Time details
   * @Params token,business_id,outlet_id,day_name,is_leave,open_time,close_time
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static insertOutletTime = async (req: Request, res: Response) => {
    let params = req.body;
    let OutletTimeObj = new OutletTime();
    OutletTimeObj.insert(params)
      .then((result) => {
        if (result === 0) {
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              description: "Empty array value",
              message: messageObj.message,
            },
          });
        } else {
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              description: "Record inserted successfully",
              message: messageObj.message,
            },
          });
        }
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: error.code,
            description: messageObj.description,
            message: messageObj.message,
          },
        });
      });
  };
  /**
   * Get Outlet Time details
   * @Params token,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static get = async (req: Request, res: Response) => {
    let params = req.query;
    let OutletTimeObj = new OutletTime();
    await OutletTimeObj.get(params)
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            description: messageObj.code,
            message: messageObj.message,
          },
          data: result,
        });
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: error.code,
            description: messageObj.description,
            message: messageObj.message,
          },
        });
      });
  };
}
export default OutletTimeController;
