import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { CustomerAddressMap } from "../modules/CustomerAddressMapModule";
let messageObj: any;
import axios from "axios";
import { OnlineOrderPickupDeliver } from "../modules/OnlineOrderPickupDeliverModule";

/**
 * CustomerAddressMapController
 */
class CustomerAddressMapController {
  /**
   * Insert customer address
   * @Params token,customerId,Address
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static insert = async (req: Request, res: Response) => {
    let params = req.body;
    let customer_address = new CustomerAddressMap();
    customer_address
      .insert(params)
      .then(async (result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Customer address saved Successfully",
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
   * Update customer address
   * @Params token,Address details,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static update = async (req: Request, res: Response) => {
    let customer_address = new CustomerAddressMap();
    customer_address
      .update(req.body, req.params.id)
      .then(async (result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Customer address updated Successfully",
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
   * List all mapped address for customer
   * @Params token,customer id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get = async (req: Request, res: Response) => {
    let params = req.query; ///customer_id-key
    let customer_address = new CustomerAddressMap();
    let resonse = await customer_address
      .get(params)
      .then(async (result) => {
        if (result.length > 0) {
          for (let i = 0; i < result.length; i++) {
            if (result[i].postcode) {
              const cleanPostcode = result[i].postcode;
              const postcodeResponse = await axios
                .get(`https://api.postcodes.io/postcodes/${cleanPostcode}`)
                .then(async (res) => {
                  params.customer_latitude = res.data.result.latitude;
                  params.customer_longitude = res.data.result.longitude;
                  params.customer_postcode = res.data.result.postcode; // Formatted postcode
                  const order_deliver_config = new OnlineOrderPickupDeliver();
                  await order_deliver_config
                    .calculateDeliveryCharge(params)
                    .then((config_res) => {
                      config_res.is_delivery_available;
                      result[i]["is_valid_postcode"] =
                        config_res.is_delivery_available;
                    })
                    .catch((error) => {
                      result[i]["is_valid_postcode"] = false;
                    });
                })
                .catch((error) => {
                  result[i]["is_valid_postcode"] = false;
                });
            } else {
              result[i]["is_valid_postcode"] = false;
            }
            if (i == result.length - 1) {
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
          }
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
  /**
   * delete Address detail
   * @Params token,id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static delete = async (req: Request, res: Response) => {
    let params = req.params;
    let customer_address = new CustomerAddressMap();
    let resonse = await customer_address
      .delete(params)
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Customer address deleted Successfully",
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

export default CustomerAddressMapController;
