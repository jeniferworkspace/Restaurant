import { Request, Response, response } from "express";
import * as jwt from "jsonwebtoken";
import { Code, getRepository } from "typeorm";
import { m_user } from "../entities/User";
import config from "../config/config";
import { Common } from "../modules/CommonModel";
import { CommonSendMail } from "../modules/CommonSendMailModel";
import { Auth } from "../modules/AuthModule";
import { httpcodes } from "../config/httpcodes";
import path from "path";
var CryptoJS = require("crypto-js");
const tokenList: any = {};
let messageObj: any;

/**
 * AuthController
 */
class AuthController {
  /**
   * user login
   * @Parems email,password
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand
   */
  static login = async (req: Request, res: Response) => {
    let auth = new Auth();
    var enterPwd = CryptoJS.AES.decrypt(`${req.body.password}`, "EWEPOS@2021");
    var originalText = enterPwd.toString(CryptoJS.enc.Utf8).trim();
    console.log("enter pwd", originalText);
    let { username, password, type, udid } = req.body;
    req.body.passcode = originalText;
    await auth
      .login(req.body)
      .then(async (login_res: any) => {
        if (login_res.length > 0) {
          console.log(
            login_res[0].allow_pos,
            "login_res[0].allow_poslogin_res[0].allow_pos"
          );
          // Decrypt
          var setting: any;
          var menus: any;
          var updated_menu_json: any;
          var logout: any;

          var pin = login_res[0].pin;

          const hash = login_res[0].password;
          var savedPwd = CryptoJS.AES.decrypt(hash, "EWEPOS@2021");
          var fromDBText = savedPwd.toString(CryptoJS.enc.Utf8);

          var savedpin = CryptoJS.AES.decrypt(pin, "EWEPOS@2021");
          var fromDBPin = savedpin.toString(CryptoJS.enc.Utf8);

          console.log("fromDBText,hash", fromDBText);
          console.log("fromDBPin,pin", fromDBPin);

          if (originalText == fromDBText || originalText == fromDBPin) {
            try {
              if (type != "super_admin") {
                let args = {
                  role_id: login_res[0].role_id,
                };
                menus = await auth.role_menu(args);
                updated_menu_json =
                  menus.length > 0
                    ? menus.map((item: any) => {
                        return {
                          ...item,
                          path:
                            login_res[0].role_name == "Admin"
                              ? item.name == "Dashboard"
                                ? ["/dashboard"]
                                : item.name == "Products"
                                ? ["/items", "/add-item", "/view-item"]
                                : item.name == "Categories"
                                ? ["/category"]
                                : item.name == "Menu items"
                                ? ["/items", "/add-item", "/view-item"]
                                : item.name == "Orders"
                                ? ["/orders"]
                                : item.name == "Customers"
                                ? ["/customers"]
                                : item.name == "Reports"
                                ? [
                                    "/reports",
                                    "/customers-summary",
                                    "/invoice-summary",
                                    "/inventory-stock",
                                    "/inventory-selling",
                                    "/sales-summary",
                                  ]
                                : item.name == "Settings"
                                ? [
                                    "/outlet-settings",
                                    "/general",
                                    "/outlet-details",
                                    "/config",
                                    "/outlet-timings",
                                    "/users",
                                    "/emplyoee",
                                    "/pos-session",
                                    "/loyalty-settings",
                                    "/subscription",
                                    "/setupconfig",
                                    "/settings",
                                  ]
                                : item.name == "Coupon"
                                ? ["/coupon", "/addcoupons"]
                                : item.name == "Loyalty"
                                ? ["/loyalty"]
                                : item.name == "POS Installation"
                                ? ["/pos-installation"]
                                : item.name == "Global Products"
                                ? ["/global-item"]
                                : item.name == "Global"
                                ? ["/global-category"]
                                : item.name == "Global Category"
                                ? ["/global-category"]
                                : item.name == "Menu Combos"
                                ? ["/combo-deal"]
                                : item.name == "Table Configuration"
                                ? ["/table-view"]
                                : item.name == "Menu Schedule"
                                ? ["/menu-schedule", "/add-Schedule"]
                                : item.name == "Grouping Categories"
                                ? ["/group-cate"]
                                : item.name == "Instructions"
                                ? ["/setupconfig"]
                                : null
                              : item.path
                              ? item.path.split(",")
                              : null,
                        };
                      })
                    : [];
                let settings_args = {
                  business_id: login_res[0].business_id,
                  outlet_id: login_res[0].outlet_id,
                };
                setting = await auth.settings(settings_args);
                setting[0]["restaurant_website_url"] = setting[0].website_url;
                login_res[0]["enable_currency"] =
                  login_res[0].country_name == "India" ? 0 : 1;
                let logout_session_args = {
                  user_id: login_res[0].id,
                  status: "completed",
                };
                logout = await auth.logout_session_status(logout_session_args);
              }

              if (originalText == fromDBText || originalText == fromDBPin) {
                if (type == "epos") {
                  let user_att_logs = await auth.att_log(login_res[0].id);
                  login_res[0].user_log_in =
                    user_att_logs.length <= 0 ? "0" : login_res[0].user_log_in;
                  login_res[0].user_log_out =
                    user_att_logs.length <= 0 ? "0" : login_res[0].user_log_out;
                  login_res[0].user_break =
                    user_att_logs.length <= 0 ? "0" : login_res[0].user_break;
                  if (
                    login_res[0].allow_pos != "1" ||
                    login_res[0].business_active != "1" ||
                    login_res[0].outlet_active != "1"
                  ) {
                    messageObj = req.__("Check Credentials");
                    res.status(httpcodes["Unauthorized"]).json({
                      message: {
                        code:
                          login_res[0].allow_pos != "1"
                            ? "1006"
                            : messageObj.code,
                        message: messageObj.message,
                        description:
                          login_res[0].allow_pos != "1"
                            ? "Access Denied. Please contact the administrator"
                            : login_res[0].business_active != "1" ||
                              login_res[0].outlet_active != "1"
                            ? "Your outlet business login is inactive for some reasons. Please contact the POS support team"
                            : messageObj.description,
                      },
                    });
                  } else {
                    let terminal_sql = {
                      udid: udid,
                      outlet_id: login_res[0].outlet_id,
                    };
                    await auth
                      .check_terminal_exist(terminal_sql)
                      .then(async (result) => {
                        if (result.length > 0) {
                          login_res[0]["terminal_name"] =
                            result[0].terminal_name;
                          login_res[0]["terminal_id"] = result[0].id;
                          setting[0]["printer_data"] = result[0].printer_data;
                          result[0]["printer_data"] = login_res[0].printer_data;
                          login_res[0]["max_order_no"] =
                            setting[0].reset_order_no == "0"
                              ? setting[0].max_order_no
                              : setting[0].order_id == null
                              ? 0
                              : setting[0].max_order_no;
                          /* login_res[0]["max_order_no"] =
                            setting[0].reset_order_no == "0"
                              ? result[0].max_order_no
                              : result[0].order_id == null
                              ? 0
                              : result[0].max_order_no; */
                          let session_args = {
                            udid: result[0].id,
                            user_id: login_res[0].id,
                            business_id: login_res[0].outlet_id,
                            outlet_id: login_res[0].outlet_id,
                            is_session_closed: "1",
                          };
                          await auth
                            .get_session_data(session_args)
                            .then(async (session_result) => {
                              let log_session_id;
                              if (session_result > 0) {
                                login_res[0]["log_session_id"] =
                                  session_result[0].id;
                                log_session_id = session_result[0].id;
                              } else {
                                let login_data_args = {
                                  terminal_name: result[0].terminal_name,
                                  udid: result[0].id,
                                  user_id: login_res[0].id,
                                  business_id: login_res[0].business_id,
                                  outlet_id: login_res[0].outlet_id,
                                };
                                await auth
                                  .insert_login_session(login_data_args)
                                  .then((itemResult) => {
                                    login_res[0]["log_session_id"] =
                                      itemResult.insertId;
                                    log_session_id = itemResult.insertId;
                                  })
                                  .catch((error: any) => {
                                    console.log(error);
                                    messageObj = req.__(
                                      "Internal Server Error"
                                    );
                                    res
                                      .status(
                                        httpcodes["Internal Server Error"]
                                      )
                                      .json({
                                        error: error.code,
                                        message: {
                                          code: messageObj.code,
                                          message: messageObj.message,
                                          description: messageObj.description,
                                        },
                                      });
                                  });
                              }
                              const token = jwt.sign(
                                {
                                  userId: login_res[0].id,
                                  email: login_res[0].email,
                                  log_session_id: log_session_id,
                                  terminal_id: result[0].id,
                                  is_business_admin: "0",
                                  outlet_id: login_res[0].outlet_id,
                                  business_id: login_res[0].business_id,
                                  website_logo: login_res[0].website_logo,
                                  outlet_name: login_res[0].outlet_name,
                                  password: password,
                                },
                                config.jwtSecret,
                                { expiresIn: config.jwtExpiry }
                              );
                              const refreshToken = jwt.sign(
                                {
                                  userId: login_res[0].id,
                                  email: login_res[0].email,
                                  log_session_id: log_session_id,
                                  terminal_id: result[0].id,
                                  is_business_admin: "0",
                                  outlet_id: login_res[0].outlet_id,
                                  business_id: login_res[0].business_id,
                                  website_logo: login_res[0].website_logo,
                                  outlet_name: login_res[0].outlet_name,
                                  password: password,
                                },
                                config.jwtSecret,
                                { expiresIn: config.jwtRefreshExpiry }
                              );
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
                                  description: "Login Successfully",
                                },
                                data: login_res[0],
                                menus: updated_menu_json,
                                setting: setting,
                                terminal: 1,
                                token: token,
                                refreshToken: refreshToken,
                              });
                            });
                        } else {
                          let terminal_args = {
                            terminal_name: "EPOS Terminal",
                            udid: udid,
                            business_id: login_res[0].business_id,
                            outlet_id: login_res[0].outlet_id,
                          };
                          await auth
                            .get_terminal_data(terminal_args)
                            .then(async (terminal_result) => {
                              if (
                                terminal_result.length >= config.allow_terminal
                              ) {
                                messageObj = req.__("Too Many Requests");
                                res.status(httpcodes["Ok"]).json({
                                  message: {
                                    code: messageObj.code,
                                    message: "Users allotted for this outlet",
                                    description: messageObj.description,
                                  },
                                  data: {},
                                });
                              } else {
                                await auth
                                  .insert_terminal(terminal_args)
                                  .then(async (insertResult) => {
                                    login_res[0]["terminal_id"] =
                                      insertResult.insertId;
                                    let login_data_args = {
                                      terminal_name: "EPOS Terminal",
                                      udid: insertResult.insertId,
                                      user_id: login_res[0].id,
                                      business_id: login_res[0].business_id,
                                      outlet_id: login_res[0].outlet_id,
                                    };
                                    login_res[0]["max_order_no"] =
                                      setting[0].reset_order_no == "0"
                                        ? 0
                                        : setting[0].max_order_no;
                                    // login_res[0]["max_order_no"] = 0;
                                    await auth
                                      .insert_login_session(login_data_args)
                                      .then((itemResult) => {
                                        login_res[0]["log_session_id"] =
                                          itemResult.insertId;
                                        const token = jwt.sign(
                                          {
                                            userId: login_res[0].id,
                                            email: login_res[0].email,
                                            log_session_id: itemResult.insertId,
                                            terminal_id: insertResult.insertId,
                                            is_business_admin: "0",
                                            outlet_id: login_res[0].outlet_id,
                                            business_id:
                                              login_res[0].business_id,
                                            website_logo:
                                              login_res[0].website_logo,
                                            outlet_name:
                                              login_res[0].outlet_name,
                                            password: password,
                                          },
                                          config.jwtSecret,
                                          { expiresIn: config.jwtExpiry }
                                        );

                                        const refreshToken = jwt.sign(
                                          {
                                            userId: login_res[0].id,
                                            email: login_res[0].email,
                                            log_session_id: itemResult.insertId,
                                            terminal_id: insertResult.insertId,
                                            is_business_admin: "0",
                                            outlet_id: login_res[0].outlet_id,
                                            business_id:
                                              login_res[0].business_id,
                                            website_logo:
                                              login_res[0].website_logo,
                                            outlet_name:
                                              login_res[0].outlet_name,
                                            password: password,
                                          },
                                          config.jwtSecret,
                                          {
                                            expiresIn: config.jwtRefreshExpiry,
                                          }
                                        );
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
                                          data: login_res[0],
                                          menus: updated_menu_json,
                                          setting: setting,
                                          terminal: 0,
                                          token: token,
                                          refreshToken: refreshToken,
                                        });
                                      })
                                      .catch((error) => {
                                        console.log(error);
                                        messageObj = req.__(
                                          "Internal Server Error"
                                        );
                                        res
                                          .status(
                                            httpcodes["Internal Server Error"]
                                          )
                                          .json({
                                            message: {
                                              code: messageObj.code,
                                              message: messageObj.message,
                                              description: error.code,
                                            },
                                          });
                                      });
                                  })
                                  .catch((error) => {
                                    console.log(error);
                                    messageObj = req.__(
                                      "Internal Server Error"
                                    );
                                    res
                                      .status(
                                        httpcodes["Internal Server Error"]
                                      )
                                      .json({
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
                              console.log(error);
                              messageObj = req.__("Internal Server Error");
                              res
                                .status(httpcodes["Internal Server Error"])
                                .json({
                                  error: error.code,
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
                } else if (type == "super_admin") {
                  if (login_res[0].user_from != "super_admin") {
                    messageObj = req.__("Check Credentials");
                    res.status(httpcodes["Unauthorized"]).json({
                      message: {
                        code: messageObj.code,
                        message: messageObj.message,
                        description: messageObj.description,
                      },
                    });
                  } else {
                    const token = jwt.sign(
                      {
                        userId: login_res[0].id,
                        email: login_res[0].email,
                        log_session_id: 0,
                        terminal_id: 0,
                        is_business_admin: "1",
                        outlet_id: login_res[0].outlet_id,
                        business_id: login_res[0].business_id,
                        website_logo: login_res[0].website_logo,
                        password: password,
                      },
                      config.jwtSecret,
                      { expiresIn: config.jwtExpiry }
                    );

                    const refreshToken = jwt.sign(
                      {
                        userId: login_res[0].id,
                        email: login_res[0].email,
                        log_session_id: 0,
                        terminal_id: 0,
                        is_business_admin: "1",
                        outlet_id: login_res[0].outlet_id,
                        business_id: login_res[0].business_id,
                        website_logo: login_res[0].website_logo,
                        password: password,
                      },
                      config.jwtSecret,
                      { expiresIn: config.jwtRefreshExpiry }
                    );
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
                        description: "Login Successfully",
                      },
                      data: login_res[0],
                      menus: updated_menu_json,
                      setting: setting,
                      token: token,
                      refreshToken: refreshToken,
                    });
                  }
                } else {
                  if (
                    login_res[0].business_active != "1" ||
                    login_res[0].outlet_active != "1" ||
                    login_res[0].user_from == "super_admin"
                  ) {
                    messageObj = req.__("Check Credentials");
                    res.status(httpcodes["Unauthorized"]).json({
                      message: {
                        code: messageObj.code,
                        message: messageObj.message,
                        description: messageObj.description,
                      },
                    });
                  } else {
                    const token = jwt.sign(
                      {
                        userId: login_res[0].id,
                        email: login_res[0].email,
                        log_session_id: 0,
                        terminal_id: 0,
                        is_business_admin: login_res[0].is_business_admin,
                        outlet_id: login_res[0].outlet_id,
                        business_id: login_res[0].business_id,
                        website_logo: login_res[0].website_logo,
                        outlet_name: login_res[0].outlet_name,
                        password: password,
                      },
                      config.jwtSecret,
                      { expiresIn: config.jwtExpiry }
                    );

                    const refreshToken = jwt.sign(
                      {
                        userId: login_res[0].id,
                        email: login_res[0].email,
                        log_session_id: 0,
                        terminal_id: 0,
                        is_business_admin: login_res[0].is_business_admin,
                        outlet_id: login_res[0].outlet_id,
                        business_id: login_res[0].business_id,
                        website_logo: login_res[0].website_logo,
                        outlet_name: login_res[0].outlet_name,
                        password: password,
                      },
                      config.jwtSecret,
                      { expiresIn: config.jwtRefreshExpiry }
                    );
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
                        description: "Login Successfully",
                      },
                      data: login_res[0],
                      menus: updated_menu_json,
                      setting: setting,
                      token: token,
                      refreshToken: refreshToken,
                    });
                  }
                }
              } else {
                messageObj = req.__("Check Credentials");
                res.status(httpcodes["Unauthorized"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: messageObj.description,
                  },
                });
              }
            } catch (error) {
              console.log(error);
              messageObj = req.__("Internal Server Error");
              res.status(httpcodes["Internal Server Error"]).json({
                error: error,
                message: {
                  code: messageObj.code,
                  message: messageObj.message,
                  description: messageObj.description,
                },
              });
            }
          } else {
            messageObj = req.__("Check Credentials");
            res.status(httpcodes["Unauthorized"]).json({
              message: {
                code: login_res[0].allow_pos != "1" ? "1006" : messageObj.code,
                message: messageObj.message,
                description:
                  login_res[0].allow_pos != "1"
                    ? "Access Denied. Please contact the administrator"
                    : login_res[0].business_active != "1" ||
                      login_res[0].outlet_active != "1"
                    ? "Your outlet business login is inactive for some reasons. Please contact the POS support team"
                    : messageObj.description,
              },
            });
          }
        } else {
          messageObj = req.__("Check Credentials");
          res.status(httpcodes["Unauthorized"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
          });
        }
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          error: error.code,
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
        });
      });
  };

  /**
   * user login
   * @Parems email,password
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand
   */
  static login_me = async (req: Request, res: Response) => {
    let auth = new Auth();
    var sessionObj = res.locals.jwtPayload;
    req.body = {
      username: req.query.username,
      password: sessionObj.password,
    };
    var enterPwd = CryptoJS.AES.decrypt(`${req.body.password}`, "EWEPOS@2021");
    var originalText = enterPwd.toString(CryptoJS.enc.Utf8).trim();
    await auth
      .login(req.body)
      .then(async (login_res: any) => {
        if (login_res.length > 0) {
          console.log(
            login_res[0].allow_pos,
            "login_res[0].allow_poslogin_res[0].allow_pos"
          );
          // Decrypt
          var menus: any;
          var updated_menu_json: any;

          var pin = login_res[0].pin;

          const hash = login_res[0].password;
          var savedPwd = CryptoJS.AES.decrypt(hash, "EWEPOS@2021");
          var fromDBText = savedPwd.toString(CryptoJS.enc.Utf8);

          var savedpin = CryptoJS.AES.decrypt(pin, "EWEPOS@2021");
          var fromDBPin = savedpin.toString(CryptoJS.enc.Utf8);

          console.log("fromDBText,hash", fromDBText);
          console.log("fromDBPin,pin", fromDBPin);

          if (originalText == fromDBText || originalText == fromDBPin) {
            try {
              let args = {
                role_id: login_res[0].role_id,
              };
              menus = await auth.role_menu(args);
              updated_menu_json =
                menus.length > 0
                  ? menus.map((item: any) => {
                      return {
                        ...item,
                        path:
                          login_res[0].role_name == "Admin"
                            ? item.name == "Dashboard"
                              ? ["/dashboard"]
                              : item.name == "Products"
                              ? ["/items", "/add-item", "/view-item"]
                              : item.name == "Categories"
                              ? ["/category"]
                              : item.name == "Menu items"
                              ? ["/items", "/add-item", "/view-item"]
                              : item.name == "Orders"
                              ? ["/orders"]
                              : item.name == "Customers"
                              ? ["/customers"]
                              : item.name == "Reports"
                              ? [
                                  "/reports",
                                  "/customers-summary",
                                  "/invoice-summary",
                                  "/inventory-stock",
                                  "/inventory-selling",
                                  "/sales-summary",
                                ]
                              : item.name == "Settings"
                              ? [
                                  "/outlet-settings",
                                  "/general",
                                  "/outlet-details",
                                  "/config",
                                  "/outlet-timings",
                                  "/users",
                                  "/emplyoee",
                                  "/pos-session",
                                  "/loyalty-settings",
                                  "/subscription",
                                  "/setupconfig",
                                  "/settings",
                                ]
                              : item.name == "Coupon"
                              ? ["/coupon", "/addcoupons"]
                              : item.name == "Loyalty"
                              ? ["/loyalty"]
                              : item.name == "POS Installation"
                              ? ["/pos-installation"]
                              : item.name == "Global Products"
                              ? ["/global-item"]
                              : item.name == "Global"
                              ? ["/global-category"]
                              : item.name == "Global Category"
                              ? ["/global-category"]
                              : item.name == "Menu Combos"
                              ? ["/combo-deal"]
                              : item.name == "Table Configuration"
                              ? ["/table-view"]
                              : item.name == "Menu Schedule"
                              ? ["/menu-schedule", "/add-Schedule"]
                              : item.name == "Grouping Categories"
                              ? ["/group-cate"]
                              : item.name == "Instructions"
                              ? ["/setupconfig"]
                              : null
                            : item.path
                            ? item.path.split(",")
                            : null,
                      };
                    })
                  : [];
              let settings_args = {
                business_id: login_res[0].business_id,
                outlet_id: login_res[0].outlet_id,
              };
              let setting = await auth.settings(settings_args);
              login_res[0]["instruction_accept"] =
                setting[0].instruction_accept;
              // login_res[0]["restaurant_website_url"] = setting[0].website_url;
              login_res[0]["enable_currency"] =
                login_res[0].country_name == "India" ? 0 : 1;

              messageObj = req.__("Success");
              res.status(httpcodes["Ok"]).json({
                message: {
                  code: messageObj.code,
                  message: messageObj.message,
                  description: "Login Successfully",
                },
                data: login_res[0],
                menus: updated_menu_json,
              });
            } catch (error) {
              console.log(error);
              messageObj = req.__("Internal Server Error");
              res.status(httpcodes["Internal Server Error"]).json({
                error: error,
                message: {
                  code: messageObj.code,
                  message: messageObj.message,
                  description: messageObj.description,
                },
              });
            }
          } else {
            /* messageObj = req.__("Check Credentials");
                res.status(httpcodes["Unauthorized"]).json({
                  message: {
                    code: messageObj.code,
                    message: messageObj.message,
                    description: messageObj.description,
                  },
                }); */
            messageObj = req.__("Check Credentials");
            res.status(httpcodes["Unauthorized"]).json({
              message: {
                code: login_res[0].allow_pos != "1" ? "1006" : messageObj.code,
                message: messageObj.message,
                description:
                  login_res[0].allow_pos != "1"
                    ? "Access Denied. Please contact the administrator"
                    : login_res[0].business_active != "1" ||
                      login_res[0].outlet_active != "1"
                    ? "Your outlet business login is inactive for some reasons. Please contact the POS support team"
                    : messageObj.description,
              },
            });
          }
        } else {
          messageObj = req.__("Check Credentials");
          res.status(httpcodes["Unauthorized"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
          });
        }
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          error: error.code,
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
        });
      });
  };
  /**
   * refresh token to keep session alive
   * @Parems refreshtoken,user_details
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand
   */
  static refreshToken = async (req: Request, res: Response) => {
    let messageObj: any;
    const postData = req.body;
    var sessionObj = res.locals.jwtPayload;
    // if refresh token exists
    if (postData.refresh_token && postData.refresh_token in tokenList) {
      const user = {
        userId: postData.id,
        email: postData.email,
        log_session_id: sessionObj.log_session_id,
        terminal_id: sessionObj.terminal_id,
        is_business_admin: sessionObj.is_business_admin,
        outlet_id: sessionObj.outlet_id,
        business_id: sessionObj.business_id,
      };
      //generate token
      const token = jwt.sign(user, config.jwtSecret, {
        expiresIn: config.jwtExpiry,
      });

      const response = {
        status: 1,
        token: token,
      };
      // update the token in the list
      tokenList[postData.refresh_token].token = token;
      messageObj = req.__("Success");
      res.status(httpcodes["Ok"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: messageObj.description,
        },
        token: token,
      });
    } else {
      messageObj = req.__("Check Credentials");
      res.status(httpcodes["Unauthorized"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: messageObj.description,
        },
      });
    }
  };
  /**
   * List role menu mapping
   * @Params token,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static getRoleMenuMapping = async (req: Request, res: Response) => {
    let auth = new Auth();
    await auth
      .role_menu_mapping(req.query)
      .then(async (result: any) => {
        if (result === 0) {
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: "Error while get role based menu mapping list",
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
            data: result.roleData,
            menus: result.menuData,
          });
        }
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          error: error.code,
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  /**
   * Update Terminal name
   * @Params token,udid,terminal_name
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static updateTerminalName = async (req: Request, res: Response) => {
    let auth = new Auth();
    await auth
      .update_terminal_name(req.body)
      .then(async (result: any) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: result.roleData,
          menus: result.menuData,
        });
      })
      .catch((error) => {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          error: error.code,
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error.code,
          },
        });
      });
  };
  /**
   * Update Terms and Conditions
   * @Params token,is_accepted
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static updateTermsConditions = async (req: Request, res: Response) => {
    let auth = new Auth();
    await auth
      .update_terms_conditions(req.body)
      .then(async (result: any) => {
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
          data: result.roleData,
          menus: result.menuData,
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
   * reset new password
   * @Parems email,new password
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand
   */
  static changePassword = async (req: Request, res: Response) => {
    //Get ID from JWT
    const id = res.locals.jwtPayload.userId;
    //Get parameters from the body
    const { oldPassword, newPassword } = req.body;
    if (!(oldPassword && newPassword)) {
      messageObj = req.__("Bad Request");
      res.status(httpcodes["Bad Request"]).json({
        message: {
          code: messageObj.code,
          message: messageObj.message,
          description: messageObj.description,
        },
      });
    } else {
      //Get user from the database
      const userRepository = getRepository(m_user);
      let user: m_user;
      try {
        user = await userRepository.findOneOrFail(id);
        //Check if old password matchs
        if (!user.checkIfUnencryptedPasswordIsValid(oldPassword)) {
          messageObj = req.__("Unauthorized");
          res.status(httpcodes["Unauthorized"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
          });
        } else {
          user.password = newPassword;
          //Hash the new password and save
          user.hashPassword();
          userRepository.save(user);
          messageObj = req.__("No Content");
          res.status(httpcodes["No Content"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
          });
        }
      } catch (error) {
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error,
          },
        });
      }
    }
  };
  /**
   * Get login crenditials
   * @Params token,email
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static forgotPassword = async (req: Request, res: Response) => {
    let auth = new Auth();
    let args = {
      username: req.body.username,
      type: "get_password",
    };
    await auth
      .login(args)
      .then(async (user: any) => {
        let commonObj = new Common();
        let commonSendMail = new CommonSendMail();
        if (user.length == 0) {
          messageObj = req.__("Check Credentials");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
          });
        } else {
          try {
            let email = user[0].email;
            let firstname = user[0].first_name;
            let password = user[0].password;
            var savedPwd = CryptoJS.AES.decrypt(password, "EWEPOS@2021");
            var pwd = savedPwd.toString(CryptoJS.enc.Utf8);
            const email_template_path = path.join(
              __dirname,
              "..",
              "emailTemplate",
              "forgetPassword.hbs"
            );
            let email_template_params = {
              firstname: firstname,
              email: email,
              password: password,
              savedPwd: savedPwd,
              pwd: pwd,
            };
            const mailContent = commonObj.compileTemplate(
              email_template_path,
              email_template_params
            );
            var params = {
              email: email,
              filepath: "",
              filename: "",
              mail_to: "pos_customer",
              mail_subject: "Password Details",
              mailContent: mailContent,
            };
            commonSendMail.mailsend(params);
            messageObj = req.__("Success");
            res.status(httpcodes["Ok"]).json({
              message: {
                code: messageObj.code,
                message: messageObj.message,
                description: messageObj.description,
              },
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
   * send Invoice details by email
   * @Params token,email
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Anand.
   */
  static emailInvoice = async (req: Request, res: Response) => {
    const puppeteer = require("puppeteer");
    let commonObj = new Common();
    let commonSendMail = new CommonSendMail();
    var email = req.body.email;
    var mailContent = req.body.content;
    async function generatePDF(mailContent: any) {
      try {
        const browser = await puppeteer.launch();
        const page = await browser.newPage();
        await page.setContent(mailContent);
        const path = require("path");
        var file_path = path.join(__dirname, "../files/");
        const pdfBuffer = await page.pdf({
          path: file_path + "invoice.pdf",
          pageRanges: "1",
          format: "A4",
          printBackground: true,
        });
        await browser.close();
        return pdfBuffer;
      } catch (error) {
        console.log(error);
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          error: error,
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: error,
          },
        });
      }
    }
    async function sendEmailWithPDFAttachment(pdfBuffer: any) {
      try {
        var params = {
          email: email,
          filepath: "",
          content: pdfBuffer,
          filename: "invoice.pdf",
          mail_subject: "Invoice",
          mail_to: "pos_customer",
          mailContent: req.body.mail_content,
        };
        commonSendMail.mailsend(params);
        messageObj = req.__("Success");
        res.status(httpcodes["Ok"]).json({
          message: {
            code: messageObj.code,
            message: messageObj.message,
            description: messageObj.description,
          },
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
    }
    generatePDF(mailContent)
      .then((pdfBuffer) => sendEmailWithPDFAttachment(pdfBuffer))
      .catch((error) => {
        messageObj = req.__("Internal Server Error");
        res.status(httpcodes["Internal Server Error"]).json({
          error: "Error generating PDF",
          message: {
            Code: messageObj.code,
            message: messageObj.message,
            description: `Error generating PDF:${error}`,
          },
        });
        console.error("Error generating PDF:", error);
      });
  };
  static startingCashcrontab = async () => {
    var cron = require("node-cron");
    var task = cron.schedule(
      "20 0 * * *",
      () => {
        let auth = new Auth();
        auth
          .apply_starting_cash()
          .then((res) => {
            if (res.length > 0) {
              for (var i = 0; i < res.length; i++) {
                let obj = {
                  transaction_name: "Starting Cash",
                  amount: res[i].open_amount,
                  outlet_id: res[i].outlet_id,
                  terminal_id: res[i].id,
                  business_id: res[i].business_id,
                  biller_id: 0,
                  type: "Start",
                };
                auth
                  .insert_pos_settings(obj)
                  .then((cornRes) => {})
                  .catch((error) => {
                    console.log(error);
                    messageObj = {
                      code: "500",
                      message: "Internal Server Error",
                      description: error.code,
                    };
                    response.status(httpcodes["Internal Server Error"]).json({
                      message: messageObj,
                    });
                  });
              }
            }
          })
          .catch((error) => {
            console.log(error);
            messageObj = {
              code: "500",
              message: "Internal Server Error",
              description: error.code,
            };
            response.status(httpcodes["Internal Server Error"]).json({
              message: messageObj,
            });
          });
      },
      {
        scheduled: false,
      }
    );
    //task.stop();
    task.start();
    console.log("CORN TAB");
  };
  /**
   * List details for setup settings
   * @Params token,business_id,outlet_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */

  static setup_guide = async (req: Request, res: Response) => {
    let auth = new Auth();
    await auth
      .admin_settings_setup(req.query)
      .then((result: any) => {
        if (result === 0) {
          messageObj = req.__("Internal Server Error");
          res.status(httpcodes["Internal Server Error"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: "Error while getting settings data",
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
   * Update logout session time in user
   * @Params token,log_session_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static logout = async (req: Request, res: Response) => {
    let auth = new Auth();
    let args = {
      log_session_id: res.locals.jwtPayload.log_session_id,
    };
    auth
      .update_logout_session(args)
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
  /**
   * Check is domain URL alrady registered
   * @Params token,domain_url
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static is_domain_exists = async (req: Request, res: Response) => {
    let auth = new Auth();
    let args = {
      domain_url: req.query.domain_url,
    };
    auth
      .is_domain_exists(args)
      .then((result) => {
        if (result.length > 0) {
          messageObj = req.__("Already Reported");
          res.status(httpcodes["Already Reported"]).json({
            successful: 1,
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: "Entered URL exists",
            },
          });
        } else {
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            successful: 0,
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: "Entered URL is not exist",
            },
          });
        }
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
   * get user list based on outlet
   * @Params outlet_reg_id
   * @returns Output: Prints the error messages if the required parameters not available.
   * Prints success message
   * @Developer Jenifer.
   */
  static get_outlet_users = async (req: Request, res: Response) => {
    let auth = new Auth();
    let args = {
      outlet_reg_id: req.query.outlet_reg_id,
    };
    auth
      .get_outlet_users(args)
      .then((result) => {
        if (result.length > 0) {
          const usersWithDecryptedPins = result.map((user: any) => {
            let decryptedPin = decryptPin(user.pin); // Decrypt the PIN
            let pinLength =
              user.pin == "" || decryptedPin == null
                ? null
                : decryptedPin.length; // Get the length of decrypted PIN

            return {
              id: user.id,
              outlet_id: user.outlet_id,
              enable_login_user_list: user.enable_login_user_list,
              email: user.email,
              first_name: user.first_name,
              last_name: user.last_name,
              profile_img: user.profile_img,
              is_business_admin: user.is_business_admin,
              name: user.name,
              display_as: user.display_as,
              logged_out: user.logged_out,
              pin: pinLength,
              login_by_passcode: user.login_by_passcode,
              continuous_session_enabled: user.continuous_session_enable,
              orders_taken: user.orders_taken,
              ordes_closed: user.orders_closed,
              work_hrs_tracking: user.work_hrs_tracking,
              allow_pos: user.allow_pos,
              allow_billing: user.allow_billing,
            };
          });

          function decryptPin(encryptedPin: any) {
            try {
              let bytes = CryptoJS.AES.decrypt(encryptedPin, "EWEPOS@2021");
              let decryptedData = bytes.toString(CryptoJS.enc.Utf8); // Convert to UTF-8 string
              if (!decryptedData) {
                throw new Error("Decryption failed: No data after decryption.");
              }
              let decryptedPin = JSON.parse(decryptedData);
              return decryptedPin.toString();
            } catch (error) {
              console.error("Error with encrypted PIN:");
              return null; // Return null or handle this case as per your logic
            }
          }
          messageObj = req.__("Success");
          res.status(httpcodes["Ok"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
            data: {
              ezzypos_team_info:
                result.length > 0
                  ? {
                      support_email: result[0].support_email,
                      support_mobile: result[0].support_mobile,
                    }
                  : {},
              user_list: usersWithDecryptedPins,
            },
          });
        } else {
          messageObj = req.__("Not Found");
          res.status(httpcodes["Not Found"]).json({
            message: {
              code: messageObj.code,
              message: messageObj.message,
              description: messageObj.description,
            },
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
}
export default AuthController;
