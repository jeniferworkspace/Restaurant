/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_users } from "../../entities/usersEntity";
import { ps_m_customers } from "../../entities/customersEntity";
import { MessageType } from "../typedefs/messages";
import { getManager } from "typeorm";
var CryptoJS = require("crypto-js");

// Insert
export const CREATE_USERS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    email: { type: GraphQLString },
    first_name: { type: GraphQLString },
    last_name: { type: GraphQLString },
    password: { type: GraphQLString },
    mobile: { type: GraphQLString },
    address: { type: GraphQLString },
    profile_img: { type: GraphQLString },
    role_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
    user_from: { type: GraphQLString },
    allow_billing: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    /*   if (args.user_from != undefined || args.user_from != "") {
      args.user_from = args.user_from;
    } */
    args.user_from =
      args.user_from == undefined ||
      args.user_from == "" ||
      args.user_from == null
        ? "outlet"
        : args.user_from;
    let {
      email,
      first_name,
      last_name,
      mobile,
      address,
      password,
      role_id,
      outlet_id,
      business_id,
      user_from,
      allow_billing,
    } = args;

    const entityManager = getManager();
    var enterPwd = CryptoJS.AES.decrypt(password, "EWEPOS@2021");
    var originalText = enterPwd.toString(CryptoJS.enc.Utf8);
    try {
      let user = await entityManager.query(
        `insert into ps_m_users(email,password,pin,outlet_id,business_id,first_name,last_name,role_id,mobile,address,user_from,allow_billing,passcode) values (?,?,?,?,?,?,?,?,?,?,?,?,AES_ENCRYPT('${originalText}', 'EWEPOS@2021')) `,
        [
          email,
          password,
          password,
          outlet_id,
          business_id,
          first_name,
          last_name,
          role_id,
          mobile,
          address,
          user_from,
          allow_billing,
        ]
      );
      // const users = await ps_m_users.save(user);
      var data = {
        successful: 1,
        insertId: user.insertId,
        message: context.contextReq.__("Inserted Successfully"),
      };
      return data;
    } catch (e) {
      console.log(e);
      var data1 = {
        successful: 0,
        insertId: 0,
        message: context.contextReq.__("Failed to insert user"),
      };
      return data1;
    }
  },
};
// Update
export const UPDATE_USERS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    email: { type: GraphQLString },
    first_name: { type: GraphQLString },
    last_name: { type: GraphQLString },
    mobile: { type: GraphQLString },
    address: { type: GraphQLString },
    profile_img: { type: GraphQLString },
    role_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    type: { type: GraphQLString },
    password: { type: GraphQLString },
    allow_billing: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    let {
      email,
      first_name,
      last_name,
      mobile,
      address,
      profile_img,
      password,
      role_id,
      type,
      allow_billing,
    } = args;
    const { id } = args;
    const fineone = await ps_m_users.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      try {
        if (type == "super_admin") {
          await ps_m_users.update(
            { id },
            {
              email,
              first_name,
              last_name,
              mobile,
              address,
              profile_img,
              role_id,
              allow_billing,
            }
          );
        } else {
          const entityManager = getManager();
          var enterPwd = CryptoJS.AES.decrypt(password, "EWEPOS@2021");
          var originalText = enterPwd.toString(CryptoJS.enc.Utf8);
          await entityManager.query(
            `update ps_m_users set email=?,first_name=?,last_name=?,mobile=?,address=?,profile_img=?,role_id=?,pin=?,allow_billing=?,passcode=AES_ENCRYPT('${originalText}', 'EWEPOS@2021') where id= ?`,
            [
              email,
              first_name,
              last_name,
              mobile,
              address,
              profile_img,
              role_id,
              password,
              allow_billing,
              id,
            ]
          );
        }
        await ps_m_users.findOne({ where: { id } });
        var data = {
          successful: 1,
          message: context.contextReq.__("Updated Successfully"),
        };
        return data;
      } catch (error) {
        console.log(error);
      }
    }
  },
};
// change password
export const UPDATE_PASSWORD = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    email: { type: GraphQLString },
    password: { type: GraphQLString },
    pin: { type: GraphQLString },
    type: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    let { email, password, pin, type, id } = args;
    const entityManager = getManager();
    var enterPin = CryptoJS.AES.decrypt(pin, "EWEPOS@2021");
    var originalPin = enterPin.toString(CryptoJS.enc.Utf8);
    const fineone =
      type == "customer"
        ? await ps_m_customers.findOne({ where: { email } })
        : await ps_m_users.findOne({ where: { email } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      if (type == "customer") {
        await ps_m_customers.update(
          { email },
          {
            password,
          }
        );
      } else {
        await entityManager.query(
          `update ps_m_users set password = ?,pin=?,passcode=AES_ENCRYPT('${
            originalPin /* originalText */
          }', 'EWEPOS@2021') where email= ?`,
          [password, pin, email]
        );
      }

      var data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Delete
export const DELETE_USERS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_users.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
