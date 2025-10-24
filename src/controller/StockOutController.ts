import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { StockOut } from "../modules/StockOutModule";
let messageObj: any;
/**
 * StockOutController
 */
class StockOutController {
  /**
   * Insert sale stock details
   * @Params token,stock details
   * @returns Output: Prints the error messages if the required stock parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static insert = async (req: Request, res: Response) => {
    let params = req.body;
    let inventory = new StockOut();
    //insert product item details
    inventory
      .insert_sale(params)
      .then(async (result) => {
        var prod_item = [];
        prod_item = params.prod_item;
        //insert product items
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
        return 0;
      });
  };

  /**
   * List inventroy details
   * @Params token,business_id,outlet_id,id
   * @returns Output: Prints the error messages if the required inventory parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get = async (req: Request, res: Response) => {
    let params = req;
    let inventory = new StockOut();
    let resonse = await inventory
      .get(params)
      .catch((error) => {
        console.log(error);
        return 0;
      })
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
      });
  };
  static update = async (req: Request, res: Response) => {
    let params = req;
    let inventory = new StockOut();
    let resonse = await inventory
      .update(params)
      .catch((error) => {
        console.log(error);
        return 0;
      })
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
      });
  };
  static delete = async (req: Request, res: Response) => {
    let params = req;
    let inventory = new StockOut();
    let resonse = await inventory
      .delete(params)
      .catch((error) => {
        console.log(error);
        return 0;
      })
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
      });
  };
}
export default StockOutController;
