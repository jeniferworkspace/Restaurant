import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { InventoryProduct } from "../modules/InventoryProductModule";
let messageObj: any;
/**
 * InventoryProductController
 */
class InventoryProductController {
  /**
   * get inventroy product details
   * @Params  business_id, outlet_id,id token
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get = async (req: Request, res: Response) => {
    let params = req;
    let missing_field =
      req.params.id == undefined
        ? params.query.business_id == undefined
          ? "business_id"
          : params.query.outlet_id == undefined
          ? "outlet_id"
          : ""
        : "";
    if (missing_field == "") {
      let inventory = new InventoryProduct();
      let resonse = await inventory
        .get(params)
        .then((result) => {
          if (result.status == 0) {
            console.log(`Error in inventroy product get: ${result.err}`);
            res
              .status(httpcodes["Internal Server Error"])
              .json({ error: result.err, message: "Internal Server Error" });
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
          console.log(`Error in inventroy product get: ${error}`);
          res
            .status(httpcodes["Internal Server Error"])
            .json({ error: error.code, message: "Internal Server Error" });
        });
    } else {
      res.status(httpcodes["Unprocessable Entity"]).json({
        message: `Required parameter validation missing '${missing_field}'`,
      });
    }
  };
  /**
   * insert inventroy product details
   * @Params prod_name, uom_id, unit_id, quantity, minimum_qty, business_id, outlet_id, token
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static insert = async (req: Request, res: Response) => {
    let params = req.body;
    let inventory = new InventoryProduct();
    let missing_field =
      params.prod_name == undefined
        ? "prod_name"
        : params.uom_id == undefined || params.uom_id == 0
        ? "uom_id"
        : params.unit_id == undefined || params.unit_id == 0
        ? "unit_id"
        : params.business_id == undefined
        ? "business_id"
        : params.outlet_id == undefined
        ? "outlet_id"
        : "";

    if (missing_field == "") {
      inventory
        .insert(params)
        .then((result: any) => {
          if (!result) {
            console.log(`Error in inventroy product insert: ${result.err}`);
            res
              .status(httpcodes["Internal Server Error"])
              .json({ error: result.err, message: "Internal Server Error" });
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
          console.log(`Error in inventroy product insert: ${error}`);
          res
            .status(httpcodes["Internal Server Error"])
            .json({ error: error.code, message: "Internal Server Error" });
        });
    } else {
      res.status(httpcodes["Unprocessable Entity"]).json({
        message: `Required parameter validation missing '${missing_field}'`,
      });
    }
  };
  /**
   * update inventroy product details
   * @Params prod_name, uom_id, unit_id, quantity, minimum_qty, id, token
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update = async (req: Request, res: Response) => {
    let inventory = new InventoryProduct();
    let params = req.body;
    let id = req.params.id;
    let missing_field =
      params.prod_name == undefined
        ? "prod_name"
        : params.uom_id == undefined || params.uom_id == 0
        ? "uom_id"
        : params.unit_id == undefined || params.unit_id == 0
        ? "unit_id"
        : params.minimum_qty == undefined
        ? "minimum_qty"
        : id == undefined
        ? "id"
        : "";

    if (missing_field == "") {
      let resonse = await inventory
        .update(params, id)
        .then((result) => {
          console.log(result);
          if (result.status == 0) {
            console.log(`Error in inventroy product update: ${result.err}`);
            res
              .status(httpcodes["Internal Server Error"])
              .json({ error: result.err, message: "Internal Server Error" });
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
          console.log(`Error in inventroy product update: ${error}`);
          res
            .status(httpcodes["Internal Server Error"])
            .json({ error: error.code, message: "Internal Server Error" });
        });
    } else {
      res.status(httpcodes["Unprocessable Entity"]).json({
        message: `Required parameter validation missing '${missing_field}'`,
      });
    }
  };
  /**
   * delete inventroy product details
   * @Params  id, token
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static delete = async (req: Request, res: Response) => {
    let params = req.params;
    let inventory = new InventoryProduct();
    if (req.params.id == undefined) {
      res.status(httpcodes["Unprocessable Entity"]).json({
        message: `Required parameter validation missing 'id'`,
      });
    } else {
      let resonse = await inventory
        .delete(params)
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
          console.log(`Error in inventroy product delete: ${error}`);
          res
            .status(httpcodes["Internal Server Error"])
            .json({ error: error.code, message: "Internal Server Error" });
        });
    }
  };
}
export default InventoryProductController;
