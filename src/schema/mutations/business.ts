/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_business } from "../../entities/businessEntity";
import { MessageType } from "../typedefs/messages";
import { Common } from "../../modules/CommonModel";
import { CommonSendMail } from "../../modules/CommonSendMailModel";
import config from "../../config/config";
import path from "path";
// Insert
export const CREATE_BUSINESS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    business_name: { type: GraphQLString },
    display_as: { type: GraphQLString },
    business_owner: { type: GraphQLString },
    mobile: { type: GraphQLString },
    business_store: { type: GraphQLString },
    email: { type: GraphQLString },
    description: { type: GraphQLString },
    b_t_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    is_restro_bar: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const business = await ps_m_business.save(args);
    var data = {
      successful: 1,
      insertId: business.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_BUSINESS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    business_name: { type: GraphQLString },
    display_as: { type: GraphQLString },
    business_owner: { type: GraphQLString },
    mobile: { type: GraphQLString },
    email: { type: GraphQLString },
    description: { type: GraphQLString },
    b_t_id: { type: GraphQLID },
    business_store: { type: GraphQLString },
    is_active: { type: GraphQLString },
    is_restro_bar: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const {
      business_name,
      display_as,
      business_owner,
      mobile,
      email,
      description,
      b_t_id,
      business_store,
      is_restro_bar,
    } = args;
    const { id } = args;
    const fineone = await ps_m_business.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_business.update(
        { id },
        {
          business_name,
          display_as,
          business_owner,
          mobile,
          email,
          description,
          b_t_id,
          business_store,
          is_restro_bar,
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
// Update business image
export const UPDATE_BUSINESS_IMAGE = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    business_img: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { business_img } = args;
    const { id } = args;
    const fineone = await ps_m_business.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_business.update(
        { id },
        {
          business_img,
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
export const DELETE_BUSINESS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    business_name: { type: GraphQLString },
    display_as: { type: GraphQLString },
    business_owner: { type: GraphQLString },
    mobile: { type: GraphQLString },
    email: { type: GraphQLString },
    website_url_link: { type: GraphQLString },
    support_email: { type: GraphQLString },
    description: { type: GraphQLString },
    b_t_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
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
      business_owner,
      email,
      website_url_link,
      support_email,
    } = args;
    try {
      let commonObj = new Common();
      let commonSendMail = new CommonSendMail();
      // Not deleting actual records, just making is_active as 0 //
      await ps_m_business.update({ id }, { is_active });
      if (is_active == "0") {
        const email_template_path = path.join(
          __dirname,
          "..", // go one level up from current directory
          "..", // go another level up if necessary
          "emailTemplate",
          "deleteBusiness.hbs"
        );
        var email_template_params = {
          business_owner: business_owner,
          base_url: config.base_url,
          support_email: support_email,
          website_url_link: website_url_link,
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
      }
      var data = {
        successful: 1,
        message: context.contextReq.__("Deleted Successfully"),
      };
      return data;
    } catch (error) {
      console.log(error);
      throw new Error();
    }
  },
};
