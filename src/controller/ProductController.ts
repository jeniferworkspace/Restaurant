import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { Product } from "../modules/ProductModule";
let messageObj: any;
/**
 * ProductController
 */
class ProductController {
  /**
   * Insert product details
   * @Params token,product details
   * @returns Output: Prints the error messages if the required product parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static insert = async (req: Request, res: Response) => {
    let params = req.body;
    let productObj = new Product();
    //insert product
    productObj
      .insert(params)
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Record Inserted Successfully",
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
            description:
              error.code == "ER_DUP_ENTRY" ? "Already Exists" : error.code,
          },
        });
      });
  };
  /**
   * update product details(by single id)
   * @Params token,product details,id
   * @returns Output: Prints the error messages if the required product parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static productUpdate = async (req: Request, res: Response) => {
    let params = req.body;
    let productObj = new Product();
    //update product details
    productObj
      .productUpdate(params)
      .then(async (result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Record Updated Successfully",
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
   * update product price/product number in inline edit option
   * @Params token,product price,id
   * @returns Output: Prints the error messages if the required product parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static updateProdPrice = async (req: Request, res: Response) => {
    let params = req.body;
    let productObj = new Product();
    if (params.type == "price") {
      productObj
        .updateProdPrice(params)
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
              message: messageObj.message,
              description: error.code,
            },
          });
        });
    } else if (params.type == "product_order_no") {
      if (params.product_order_no < 0) {
        res
          .status(httpcodes["Method Not Allowed"])
          .json({ message: "Number must be start with 0 only" });
      } else {
        productObj
          .updateProdOrderNo(params)
          .then(async (result) => {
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
      }
    } else {
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: "Type not defined for update record",
        },
      });
    }
  };
  /*
   * update product price in inline edit option
   * @Params token,product price,id
   * @returns Output: Prints the error messages if the required product parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static updateProdOrderNo = async (req: Request, res: Response) => {
    let params = req.body;
    let productObj = new Product();
    if (params.product_order_no == 0) {
      messageObj = req.__("Method Not Allowed");
      res.status(httpcodes["Method Not Allowed"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: "Number must be start with 0 only",
        },
      });
    } else {
      productObj
        .updateProdOrderNo(params)
        .then(async (result) => {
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
              description: "Type not defined for update record",
            },
          });
        });
    }
  };

  /**
   * List product details
   * @Params token,business_id,outlet_id,id
   * @returns Output: Prints the error messages if the required product parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static get = async (req: Request, res: Response) => {
    let params = {
      business_id: req.query.business_id,
      outlet_id: req.query.outlet_id,
      id: req.params.id,
      cat_id: req.query.cat_id,
      offset: req.query.offset,
      limit: req.query.limit,
      search: req.query.search,
    };
    // let params = req;
    let productObj = new Product();
    let resonse = await productObj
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
          product_count: result.product_length,
        });
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Type not defined for update record",
          },
        });
      });
  };
  static list_all = async (req: Request, res: Response) => {
    let params = {
      business_id: 28, //req.query.business_id,
      outlet_id: 30, //req.query.outlet_id,
    };
    // let params = req;
    let productObj = new Product();
    let resonse = await productObj
      .list_all(params)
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
            description: "Type not defined for update record",
          },
        });
      });
  };
  /**
   * update product details(by multiple ids)
   * @Params token,product details,ids
   * @returns Output: Prints the error messages if the required product parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static update = async (req: Request, res: Response) => {
    let params = req.body;
    var ids = JSON.stringify(params.id);
    ids = ids.replace("[", "(");
    ids = ids.replace("]", ")");
    let productObj = new Product();
    let resonse = await productObj
      .update(ids, params)
      .then((result) => {
        if (result === 0) {
          res.status(httpcodes["Internal Server Error"]).json({
            error: "Internal Server Error",
            message: "Select items to apply changes",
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
            description: "Type not defined for update record",
          },
        });
      });
  };
  /**
   * delete product details
   * @Params token,id
   * @returns Output: Prints the error messages if the required product parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static deleteProd = async (req: Request, res: Response) => {
    let params = req.params;
    let productObj = new Product();
    let resonse = await productObj
      .deleteProd(params)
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
            description: "Type not defined for update record",
          },
        });
      });
  };
  /**
   * delete product details,update quantity
   * @Params token,id
   * @returns Output: Prints the error messages if the required product parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static delete = async (req: Request, res: Response) => {
    let params = req.body;
    let productObj = new Product();
    //update available_qty in product_hdr table
    let resonse = await productObj
      .updateQuantity(params)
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
            description: "Type not defined for update record",
          },
        });
      });
  };
  /**
   * Insert product review details
   * @Params token,product review details
   * @returns Output: Prints the error messages if the required product review parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static product_review = async (req: Request, res: Response) => {
    let params = req.body;
    let productObj = new Product();
    //insert product
    productObj
      .product_review(params)
      .then(async (result) => {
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
            description: "Type not defined for update record",
          },
        });
      });
  };
  static kot_category_item_view = async (req: Request, res: Response) => {
    let params = req.body;
    let productObj = new Product();
    //insert product
    productObj
      .kot_category_item_view(params, res.locals.jwtPayload.outlet_id)
      .then(async (result) => {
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
            description: "Type not defined for update record",
          },
        });
      });
  };
  /**
   * Update product review details
   * @Params token,product review details
   * @returns Output: Prints the error messages if the required product review parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static product_review_update = async (req: Request, res: Response) => {
    let params = req.body;
    let productObj = new Product();
    //update product review
    productObj
      .product_review_update(params)
      .then(async (result) => {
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
            description: "Type not defined for update record",
          },
        });
      });
  };
  // create generic product
  static insert_generic = async (req: Request, res: Response) => {
    let params = req.body;
    let productObj = new Product();
    productObj
      .insert_generic_hdr(params)
      .then(async (prod_result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: prod_result,
        });
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Type not defined for update record",
          },
        });
      });
  };
}
export default ProductController;
