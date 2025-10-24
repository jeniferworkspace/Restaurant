import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { InventorySale } from "../modules/InventorySaleModule";
import { InventoryProduct } from "../modules/InventoryProductModule";
import { error } from "console";
let messageObj: any;
/**
 * InventroySaleController
 */
class InventroySaleController {
  /**
   * get inventroy sale product details
   * @Params  business_id, outlet_id,id token
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get = async (req: Request, res: Response) => {
    let params = req;
    let missing_field =
      params.query.business_id == undefined
        ? "business_id"
        : params.query.outlet_id == undefined
        ? "outlet_id"
        : "";
    if (missing_field == "") {
      let inventory = new InventorySale();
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
      messageObj = req.__("Unprocessable Entity");
      res.status(httpcodes["Unprocessable Entity"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: `Required parameter validation missing '${missing_field}'`,
        },
      });
    }
  };
  /**
   * insert sales product details
   * @Params id, product_id, unit_value, unit_qty, unit_price, business_id, outlet_id, token
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static insert = async (req: Request, res: Response) => {
    let params = req.body;
    let sales = new InventorySale();
    let product = new InventoryProduct();
    let missing_field =
      params.sales_items.length < 0
        ? "sales_product_items"
        : params.business_id == undefined
        ? "business_id"
        : params.outlet_id == undefined
        ? "outlet_id"
        : "";

    if (missing_field == "") {
      //insert sales hdr data
      sales
        .insertSalesHdr(params)
        .then(async (sale_hdr_res: any) => {
          if (!sale_hdr_res) {
            console.log(`Error in sales product insert: ${sale_hdr_res.err}`);
            messageObj = req.__("Internal Server Error");
            res.status(httpcodes["Internal Server Error"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: sale_hdr_res.err,
              },
            });
          } else {
            //insert sales product items data
            await sales
              .insertSalesItem(params, sale_hdr_res.insertId)
              .then((sales_item_res: any) => {
                console.log(
                  sales_item_res,
                  "]]]]]]]]]]]]]]]]]]]]]]]]]]]]][[[[[[[[[[[[[[[[[[[[[[[[["
                );
                /* if (!sales_item_res) {
                  let args = {
                    id: sale_hdr_res.insertId,
                    sales_items: params.sales_items,
                  };
                  // if error in sales item table rollback handle by delete table data
                  sales
                    .delete(args)
                    .then((delete_res: any) => {
                      console.log(
                        `Error in sales product insert: ${sales_item_res.err}`
                      );
                      res.status(httpcodes["Internal Server Error"]).json({
                        error: sales_item_res.err,
                        message: "Internal Server Error",
                      });
                    })
                    .catch((error) => {
                      console.log(`Error in sales product insert: ${error}`);
                      messageObj = req.__("Internal Server Error");
                      res.status(httpcodes["Internal Server Error"]).json({
                        message: {
                          code: messageObj.code,
                          message: messageObj.message,
                          description: sale_hdr_res.err,
                        },
                      });
                    });
                } else { */

                //update product qty if purchase product insertion complete
                product
                  .updateProductQty(params, "out", "sales")
                  .then((prod_qty_res: any) => {
                    if (!prod_qty_res) {
                      console.log(
                        `Error in sales product insert: ${prod_qty_res.err}`
                      );
                      messageObj = req.__("Internal Server Error");
                      res.status(httpcodes["Internal Server Error"]).json({
                        message: {
                          code: messageObj.code,
                          message: messageObj.message,
                          description: prod_qty_res.err,
                        },
                      });
                    } else {
                      messageObj = req.__("Success");
                      res.status(httpcodes["Ok"]).json({
                        message: {
                          code: messageObj.code,
                          message: messageObj.message,
                          description: messageObj.description,
                        },
                        data: sale_hdr_res,
                      });
                    }
                  })
                  .catch((error) => {
                    console.log(error);
                    console.log(`Error in sales product update: ${error}`);
                    messageObj = req.__("Internal Server Error");
                    res.status(httpcodes["Internal Server Error"]).json({
                      message: {
                        code: messageObj.code,
                        message: messageObj.message,
                        description: error.code,
                      },
                    });
                  });
                // }
              })
              .catch((error) => {
                console.log(`Error in sales product update: ${error}`);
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
        })
        .catch((error) => {
          console.log(`Error in sales product update: ${error}`);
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
      messageObj = req.__("Unprocessable Entity");
      res.status(httpcodes["Unprocessable Entity"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: `Required parameter validation missing '${missing_field}'`,
        },
      });
    }
  };
  /**
   * update inventroy sales product details
   * @Params prod_name, uom_id, unit_id, quantity, minimum_qty, id, token
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update = async (req: Request, res: Response) => {
    let params = req.body;
    let id = req.params.id;
    let args;
    let sales = new InventorySale();
    let product = new InventoryProduct();
    let missing_field =
      params.sales_items.length <= 0
        ? "sales_product_items"
        : id == undefined
        ? "id"
        : "";

    if (missing_field == "") {
      //update purchase hdr data
      /*  sales
        .updatePurchaseHdr(params, id)
        .then((purchase_hdr_res: any) => {
          if (purchase_hdr_res.status == 0) {
            console.log(
              `Error in sale product insert: ${purchase_hdr_res.err}`
            );
            res.status(httpcodes["Internal Server Error"]).json({
              error: purchase_hdr_res.err,
              message: "Internal Server Error",
            });
          } else { */
      args = {
        id: id,
        sales_items: params.sales_items,
      };
      // if error in purhase item table rollbacl=k handle by delete table data
      //insert sales product items data
      sales
        .insertSalesItem(params, id)
        .then((sales_item_res: any) => {
          if (!sales_item_res) {
            let args = {
              id,
              sales_items: params.sales_items,
            };
            // if error in sales item table rollback handle by delete table data
            sales
              .delete(args)
              .then((delete_res: any) => {
                console.log(
                  `Error in sales product insert: ${sales_item_res.err}`
                );
                messageObj = req.__("Internal Server Error");
                res.status(httpcodes["Internal Server Error"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: sales_item_res.err,
                  },
                });
              })
              .catch((error) => {
                console.log(`Error in sales product insert: ${error}`);
                messageObj = req.__("Internal Server Error");
                res.status(httpcodes["Internal Server Error"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: error,
                  },
                });
              });
          } else {
            //update product qty if purchase product insertion complete
            product
              .updateProductQty(params, "out", "sales")
              .then((prod_qty_res: any) => {
                if (prod_qty_res.status == 0) {
                  console.log(
                    `Error in sales product insert: ${prod_qty_res.err}`
                  );
                  messageObj = req.__("Internal Server Error");
                  res.status(httpcodes["Internal Server Error"]).json({
                    message: {
                      code: messageObj.code,
                      message: messageObj.message,
                      description: prod_qty_res.err,
                    },
                  });
                } else {
                  messageObj = req.__("Success");
                  res.status(httpcodes["Ok"]).json({
                    message: {
                      code: messageObj.code,
                      message: messageObj.message,
                      description: messageObj.description,
                    },
                    data: sales_item_res,
                  });
                }
              })
              .catch((error) => {
                console.log(`Error in sales product update: ${error}`);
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
        })
        .catch((error) => {
          console.log(`Error in sales product update: ${error}`);
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: error.code,
            },
          });
        });
      /*    }
        })
        .catch((error) => {
          console.log(`Error in sale product update: ${error}`);
          res
            .status(httpcodes["Internal Server Error"])
            .json({ error: error.code, message: "Internal Server Error" });
        }); */
    } else {
      messageObj = req.__("Unprocessable Entity");
      res.status(httpcodes["Unprocessable Entity"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: `Required parameter validation missing '${missing_field}'`,
        },
      });
    }
  };
  /**
   * insert return product items in sales_return table table
   * @Params prod_name, uom_id, unit_id, quantity, minimum_qty, business_id, outlet_id, token
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static return = async (req: Request, res: Response) => {
    let params = req.body;
    let sales = new InventorySale();
    let product = new InventoryProduct();
    let missing_field =
      params.id == undefined
        ? "sales_hdr_id (id)"
        : params.sales_items.length > 0
        ? "sales_product_items"
        : "";

    if (missing_field == "") {
      sales
        .return(params)
        .then((sales_hdr_res: any) => {
          if (sales_hdr_res.status == 0) {
            console.log(`Error in sales product return: ${sales_hdr_res.err}`);
            messageObj = req.__("Internal Server Error");
            res.status(httpcodes["Internal Server Error"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: sales_hdr_res.err,
              },
            });
          } else {
            //update product qty
            product
              .updateProductQty(params, "in", "sales")
              .then((prod_qty_res: any) => {
                if (prod_qty_res.status == 0) {
                  console.log(
                    `Error in sales product qty update: ${prod_qty_res.err}`
                  );
                  messageObj = req.__("Internal Server Error");
                  res.status(httpcodes["Internal Server Error"]).json({
                    message: {
                      code: messageObj.code,
                      message: messageObj.message,
                      description: prod_qty_res.err,
                    },
                  });
                } else {
                  messageObj = req.__("Success");
                  res.status(httpcodes["Ok"]).json({
                    message: {
                      code: messageObj.code,
                      message: messageObj.message,
                      description: messageObj.description,
                    },
                    data: sales_hdr_res,
                  });
                }
              })
              .catch((error) => {
                console.log(`Error in sales product qty update: ${error}`);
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
        })
        .catch((error) => {
          console.log(`Error in sales product return: ${error}`);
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
      messageObj = req.__("Unprocessable Entity");
      res.status(httpcodes["Unprocessable Entity"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: `Required parameter validation missing '${missing_field}'`,
        },
      });
    }
  };
  /**
   * delete inventroy purchase product
   * @Params  id, token
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static delete = async (req: Request, res: Response) => {
    //it is for delete entire purchase products both master and sub tables
    let params = req.params;
    let inventory = new InventorySale();
    if (req.params.id == undefined) {
      messageObj = req.__("Unprocessable Entity");
      res.status(httpcodes["Unprocessable Entity"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: `Required parameter validation missing 'id'`,
        },
      });
    } else {
      let args = {
        id: req.params.id,
      };
      let resonse = await inventory
        .delete(args)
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
  };
}
export default InventroySaleController;
