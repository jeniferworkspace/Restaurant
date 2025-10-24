import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { Coupon } from "../modules/CouponModule";
let messageObj: any;
/**
 * CouponcController
 */
class CouponController {
  /**
   * Insert coupon
   * @Params token,coupon details
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static insert = async (req: Request, res: Response) => {
    let params = req.body;
    let cus_type = "all";
    let product_type = "all";
    let couponObj = new Coupon();
    try {
      await couponObj
        .insert(params)
        .then(async (result) => {
          let insertId = result.insertId;
          if (params.is_all_customers == 1 && params.is_all_products == 1) {
            await handleCouponMapping(params, insertId, cus_type, product_type);
          } else if (
            params.is_all_customers == 1 &&
            params.is_all_products == 0
          ) {
            product_type = "product";
            await handleCouponMapping(params, insertId, cus_type, product_type);
          } else if (
            params.is_all_customers == 0 &&
            params.is_all_products == 1
          ) {
            cus_type = "customer";
            await handleCouponMapping(params, insertId, cus_type, product_type);
          } else {
            cus_type = "customer";
            product_type = "product";
            await handleCouponMapping(params, insertId, cus_type, product_type);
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
    } catch (error) {
      console.log(error);
      let message = req.__("Error while Inserting");
      res.json({
        message: message,
        data: "",
      });
    }
    async function handleCouponMapping(
      params: any,
      insertId: any,
      cus_type: any,
      product_type: any
    ) {
      try {
        await couponObj
          .mapCouponCustomer(params, insertId, cus_type)
          .then(async (cus_res) => {
            let prods = params.products;
            if (prods.length > 0) {
              await couponObj
                .mapCouponProduct(params, insertId, product_type)
                .then(async (prod_res) => {
                  if (prod_res == 0) {
                    messageObj = req.__("Internal Server Error");
                    res.status(httpcodes["Internal Server Error"]).json({
                      message: {
                        code: messageObj.code,
                        message: messageObj.message,
                        description: "Error while map coupon products",
                      },
                    });
                  } else {
                    messageObj = req.__("Success");
                    res.json({
                      message: {
                        code: messageObj.code,
                        message: messageObj.message,
                        description: messageObj.description,
                      },
                      data: { insertId },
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
            } else {
              messageObj = req.__("Success");
              res.json({
                message: {
                  code: messageObj.code,
                  message: messageObj.message,
                  description: messageObj.description,
                },
                data: { insertId },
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
      } catch (error) {
        messageObj = req.__("Error while Inserting");
        res.json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: `Error while Coupon Mapping`,
        });
      }
    }
  };
  /**
   * List Coupon details
   * @Params token,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static get = async (req: Request, res: Response) => {
    let params = req;
    let couponObj = new Coupon();
    let resonse = await couponObj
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
export default CouponController;
