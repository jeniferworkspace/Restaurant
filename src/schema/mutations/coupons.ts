/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLFloat, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_coupons } from "../../entities/couponsEntity";
import { MessageType } from "../typedefs/messages";

// Insert
export const CREATE_COUPONS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    coupon_name: { type: GraphQLString },
    coupon_code: { type: GraphQLString },
    valid_from: { type: GraphQLString },
    valid_till: { type: GraphQLString },
    disc_type_id: { type: GraphQLID },
    disc_value: { type: GraphQLFloat },
    apply_tax_after_disc: { type: GraphQLString },
    status: { type: GraphQLString },
    redemptions: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const coupons = await ps_m_coupons.save(args);
    var data = {
      successful: 1,
      insertId: coupons.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_COUPONS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    coupon_name: { type: GraphQLString },
    coupon_code: { type: GraphQLString },
    valid_from: { type: GraphQLString },
    valid_till: { type: GraphQLString },
    disc_type_id: { type: GraphQLID },
    disc_value: { type: GraphQLFloat },
    apply_tax_after_disc: { type: GraphQLString },
    status: { type: GraphQLString },
    redemptions: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const {
      coupon_name,
      coupon_code,
      valid_from,
      valid_till,
      disc_type_id,
      disc_value,
      apply_tax_after_disc,
    } = args;
    const { id } = args;

    const fineone = await ps_m_coupons.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_coupons.update(
        { id },
        {
          coupon_name,
          coupon_code,
          valid_from,
          valid_till,
          disc_type_id,
          disc_value,
          apply_tax_after_disc,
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
export const DELETE_COUPONS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id } = args;
    let is_active = "0";
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_coupons.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
