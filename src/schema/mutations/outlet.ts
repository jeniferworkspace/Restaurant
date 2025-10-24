/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLFloat, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_outlet } from "../../entities/outletEntity";
import { MessageType } from "../typedefs/messages";
import { getManager } from "typeorm";
import { Common } from "../../modules/CommonModel";
import { CommonSendMail } from "../../modules/CommonSendMailModel";
import config from "../../config/config";
import { OutletAggregatorMapService } from "../../service/OutletAggregatorMapService";
import path from "path";
import { httpcodes } from "../../config/httpcodes";

var CryptoJS = require("crypto-js");
import crypto from "crypto"; // Node.js crypto module
import { error } from "console";
// Insert
export const CREATE_OUTLET = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    business_name: { type: GraphQLString },
    display_as: { type: GraphQLString },
    contact_name: { type: GraphQLString },
    mobile: { type: GraphQLString },
    business_mobile: { type: GraphQLString },
    role: { type: GraphQLString },
    email: { type: GraphQLString },
    business_email: { type: GraphQLString },
    outlet_img: { type: GraphQLString },
    business_id: { type: GraphQLID },
    country_id: { type: GraphQLID },
    address: { type: GraphQLString },
    address_one: { type: GraphQLString },
    city: { type: GraphQLString },
    zipcode: { type: GraphQLString },
    licence_period: { type: GraphQLString },
    licence_type: { type: GraphQLString },
    subscription_no: { type: GraphQLString },
    start: { type: GraphQLString },
    end: { type: GraphQLString },
    product_price: { type: GraphQLString },
    total_price: { type: GraphQLString },
    gst: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
    type: { type: GraphQLString },
    referred_by: { type: GraphQLID },
    feature_options: { type: GraphQLString },
    enable_online_order: { type: GraphQLString },
    website_url: { type: GraphQLString },
    website_url_link: { type: GraphQLString },
    custom_domain: { type: GraphQLString },
    publish_website: { type: GraphQLString },
    vat_no: { type: GraphQLString },
    country_name: { type: GraphQLString },
    outlet_reg_id: { type: GraphQLString },
    aggregator_configs: { type: GraphQLString }, // New field
    pin: { type: GraphQLString },
  },
  resolve(parent: any, args: any, context: any) {
    const { business_id, country_name, login_pin, aggregator_configs } = args;
    args.outlet_reg_id = crypto.randomBytes(6).toString("hex").substring(0, 6);
    let {
      contact_name,
      mobile,
      email,
      address,
      address_one,
      role,
      country_id,
      type,
      business_email,
      feature_options,
      enable_online_order,
      website_url,
      custom_domain,
      publish_website,
      vat_no,
      business_name,
      business_mobile,
      outlet_reg_id,
      pin,
      subscription_no,
      start,
      end,
      product_price,
      total_price,
      gst,
    } = args;

    try {
      let commonObj = new Common();
      let commonSendMail = new CommonSendMail();
      let aggregatorMapService = new OutletAggregatorMapService();
      const entityManager = getManager();
      let outlet_time_array = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ];

      website_url =
        website_url == "" || website_url == undefined
          ? ""
          : website_url.endsWith("/")
          ? website_url.slice(0, -1)
          : website_url;

      // Encrypt
      let encryptText = CryptoJS.AES.encrypt(
        JSON.stringify(mobile.replace(/\D/g, "").slice(-6)),
        "EWEPOS@2021"
      ).toString();
      var enterPin = CryptoJS.AES.decrypt(pin, "EWEPOS@2021");
      var originalPin = enterPin.toString(CryptoJS.enc.Utf8);
      return entityManager
        .query("select * from ps_m_users where email=? ", [email])
        .then((user_res) => {
          if (user_res.length > 0) {
            throw Object.assign(new Error("email or mobile already exists"), {
              code: context.contextReq.__("Already Reported").code,
              statusCode: httpcodes["Already Reported"],
            });
          } else {
            return ps_m_outlet
              .save(args)
              .then((outlet) => {
                return entityManager
                  .query("select * from ps_m_business where id=?", [
                    business_id,
                  ])
                  .then((business_res) => {
                    return entityManager
                      .query("select * from ps_m_country where id=?", [
                        country_id,
                      ])
                      .then((country_res) => {
                        args.website_url_link = country_res[0].website_url_link;
                        return entityManager
                          .query(
                            "insert into ps_m_outlettime(day_name,is_leave,outlet_id,business_id,open_time,close_time) values ?",
                            [
                              outlet_time_array.map((item: any) => [
                                item,
                                item == "Saturday" || item == "Sunday"
                                  ? "0"
                                  : "1",
                                outlet.id,
                                business_id,
                                "12:55:00",
                                "12:55:00",
                              ]),
                            ]
                          )
                          .then(() => {
                            let param_setting = {
                              sales_report: "1",
                              m_yly_sales_report: "1",
                              outlet_id: outlet.id,
                              business_id: business_id,
                              monthly_customer_data: "1",
                              inventory_alert: "0",
                              language: "en",
                              currency: country_res[0].currency, // country_name == "uk" ? "£" : "₹",
                              currency_code: country_res[0].currency_code, // country_name == "uk" ? "£" : "₹",
                              enable_online_order: enable_online_order,
                              website_url:
                                website_url == "" || website_url == undefined
                                  ? ""
                                  : website_url.endsWith("/")
                                  ? website_url.slice(0, -1)
                                  : website_url,
                              custom_domain: custom_domain,
                              publish_website: publish_website,
                              name: business_name,
                              contact: mobile,
                              altcontact: business_mobile,
                              mail: business_email,
                              restaurant_details: address + ", " + address_one,
                              country_id: country_id,
                            };
                            return entityManager
                              .query("insert into ps_m_settings set ? ", [
                                param_setting,
                              ])
                              .then(() => {
                                let param_payType = [
                                  ["Cash", outlet.id, business_id],
                                  ["Card", outlet.id, business_id],
                                  ["UPI", outlet.id, business_id],
                                ];
                                return entityManager
                                  .query(
                                    "insert into ps_m_paytype (name, outlet_id, business_id) VALUES ?",
                                    [param_payType]
                                  )
                                  .then(() => {
                                    let param_miscellaneous = [
                                      [
                                        "Container",
                                        "1",
                                        outlet.id,
                                        business_id,
                                      ],
                                    ];
                                    return entityManager
                                      .query(
                                        "INSERT INTO ps_m_miscellaneous (name, percentage, outlet_id, business_id) VALUES ?",
                                        [param_miscellaneous]
                                      )
                                      .then(() => {
                                        let param_discount = [
                                          [
                                            "Fixed Amount",
                                            "50",
                                            outlet.id,
                                            business_id,
                                          ],
                                          [
                                            "Percentage",
                                            "10",
                                            outlet.id,
                                            business_id,
                                          ],
                                        ];
                                        return entityManager
                                          .query(
                                            "INSERT INTO ps_m_disctype (disc_name,disc_value, outlet_id, business_id) VALUES ?",
                                            [param_discount]
                                          )
                                          .then(() => {
                                            var param_prod = {
                                              prod_name: "Generic",
                                              is_enable: "0",
                                              description:
                                                "Generic product description",
                                              outlet_id: outlet.id,
                                              business_id: business_id,
                                              is_generic: "1",
                                              item_type: "generic",
                                            };
                                            return entityManager
                                              .query(
                                                "insert into ps_m_product_hdr set ? ",
                                                [param_prod]
                                              )
                                              .then(async () => {
                                                let subscription_payment = {
                                                  subscription_no:
                                                    subscription_no,
                                                  total_price: total_price,
                                                  due_date: end,
                                                  start_date: start,
                                                  end_date: end,
                                                  business_id: business_id,
                                                  outlet_id: outlet.id,
                                                  gst: gst,
                                                  product_price: product_price,
                                                };
                                                let subscription =
                                                  await entityManager.query(
                                                    "insert into ps_m_subscription set ? ",
                                                    [subscription_payment]
                                                  );
                                                var options: any;
                                                options =
                                                  feature_options == "" ||
                                                  feature_options == undefined
                                                    ? ""
                                                    : JSON.parse(
                                                        feature_options
                                                      );
                                                if (
                                                  options != "" &&
                                                  options != undefined &&
                                                  options.length > 0
                                                ) {
                                                  var c_string: any = "";
                                                  options.map(
                                                    (item: any) =>
                                                      (c_string =
                                                        c_string +
                                                        "('" +
                                                        outlet.id +
                                                        "','" +
                                                        item.id +
                                                        "','" +
                                                        item.payment_status +
                                                        "'),")
                                                  );
                                                  // insert field data in field_country transaction table
                                                  var query =
                                                    "INSERT INTO ps_m_feature_outlet_mapping (outlet_id,feature_id,payment_status) values" +
                                                    // "INSERT INTO ps_m_feature_outlet_mapping (outlet_id,feature_id,payment_status,subscription_id) values" +
                                                    c_string.slice(0, -1);
                                                  return entityManager.query(
                                                    query,
                                                    [
                                                      options.map(
                                                        (item: any) => [
                                                          outlet.id,
                                                          item.id,
                                                          parseInt(
                                                            item.payment_status,
                                                            0
                                                          ),
                                                          // subscription.insertId,
                                                        ]
                                                      ),
                                                    ]
                                                  );
                                                }
                                              })
                                              .then(() => {
                                                var param_role = {
                                                  name: "Admin",
                                                  display_as: "Admin",
                                                  outlet_id: outlet.id,
                                                  business_id: business_id,
                                                };
                                                return entityManager
                                                  .query(
                                                    "insert into ps_m_roles set ? ",
                                                    [param_role]
                                                  )
                                                  .then((role_res) => {
                                                    let role_id =
                                                      role_res.insertId;
                                                    return entityManager
                                                      .query(
                                                        "INSERT INTO ps_m_role_menumapping (role_id, menu_id, is_enabled) SELECT ?, id, '1' FROM ps_m_menus where is_active='1'",
                                                        [role_id]
                                                      )
                                                      .then(() => role_id);
                                                  });
                                              })
                                              .then((role_id) => {
                                                let is_business_admin =
                                                  type == "business_admin"
                                                    ? "1"
                                                    : "0";
                                                let b_email =
                                                  type == "business_admin"
                                                    ? business_email
                                                    : email;
                                                let user_mobile =
                                                  type == "business_admin" &&
                                                  business_res.length > 0
                                                    ? business_res[0].mobile
                                                    : mobile;

                                                let users = {
                                                  email: b_email,
                                                  password: encryptText, //pin,
                                                  pin: pin,
                                                  outlet_id: outlet.id,
                                                  business_id: business_id,
                                                  first_name: contact_name,
                                                  last_name: "",
                                                  role_id: role_id,
                                                  mobile: mobile,
                                                  is_business_admin:
                                                    is_business_admin,
                                                };

                                                return entityManager
                                                  .query(
                                                    `insert into ps_m_users(email,password,pin,outlet_id,business_id,first_name,role_id,mobile,is_business_admin,passcode) values (?,?,?,?,?,?,?,?,?,AES_ENCRYPT('${originalPin}', 'EWEPOS@2021')) `,
                                                    [
                                                      b_email,
                                                      encryptText,
                                                      pin,
                                                      outlet.id,
                                                      business_id,
                                                      contact_name,
                                                      role_id,
                                                      mobile,
                                                      is_business_admin,
                                                    ]
                                                  )
                                                  .then(async () => {
                                                    let email = users.email;
                                                    let firstname =
                                                      users.first_name;
                                                    let password = originalPin;
                                                    // *** SAVE AGGREGATOR CONFIGURATIONS ***
                                                    if (aggregator_configs) {
                                                      try {
                                                        await aggregatorMapService.saveAggregatorConfigs(
                                                          outlet.id,
                                                          business_id,
                                                          aggregator_configs
                                                        );
                                                        console.log(
                                                          `Aggregator configurations saved for outlet ${outlet.id}`
                                                        );
                                                      } catch (error) {
                                                        console.error(
                                                          "Error saving aggregator configs during outlet creation:",
                                                          error
                                                        );
                                                        // Don't fail the entire outlet creation, just log the error
                                                      }
                                                    }
                                                    const outlet_template_path =
                                                      path.join(
                                                        __dirname,
                                                        "..",
                                                        "..",
                                                        "emailTemplate",
                                                        "createOutlet.hbs"
                                                      );
                                                    const outlet_template_param =
                                                      {
                                                        firstname: firstname,
                                                        email: email,
                                                        password: originalPin,
                                                        pin: originalPin,
                                                        outlet_reg_id:
                                                          outlet_reg_id,
                                                        type: type,
                                                        base_url:
                                                          config.base_url,
                                                        website_url_link:
                                                          args.website_url_link,
                                                      };
                                                    const mailContent =
                                                      commonObj.compileTemplate(
                                                        outlet_template_path,
                                                        outlet_template_param
                                                      );
                                                    let params = {
                                                      email: email,
                                                      filepath: "",
                                                      mail_to: "pos_customer",
                                                      filename: "",
                                                      mail_subject:
                                                        "Registration",
                                                      mailContent: mailContent,
                                                    };
                                                    commonSendMail.mailsend(
                                                      params
                                                    );

                                                    if (
                                                      publish_website == "1" &&
                                                      enable_online_order == "1"
                                                    ) {
                                                      const domain_reg_template =
                                                        path.join(
                                                          __dirname,
                                                          "..",
                                                          "..",
                                                          "emailTemplate",
                                                          "domainRegistration.hbs"
                                                        );
                                                      var domain_reg_template_Param =
                                                        {
                                                          website_url:
                                                            website_url,
                                                          custom_domain,
                                                          base_url:
                                                            config.base_url,
                                                          website_url_link:
                                                            args.website_url_link,
                                                        };
                                                      const mailContent =
                                                        commonObj.compileTemplate(
                                                          domain_reg_template,
                                                          domain_reg_template_Param
                                                        );
                                                      var param = {
                                                        email: email,
                                                        mail_subject:
                                                          "Restaurant domain register",
                                                        mailContent:
                                                          mailContent,
                                                        mail_to: "pos_customer",
                                                      };
                                                      commonSendMail.mailsend(
                                                        param
                                                      );
                                                    }

                                                    return {
                                                      successful: 1,
                                                      insertId: outlet.id,
                                                      message:
                                                        context.contextReq.__(
                                                          "Inserted Successfully"
                                                        ),
                                                    };
                                                  });
                                              })
                                              .catch((error) => {
                                                console.error(error);
                                                throw new Error(
                                                  "An error occurred while creating the outlet."
                                                );
                                              });
                                          });
                                      });
                                  });
                              });
                          });
                      })
                      .catch((error) => {
                        console.log(error);
                        throw new Error(
                          "An error occurred while creating the outlet."
                        );
                      });
                  });
              })
              .catch((error) => {
                console.log(error);
                throw new Error("An error occurred while creating the outlet.");
              });
          }
        });
    } catch (error) {
      console.log(error);
      throw new Error();
    }
  },
};
// Update
export const UPDATE_OUTLET = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    business_name: { type: GraphQLString },
    display_as: { type: GraphQLString },
    contact_name: { type: GraphQLString },
    mobile: { type: GraphQLString },
    business_mobile: { type: GraphQLString },
    role: { type: GraphQLString },
    email: { type: GraphQLString },
    outlet_img: { type: GraphQLString },
    business_id: { type: GraphQLID },
    country_id: { type: GraphQLID },
    address: { type: GraphQLString },
    address_one: { type: GraphQLString },
    city: { type: GraphQLString },
    zipcode: { type: GraphQLString },
    licence_period: { type: GraphQLString },
    licence_type: { type: GraphQLString },
    subscription_no: { type: GraphQLString },
    start: { type: GraphQLString },
    end: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    referred_by: { type: GraphQLID },
    feature_options: { type: GraphQLString },
    u_ts: { type: GraphQLDate },
    enable_online_order: { type: GraphQLString },
    website_url: { type: GraphQLString },
    custom_domain: { type: GraphQLString },
    publish_website: { type: GraphQLString },
    vat_no: { type: GraphQLString },
    website_url_link: { type: GraphQLString },
    aggregator_configs: { type: GraphQLString }, // New field
  },
  async resolve(parent: any, args: any, context: any) {
    let {
      business_name,
      display_as,
      contact_name,
      mobile,
      business_mobile,
      role,
      email,
      business_id,
      country_id,
      address,
      address_one,
      city,
      zipcode,
      licence_period,
      licence_type,
      subscription_no,
      start,
      end,
      feature_options,
      referred_by,
      publish_website,
      website_url,
      custom_domain,
      enable_online_order,
      vat_no,
      website_url_link,
      aggregator_configs,
    } = args;
    const { id } = args;
    try {
      const entityManager = getManager();
      const aggregatorService = new OutletAggregatorMapService();
      let options: any;
      website_url =
        website_url == "" || website_url == undefined
          ? ""
          : website_url.endsWith("/")
          ? website_url.slice(0, -1)
          : website_url;
      options =
        feature_options == "" || feature_options == undefined
          ? ""
          : JSON.parse(feature_options);
      const fineone: any = await ps_m_outlet.findOne({ where: { id } });
      if (!fineone) {
        let data = {
          successful: 0,
          message: context.contextReq.__("Not Found"),
        };
        return data;
      } else {
        await ps_m_outlet
          .update(
            { id },
            {
              business_name,
              display_as,
              contact_name,
              mobile,
              business_mobile,
              role,
              email,
              business_id,
              country_id,
              address,
              address_one,
              city,
              zipcode,
              licence_period,
              licence_type,
              subscription_no,
              start,
              end,
              referred_by,
              website_url,
              publish_website,
              custom_domain,
              enable_online_order,
              vat_no,
            }
          )
          .then(async (outlet_res: any) => {
            await entityManager
              .query(
                "update ps_m_delivery_charge_config set restaurant_postcode=? where outlet_id=?",
                [zipcode, id]
              )
              .then(async (country_res) => {
                await entityManager
                  .query("select * from ps_m_country where id=?", [country_id])
                  .then(async (country_res) => {
                    website_url_link = country_res[0].website_url_link;
                    let param = {
                      name: business_name,
                      mail: email,
                      contact: mobile,
                      altcontact: business_mobile,
                      restaurant_details: address + ", " + address_one,
                      custom_domain: custom_domain,
                      publish_website: publish_website,
                      enable_online_order: enable_online_order,
                      website_url: website_url,
                      reset_order_no: "1",
                      country_id: country_id,
                      currency: country_res[0].currency,
                      currency_code: country_res[0].currency_code,
                    };
                    entityManager.query(
                      "update ps_m_settings set ? where outlet_id=?",
                      [param, id]
                    );
                    // *** UPDATE AGGREGATOR CONFIGURATIONS ***
                    if (aggregator_configs) {
                      try {
                        await aggregatorService.saveAggregatorConfigs(
                          id,
                          business_id,
                          aggregator_configs
                        );
                        console.log(
                          `Aggregator configurations updated for outlet ${id}`
                        );
                      } catch (error) {
                        console.error(
                          "Error updating aggregator configs:",
                          error
                        );
                        // Don't fail the entire update, just log the error
                      }
                    }
                    if (feature_options != "" && feature_options != undefined) {
                      entityManager
                        .query(
                          "delete from ps_m_feature_outlet_mapping where outlet_id=?",
                          [id]
                        )
                        .then((delete_result) => {
                          var options: any = [];
                          options = JSON.parse(feature_options);
                          var c_string: any = "";
                          if (options.length > 0) {
                            options.map(
                              (item: any) =>
                                (c_string =
                                  c_string +
                                  "('" +
                                  id +
                                  "','" +
                                  item.id +
                                  "','" +
                                  item.payment_status +
                                  "'),")
                            );
                            var query =
                              "INSERT INTO ps_m_feature_outlet_mapping (outlet_id,feature_id,payment_status) values" +
                              c_string.slice(0, -1);
                            entityManager
                              .query(query, [])
                              .then((feature_result) => {})
                              .catch((error) => {
                                console.log(error);
                                throw new Error(
                                  "Error with update feature mapping data"
                                );
                              });
                          }
                        })
                        .catch((error) => {
                          console.log(error);
                          throw new Error("Error with delete feature mapping");
                        });
                    }
                    entityManager
                      .query("select *  from ps_m_settings where outlet_id=?", [
                        id,
                      ])
                      .then((res) => {
                        if (
                          publish_website == "1" &&
                          enable_online_order == "1" &&
                          res[0].enable_online_order != "1" &&
                          res[0].publish_website != "1"
                        ) {
                          let commonObj = new Common();
                          let commonSendMail = new CommonSendMail();
                          const outlet_template_path = path.join(
                            __dirname,
                            "..",
                            "..",
                            "emailTemplate",
                            "domainRegistration.hbs"
                          );
                          var mail_params = {
                            website_url: website_url,
                            custom_domain,
                            base_url: config.base_url,
                            website_url_link,
                          };
                          const mailContent = commonObj.compileTemplate(
                            outlet_template_path,
                            mail_params
                          );
                          var param = {
                            email: email,
                            mail_subject: "Restauraunt domain register",
                            mailContent: mailContent,
                            mail_to: "pos_customer",
                          };
                          try {
                            commonSendMail.mailsend(param);
                            var data = {
                              successful: 1,
                              message: context.contextReq.__(
                                "Updated Successfully"
                              ),
                            };
                            return data;
                          } catch (error) {
                            console.log(error);
                            throw new Error("Error with mail send");
                          }
                        }
                      })
                      .catch((error) => {
                        console.log(error);
                        throw new Error("Error with get settings");
                      });
                  })
                  .catch((error) => {
                    console.log(error);
                    throw new Error("Error with country select");
                  });
              })
              .catch((error) => {
                console.log(error);
                throw new Error("Error with outlet update");
              });
          })
          .catch((error) => {
            console.log(error);
            throw new Error("Error with outlet update");
          });
      }
    } catch (error) {
      console.log(error);
      throw new Error();
    }
  },
};
// Update business image
export const UPDATE_OUTLET_IMAGE = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    outlet_img: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { outlet_img } = args;
    const { id } = args;
    const fineone = await ps_m_outlet.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_outlet.update(
        { id },
        {
          outlet_img,
        }
      );
      var data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Active/Inactive business outlet
export const UPDATE_OUTLET_STATUS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    status: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, status } = args;
    const fineone = await ps_m_outlet.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_outlet.update(
        { id },
        {
          is_active: status,
        }
      );
      var data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Delete
export const DELETE_OUTLET = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    business_name: { type: GraphQLString },
    display_as: { type: GraphQLString },
    contact_name: { type: GraphQLString },
    mobile: { type: GraphQLString },
    email: { type: GraphQLString },
    outlet_img: { type: GraphQLString },
    business_id: { type: GraphQLID },
    country_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    website_url_link: { type: GraphQLString },
    support_email: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    args.website_url_link =
      args.website_url_link == "" || args.website_url_link == undefined
        ? ""
        : args.website_url_link.endsWith("/")
        ? args.website_url_link.slice(0, -1)
        : args.website_url_link;
    const {
      id,
      is_active,
      business_name,
      email,
      contact_name,
      website_url_link,
      support_email,
    } = args;
    let commonObj = new Common();
    let commonSendMail = new CommonSendMail();
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_outlet.update({ id }, { is_active });

    const email_template_path = path.join(
      __dirname,
      "..",
      "..",
      "emailTemplate",
      "deleteOutlet.hbs"
    );
    var email_template_params = {
      contact_name: contact_name,
      base_url: config.base_url,
      website_url_link: website_url_link,
      support_email,
    };
    const mailContent = commonObj.compileTemplate(
      email_template_path,
      email_template_params
    );
    var params = {
      email: email,
      filepath: "",
      filename: "",
      mail_subject: "Deactivate Account",
      mailContent: mailContent,
      mail_to: "pos_customer",
    };
    commonSendMail.mailsend(params);
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
