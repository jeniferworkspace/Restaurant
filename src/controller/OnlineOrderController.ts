import { Request, Response } from "express";
import * as jwt from "jsonwebtoken";
import config from "../config/config";
import { Common } from "../modules/CommonModel";
import { CommonSendMail } from "../modules/CommonSendMailModel";
import { OnlineOrder } from "../modules/OnlineOrderModule";
import { CustomerAddressMap } from "../modules/CustomerAddressMapModule";
import { httpcodes } from "../config/httpcodes";
import path from "path";
import * as crypto from "crypto";
const tokenList: any = {};
const moment = require("moment");
let messageObj: any;
/**
 * AuthController
 */
class OnlineOrderController {
  /**
   * get outlet details by host url in online website
   * @Params url, domain_url
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get_outlet = async (req: Request, res: Response) => {
    let onlineOrder = new OnlineOrder();
    var url: any = req.query.url;
    var domain_url: any = req.query.domain_url;
    if (url == undefined && domain_url == undefined) {
      messageObj = req.__("Not Found");
      res.status(httpcodes["Not Found"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: messageObj.description,
        },
      });
    } else {
      await onlineOrder
        .get_outlet(req.query)
        .then(async (result) => {
          if (result === 0) {
            messageObj = req.__("Internal Server Error");
            res.status(httpcodes["Internal Server Error"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: "Something worng in code",
              },
            });
          } else {
            if (result.length > 0) {
              let args = {
                business_id: result[0].business_id,
                outlet_id: result[0].outlet_id,
              };
              await onlineOrder
                .get_outlet_time(args)
                .then((outlet_timming) => {
                  result[0]["outlet_timing"] = outlet_timming;
                  const payload = {
                    id: result[0].id,
                    outlet_id: result[0].outlet_id,
                    business_id: result[0].business_id,
                    currency: result[0].currency,
                    currency_code: result[0].currency_code,
                    website_url: result[0].website_url,
                    outlet_name: result[0].outlet_name,
                    website_logo: result[0].website_logo,
                    email: result[0].email,
                  };
                  const token = jwt.sign(payload, config.jwtSecret, {
                    expiresIn: config.jwtExpiry,
                  });

                  const refreshToken = jwt.sign(payload, config.jwtSecret, {
                    expiresIn: config.jwtRefreshExpiry,
                  });
                  const response = {
                    token: token,
                    refreshToken: refreshToken,
                  };
                  tokenList[refreshToken] = response;
                  messageObj = req.__("Success");
                  res.status(httpcodes["Ok"]).json({
                    message: {
                      code: messageObj.code,
                      message: messageObj.message,
                      description: messageObj.description,
                    },
                    data: result[0],
                    token: token,
                    refreshToken: refreshToken,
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
            } else {
              messageObj = req.__("Not Found");
              res.status(httpcodes["Not Found"]).json({
                message: {
                  code: messageObj.code,
                  message: messageObj.message,
                  description: "data not found",
                },
                data: result,
              });
            }
          }
        })
        .catch((error) => {
          console.log(error);
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
          });
        });
    }
  };
  /**
   * Add cutomer details
   * @Params token, email,first_name,last_name,mobile,password,country,state,city,zipcode,address1,address2,outlet_id,business_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static register_customer = async (req: Request, res: Response) => {
    let onlineOrder = new OnlineOrder();
    //Get ID from JWT
    if ((req.body.email, req.body.password, req.body.mobile)) {
      let randomInt = -1;
      while (randomInt < 1000 || randomInt > 9999) {
        const randomBytes = crypto.randomBytes(2);
        randomInt = randomBytes.readUInt16BE(0);
      }
      const otp = randomInt;
      const email = req.body.email;
      let commonObj = new Common();
      let commonSendMail = new CommonSendMail();
      const user_payload = {
        email,
        otp,
      };
      let params = {
        email: req.body.email,
        first_name: req.body.first_name,
        last_name: req.body.last_name,
        mobile: req.body.mobile,
        password: req.body.password,
        country: req.body.country,
        state: req.body.state,
        area: req.body.city,
        zipcode: req.body.zipcode,
        address1: req.body.address1,
        address2: req.body.address2,
        outlet_id: req.body.outlet_id,
        business_id: req.body.business_id,
        is_online_customer: "1",
        is_active: "0",
      };
      onlineOrder
        .register_customer(params)
        .then((result) => {
          const token = jwt.sign(user_payload, config.jwtSecret, {
            expiresIn: config.jwtExpiry,
          });

          const refreshToken = jwt.sign(user_payload, config.jwtSecret, {
            expiresIn: config.jwtRefreshExpiry,
          });
          const response = {
            token: token,
            refreshToken: refreshToken,
          };
          tokenList[refreshToken] = response;
          try {
            const email_template_path = path.join(
              __dirname,
              "..",
              "emailTemplate",
              "verifyOTP.hbs"
            );
            var email_template_params = {
              otp: otp,
              name: `${req.body.first_name} ${req.body.last_name}`,
              base_url: config.base_url,
              website_url_link:
                req.body.website_url_link == "" ||
                req.body.website_url_link == undefined
                  ? config.base_url
                  : req.body.website_url_link.endsWith("/")
                  ? req.body.website_url_link.slice(0, -1)
                  : req.body.website_url_link,
              restaurant_website_url:
                req.body.restaurant_website_url == "" ||
                req.body.restaurant_website_url == undefined
                  ? config.base_url
                  : req.body.restaurant_website_url.endsWith("/")
                  ? req.body.restaurant_website_url.slice(0, -1)
                  : req.body.restaurant_website_url,
              outlet_name: req.body.outlet_name,
              website_logo: req.body.website_logo,
            };
            const mailContent = commonObj.compileTemplate(
              email_template_path,
              email_template_params
            );
            // send mail
            var param = {
              email: email,
              mail_subject: "Restaurant Signup OTP Verification",
              mailContent: mailContent,
              business_id: req.body.business_id,
              outlet_id: req.body.outlet_id,
            };
            commonSendMail.mailsend(param);
            res.status(httpcodes["Ok"]).json({
              message: `OTP sent successfully to ${email}`,
              email: email,
              token: token,
              id: result.insertId,
            });
          } catch (error) {
            console.log(error);
            messageObj = req.__("Internal Server Error");
            res.status(httpcodes["Internal Server Error"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: error,
              },
            });
          }
        })
        .catch((error: any) => {
          console.log(error);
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
      messageObj = req.__("No Content");
      res.status(httpcodes["No Content"]).json({
        message: {
          code: messageObj.code,
          message: "please provide all fields",
          description: messageObj.description,
        },
        data: null,
      });
    }
  };
  /**
   * Generate OTP and send to cutomer mail
   * @Params token, email, first_name, last_name
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static sendOTP = async (req: Request, res: Response) => {
    let onlineOrder = new OnlineOrder();
    var email = req.body.email;
    var name = `${req.body.first_name} ${req.body.last_name}`;
    var id = 0;
    var otp: any;
    if (req.body.email) {
      let randomInt = -1;
      while (randomInt < 1000 || randomInt > 9999) {
        const randomBytes = crypto.randomBytes(2);
        randomInt = randomBytes.readUInt16BE(0);
      }
      let is_customer_exits = 0;
      if (req.body.type == "change_password") {
        await onlineOrder
          .get_online_customer(req.body)
          .then((result) => {
            email = result.length > 0 ? result[0].email : req.body.email;
            name =
              result.length > 0
                ? `${result[0].first_name} ${result[0].last_name}`
                : name;
            id = result.length > 0 ? result[0].id : 0;
            is_customer_exits = result.length > 0 ? result.length : 0;
          })
          .catch((error: any) => {
            console.log(error);
            messageObj = req.__("Internal Server Error");
            res.status(httpcodes["Internal Server Error"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: messageObj.description,
              },
            });
          });
      }
      if (is_customer_exits > 0 || req.body.type != "change_password") {
        otp = randomInt;
        const user_payload = {
          email,
          otp,
        };
        const token = jwt.sign(user_payload, config.jwtSecret, {
          expiresIn: "1m",
        });

        const refreshToken = jwt.sign(user_payload, config.jwtSecret, {
          expiresIn: "1h",
        });
        const response = {
          token: token,
          refreshToken: refreshToken,
        };
        tokenList[refreshToken] = response;
        try {
          let commonObj = new Common();
          let commonSendMail = new CommonSendMail();
          const email_template_path = path.join(
            __dirname,
            "..",
            "emailTemplate",
            req.body.type == "change_password" ? "sendOTP.hbs" : "verifyOTP.hbs"
          );
          let email_template_params = {
            otp: otp,
            name: name,
            base_url: config.base_url,
            website_url_link:
              req.body.website_url_link == "" ||
              req.body.website_url_link == undefined
                ? config.base_url
                : req.body.website_url_link.endsWith("/")
                ? req.body.website_url_link.slice(0, -1)
                : req.body.website_url_link,
            restaurant_website_url:
              req.body.restaurant_website_url == "" ||
              req.body.restaurant_website_url == undefined
                ? config.base_url
                : req.body.restaurant_website_url.endsWith("/")
                ? req.body.restaurant_website_url.slice(0, -1)
                : req.body.restaurant_website_url,
            outlet_name: req.body.outlet_name,
            website_logo: req.body.website_logo,
          };
          const mailContent = commonObj.compileTemplate(
            email_template_path,
            email_template_params
          );
          var param = {
            email: email,
            mail_subject:
              req.body.type == "change_password"
                ? "Reset Password OTP Verification"
                : "Restaurant Signup OTP Verification",
            mailContent: mailContent,
            business_id: req.body.business_id,
            outlet_id: req.body.outlet_id,
          };
          commonSendMail.mailsend(param);
          res.status(httpcodes["Ok"]).json({
            message: `OTP sent successfully to ${email}`,
            email: email,
            id: id,
            token: token,
          });
        } catch (error) {
          res
            .status(httpcodes["Internal Server Error"])
            .json({ message: "Internal Server Error" });
        }
      } else {
        res.status(httpcodes["Ok"]).json({
          message: req.__("Invalid Parameter"),
        });
      }
    } else {
      res.status(httpcodes["No Content"]).json({
        message: "please provide all fields",
        data: null,
      });
    }
  };
  /**
   * Verify OTP to autherize the register customer
   * @Params token,otp,email,last_name,address1,address2,customer_id,country,state,city,zipcode
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static verifyOTP = async (req: Request, res: Response) => {
    let onlineOrder = new OnlineOrder();
    let customer_address_map = new CustomerAddressMap();
    const token = req.body.token || req.headers["token"];
    if (token) {
      jwt.verify(token, config.jwtSecret, function (err: any, result: any) {
        if (result.otp == req.body.otp) {
          if (req.body.type == "change_password") {
            messageObj = req.__("Success");
            res.status(httpcodes["Ok"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: messageObj.description,
              },
              data: "Password updated successfully!",
            });
          } else {
            let params = {
              is_active: "1",
              email: req.body.email,
            };
            onlineOrder
              .update_customer(params)
              .then((result) => {
                let cus_address_data = {
                  address: req.body.address1 + "" + req.body.address2,
                  is_primary: "1",
                  customer_id: req.body.id,
                  country: req.body.country,
                  state: req.body.state,
                  city: req.body.city,
                  postcode: req.body.zipcode,
                };
                customer_address_map
                  .insert(cus_address_data)
                  .then((cus_address_res) => {
                    const currentDate = moment().format(
                      "dddd, MMMM D YYYY [at] h:mmA"
                    );
                    let commonObj = new Common();
                    let commonSendMail = new CommonSendMail();
                    const email_template_path = path.join(
                      __dirname,
                      "..",
                      "emailTemplate",
                      "customerRegister.hbs"
                    );
                    let email_template_params = req.body;
                    email_template_params = {
                      ...email_template_params,
                      base_url: config.base_url,
                      currentDate,
                      website_url_link:
                        req.body.website_url_link == "" ||
                        req.body.website_url_link == undefined
                          ? config.base_url
                          : req.body.website_url_link.endsWith("/")
                          ? req.body.website_url_link.slice(0, -1)
                          : req.body.website_url_link,
                      restaurant_website_url:
                        req.body.restaurant_website_url == "" ||
                        req.body.restaurant_website_url == undefined
                          ? config.base_url
                          : req.body.restaurant_website_url.endsWith("/")
                          ? req.body.restaurant_website_url.slice(0, -1)
                          : req.body.restaurant_website_url,
                      outlet_name: req.body.outlet_name,
                      website_logo: req.body.website_logo,
                    };
                    const mailContent = commonObj.compileTemplate(
                      email_template_path,
                      email_template_params
                    );

                    var param = {
                      email: req.body.email,
                      first_name: req.body.first_name,
                      last_name: req.body.last_name,
                      mail_subject: "Restaurant Customer Registration",
                      mailContent: mailContent,
                      business_id: req.body.business_id,
                      outlet_id: req.body.outlet_id,
                    };
                    commonSendMail.mailsend(param);
                    //Send the jwt in the response
                    messageObj = req.__("Success");
                    res.status(httpcodes["Ok"]).json({
                      message: {
                        code: messageObj.code,
                        message: messageObj.message,
                        description: messageObj.description,
                      },
                      data: "Customer Created Successfully.Login to continue",
                    });
                  })
                  .catch((error: any) => {
                    console.log(error);
                    messageObj = req.__("Internal Server Error");
                    res.status(httpcodes["Internal Server Error"]).json({
                      message: {
                        code: messageObj.code,
                        message: messageObj.message,
                        description: "Error in customer address map",
                      },
                    });
                  });
              })
              .catch((error) => {
                console.log(error);
                messageObj = req.__("Error while Inserting");
                var data = {
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: messageObj.description,
                  },
                  data: "",
                };
                res.json(data);
              });
          }
        } else {
          messageObj = req.__("Invalid Parameter");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
          });
        }
      });
    } else {
      messageObj = req.__("Not Found");
      res.status(httpcodes["Not Found"]).json({
        code: messageObj.code,
        message: "OTP Expired",
        description: messageObj.description,
      });
    }
  };
  /**
   * Login customer
   * @Params token,email,password,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static login_customer = async (req: Request, res: Response) => {
    let params = req.body;
    if (
      params.email &&
      params.password &&
      params.outlet_id &&
      params.business_id
    ) {
      params = req.body;
    } else {
      params = {
        ...req.body,
        email: res.locals.jwtPayload.email,
        password: res.locals.jwtPayload.password,
        outlet_id: res.locals.jwtPayload.outlet_id,
        business_id: res.locals.jwtPayload.business_id,
      };
    }
    let onlineOrder = new OnlineOrder();
    onlineOrder
      .login_customer(params)
      .then((result) => {
        if (result.length > 0) {
          const payload = {
            email: result[0].email,
            mobile: result[0].mobile,
            password: result[0].password,
            outlet_id: result[0].outlet_id,
            business_id: result[0].business_id,
            first_name: result[0].first_name,
            last_name: result[0].last_name,
            currency: result[0].currency,
            currency_code: result[0].currency_code,
            website_url: result[0].website_url,
            outlet_name: result[0].outlet_name,
          };
          const token = jwt.sign(payload, config.jwtSecret, {
            expiresIn: config.jwtExpiry,
          });

          const refreshToken = jwt.sign(payload, config.jwtSecret, {
            expiresIn: config.jwtRefreshExpiry,
          });
          const response = {
            token: token,
            refreshToken: refreshToken,
          };
          tokenList[refreshToken] = response;
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
            data: result[0],
            token: token,
            refreshToken: refreshToken,
          });
        } else {
          messageObj = req.__("Check Credentials");
          res.status(httpcodes["Unauthorized"]).json({
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          });
        }
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          code: messageObj.code,
          message: messageObj.message,
          description: "Error in customer login",
        });
      });
  };
  /**
   * Login customer
   * @Params token,email,password,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static online_orders_count = async (req: Request, res: Response) => {
    let onlineOrder = new OnlineOrder();
    onlineOrder
      .online_orders_count(req.query)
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
          code: messageObj.code,
          message: messageObj.message,
          description: "Error in customer login",
        });
      });
  };
}
export default OnlineOrderController;
