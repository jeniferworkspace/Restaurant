import { Request, Response } from "express";
import { httpcodes } from "../config/httpcodes";
import { OnlineOrderPickupDeliver } from "../modules/OnlineOrderPickupDeliverModule";
import axios from "axios";
import { error } from "console";
let messageObj: any;

class OnlineOrderPickupDeliverController {
  /**
   * Insert or update delivery charge configuration
   * @Params token, business_id, outlet_id, restaurant_postcode, delivery_charge_config, default_delivery_charge
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static delivery_charge_config = async (req: Request, res: Response) => {
    let params = req.body;

    // Validate required parameters
    if (!params.restaurant_postcode || !params.delivery_charge_config) {
      messageObj = req.__("Missing Parameters");
      return res.status(httpcodes["Bad Request"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description:
            "Restaurant postcode and delivery charge config are required",
        },
      });
    }

    try {
      // Validate restaurant postcode using postcodes.io
      const cleanPostcode = params.restaurant_postcode.replace(/\s+/g, "");
      const postcodeResponse = await axios.get(
        `https://api.postcodes.io/postcodes/${cleanPostcode}`
      );

      if (!postcodeResponse.data || !postcodeResponse.data.result) {
        messageObj = req.__("Bad Request");
        return res.status(httpcodes["Bad Request"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Invalid restaurant postcode",
          },
        });
      }

      // Add coordinates to params
      params.restaurant_latitude = postcodeResponse.data.result.latitude;
      params.restaurant_longitude = postcodeResponse.data.result.longitude;
      params.restaurant_postcode = postcodeResponse.data.result.postcode; // Formatted postcode

      const websiteSetup = new OnlineOrderPickupDeliver();
      websiteSetup
        .saveDeliveryChargeConfig(params)
        .then((result) => {
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: "Delivery charge configuration saved successfully",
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
    } catch (error) {
      console.log(error);
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: "Failed to validate postcode",
        },
      });
    }
  };

  /**
   * Calculate delivery charge based on customer postcode
   * @Params token, business_id, outlet_id, postcode
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message with delivery charge amount
   * @Developer Jenifer.
   */
  static calculate_delivery_charge = async (req: Request, res: Response) => {
    let params = req.body;

    // Validate required parameters
    if (!params.postcode) {
      messageObj = req.__("Missing Parameters");
      return res.status(httpcodes["Bad Request"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: "Customer postcode is required",
        },
      });
    }

    try {
      // Validate customer postcode using postcodes.io
      const cleanPostcode = params.postcode.replace(/\s+/g, "");
      let postcodeResponse: any;
      try {
        let regex = /^[1-9][0-9]{5}$/;
        postcodeResponse =
          params.currencyCode == "inr"
            ? regex.test(cleanPostcode)
            : await axios.get(
                `https://api.postcodes.io/postcodes/${cleanPostcode}`
              );
      } catch (err) {
        messageObj = req.__("Bad Request");
        return res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: "Invalid postcode",
            description: "Invalid postcode",
          },
        });
      }

      if (
        !postcodeResponse.data ||
        !postcodeResponse.data.result ||
        postcodeResponse == false
      ) {
        messageObj = req.__("Bad Request");
        return res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: "Invalid postcode",
            description: "Invalid postcode",
          },
        });
      }
      // Add coordinates to params
      params.customer_latitude = postcodeResponse.data.result.latitude;
      params.customer_longitude = postcodeResponse.data.result.longitude;
      params.customer_postcode = postcodeResponse.data.result.postcode; // Formatted postcode

      const websiteSetup = new OnlineOrderPickupDeliver();
      websiteSetup
        .calculateDeliveryCharge(params)
        .then((result) => {
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: "Delivery charge calculated successfully",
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
    } catch (error) {
      console.log(error);
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: "404",
          message: "Internal Server Error",
          description: "Internal Server Error",
        },
      });
    }
  };
  /**
   * Get delivery charges based on business_id and outlet_id
   * @Params token, business_id, outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * @Developer Jenifer.
   */
  static getDeliveryChargeConfig = async (req: Request, res: Response) => {
    let params = req.query;
    const websiteSetup = new OnlineOrderPickupDeliver();
    websiteSetup
      .getDeliveryChargeConfig(params)
      .then((result) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: "Delivery charge calculated successfully",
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
   * Get address lookup based on customer postcode
   * @Params token, postcode
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message with delivery charge amount
   * @Developer Jenifer.
   */
  static addressLookup = async (req: Request, res: Response) => {
    let params: any = req.query;
    // Validate required parameters
    if (!params.postcode) {
      messageObj = req.__("Missing Parameters");
      return res.status(httpcodes["Bad Request"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: "Customer postcode is required",
        },
      });
    }

    try {
      const cleanPostcode = params.postcode.replace(/\s+/g, "");
      let postcodeResponse: any;
      const apiKey = process.env.ADDRESS_LOOKUP_API_KEY;
      try {
        const websiteSetup = new OnlineOrderPickupDeliver();
        websiteSetup
          .getAddressLookup(cleanPostcode)
          .then(async (result) => {
            if (result.length > 0) {
              return res.json(result);
            } else {
              postcodeResponse = await axios
                .get(
                  `https://api.getAddress.io/autocomplete/${cleanPostcode}?api-key=${apiKey}&template={line_1},{line_2},{line_3},{town_or_city},{country},{postcode}`
                )
                .then((response: any) => {
                  let data = response.data.suggestions;
                  websiteSetup.insertAddressLookup(data);
                  return res.json(data);
                })
                .catch((error) => {
                  if (error.response && error.response.status === 429) {
                    return res.status(httpcodes["Ok"]).json({
                      message: {
                        message: "Rate limit exceeded",
                        description: "Rate limit exceeded",
                      },
                    });
                  } else {
                    throw error;
                  }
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
      } catch (err) {
        console.log(err);
        messageObj = req.__("Bad Request");
        return res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: "Internal server error",
            description: "Internal Server Error",
          },
        });
      }
    } catch (error) {
      console.log(error);
      messageObj = req.__("Internal Server Error");
      res.status(httpcodes["Internal Server Error"]).json({
        message: {
          code: "404",
          message: "Internal Server Error",
          description: "Internal Server Error",
        },
      });
    }
  };
}
export default OnlineOrderPickupDeliverController;
