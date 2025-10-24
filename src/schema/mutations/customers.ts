/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLFloat, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_customers } from "../../entities/customersEntity";
import { ps_m_customer_queries } from "../../entities/customerSupportEntity";
import { MessageType } from "../typedefs/messages";
import { Not } from "typeorm";

// Insert
export const CREATE_CUSTOMERS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    first_name: { type: GraphQLString },
    last_name: { type: GraphQLString },
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    mobile2: { type: GraphQLString },
    profile_img: { type: GraphQLString },
    // store_name: { type: GraphQLString },
    // is_supplier: { type: GraphQLString },
    dob: { type: GraphQLString },
    address1: { type: GraphQLString },
    address3: { type: GraphQLString },
    area: { type: GraphQLString },
    zipcode: { type: GraphQLString },
    tax_no: { type: GraphQLString },
    address2: { type: GraphQLString },
    anniversaary: { type: GraphQLString },
    is_favorite: { type: GraphQLString },
    do_not_disturb: { type: GraphQLString },
    is_active: { type: GraphQLString },
    delivery_charge: { type: GraphQLFloat },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const fineone = await ps_m_customers.findOne({
      where: { mobile: args.mobile },
    });
    if (fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__(
          "Customer already registered with this mobile"
        ),
      };
      return data;
    } else {
      const customer = await ps_m_customers.save(args);
      var data = {
        successful: 1,
        insertId: customer.id,
        message: context.contextReq.__("Inserted Successfully"),
      };
      return data;
    }
  },
};
// Insert customer support
export const CREATE_CUSTOMER_QUERIES = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    customer_id: { type: GraphQLID },
    name: { type: GraphQLString },
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    message: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const customer = await ps_m_customer_queries.save(args);
    var data = {
      successful: 1,
      insertId: customer.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_CUSTOMERS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    first_name: { type: GraphQLString },
    last_name: { type: GraphQLString },
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    mobile2: { type: GraphQLString },
    profile_img: { type: GraphQLString },
    dob: { type: GraphQLString },
    address1: { type: GraphQLString },
    address2: { type: GraphQLString },
    address3: { type: GraphQLString },
    // store_name: { type: GraphQLString },
    // is_supplier: { type: GraphQLString },
    area: { type: GraphQLString },
    zipcode: { type: GraphQLString },
    tax_no: { type: GraphQLString },
    country: { type: GraphQLString },
    state: { type: GraphQLString },
    anniversaary: { type: GraphQLString },
    is_favorite: { type: GraphQLString },
    do_not_disturb: { type: GraphQLString },
    delivery_charge: { type: GraphQLFloat },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const {
      first_name,
      last_name,
      email,
      mobile,
      mobile2,
      profile_img,
      dob,
      address1,
      address2,
      address3,
      anniversaary,
      country,
      state,
      is_favorite,
      do_not_disturb,
      area,
      tax_no,
      zipcode,
      delivery_charge,
      // is_supplier,
      // store_name,
    } = args;
    const { id } = args;
    const fineone = await ps_m_customers.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      const fineone = await ps_m_customers.findOne({
        where: {
          mobile: args.mobile,
          id: Not(id),
        },
      });
      if (fineone) {
        let data = {
          successful: 0,
          message: context.contextReq.__(
            "Customer already registered with this mobile"
          ),
        };
        return data;
      } else {
        await ps_m_customers.update(
          { id },
          {
            first_name,
            last_name,
            email,
            mobile,
            mobile2,
            profile_img,
            address1,
            address2,
            address3,
            anniversaary,
            dob,
            is_favorite,
            do_not_disturb,
            area,
            country,
            state,
            tax_no,
            zipcode,
            delivery_charge,
            // is_supplier,
            // store_name,
          }
        );
        var data = {
          successful: 1,
          message: context.contextReq.__("Updated Successfully"),
        };
        return data;
      }
    }
  },
};
// Delete
export const DELETE_CUSTOMERS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    first_name: { type: GraphQLString },
    last_name: { type: GraphQLString },
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    profile_img: { type: GraphQLString },
    dob: { type: GraphQLString },
    address1: { type: GraphQLString },
    address2: { type: GraphQLString },
    anniversaary: { type: GraphQLString },
    is_favorite: { type: GraphQLString },
    do_not_disturb: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual  records, just making is_active as 0
    await ps_m_customers.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
