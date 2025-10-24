import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { CartProduct } from "../modules/CartProductModule";
let messageObj: any;
/**
 * cart Product
 */
class cartProductController {
  /**
   * Insert cart details
   * @Params token,params,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static insert = async (req: Request, res: Response) => {
    let params = req.body;
    const cart_product = new CartProduct();
    cart_product
      .insert(params)
      .then((result: any) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Card details inserted Successfully",
          },
          data: result,
        });
      })
      .catch(async (error) => {
        messageObj = req.__("Internal Server Error");
        await cart_product
          .get(params)
          .then((result) => {
            res.status(httpcodes["Internal Server Error"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: error.code,
                data: result,
              },
            });
          })
          .catch((error) => {
            console.log(error);
          });
      });
  };
  /**
   * Update cart details
   * @Params token,params,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update = async (req: any, res: any) => {
    let params = req.body;
    const cart_product = new CartProduct();
    cart_product
      .update(params)
      .then((result: any) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Card details updated Successfully",
          },
          data: result,
        });
      })
      .catch(async (error) => {
        messageObj = req.__("Internal Server Error");
        await cart_product
          .get(params)
          .then((result) => {
            res.status(httpcodes["Internal Server Error"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: error.code,
                data: result,
              },
            });
          })
          .catch((error) => {
            console.log(error);
          });
      });
  };
  /**
   * get cart details
   * @Params token,customer_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get = async (req: Request, res: Response) => {
    let params = req.query;
    const cart_product = new CartProduct();
    let resonse = await cart_product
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
   * Delete cart details
   * @Params token,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static delete = async (req: any, res: any) => {
    let params = req.params;
    const cart_product = new CartProduct();
    cart_product
      .delete(params)
      .then((result: any) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Card details deleted Successfully",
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
   * clear cart details
   * @Params token,customer_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static clear_cart = async (req: any, res: any) => {
    let params = req.body;
    const cart_product = new CartProduct();
    cart_product
      .clear_cart(params)
      .then((result: any) => {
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

export default cartProductController;
