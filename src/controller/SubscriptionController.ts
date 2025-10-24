import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { Subscription } from "../modules/SubscriptionModule";
let messageObj: any;
/**
 *SubscriptionController
 */
class SubscriptionController {
  /**
   * Insert payment
   * @Params token,name,description,price
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static insert = async (req: Request, res: Response) => {
    let params = req.body;
    let SubscriptionObj = new Subscription();
    SubscriptionObj.insert(params);
    messageObj = req.__("Success");
    res.status(httpcodes["Ok"]).json({
      message: {
        code: messageObj.code,
        message: messageObj.message,
        description: messageObj.description,
      },
    });
  };
  /**
   * Get Subscription datas
   * @Params token,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer .
   */
  static get = async (req: Request, res: Response) => {
    let params = req;
    let SubscriptionObj = new Subscription();
    let resonse = await SubscriptionObj.get(params);
    messageObj = req.__("Success");
    res.status(httpcodes["Ok"]).json({
      message: {
        code: messageObj.code,
        message: messageObj.message,
        description: messageObj.description,
      },
      data: resonse,
    });
  };
}
export default SubscriptionController;
