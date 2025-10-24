/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_loyaltysettings } from "../../entities/loyaltysettingsEntity";
import { MessageType } from "../typedefs/messages";

// Insert
export const CREATE_LOYALTYSETTINGS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    points: { type: GraphQLID },
    value: { type: GraphQLID },
    apply_tax_after_disc: { type: GraphQLString },
    redemptions: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const loyaltysettings = await ps_m_loyaltysettings.save(args);
    var data = {
      successful: 1,
      insertId: loyaltysettings.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_LOYALTYSETTINGS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    points: { type: GraphQLID },
    value: { type: GraphQLID },
    apply_tax_after_disc: { type: GraphQLString },
    redemptions: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { points, value, redemptions, business_id, outlet_id } = args;
    const { id } = args;

    const fineone = await ps_m_loyaltysettings.findOne({
      where: { business_id, outlet_id },
    });
    if (!fineone) {
      const loyaltysettings = await ps_m_loyaltysettings.save(args);
      let data = {
        successful: 1,
        insertId: loyaltysettings.id,
        message: context.contextReq.__("Inserted Successfully"),
      };
      return data;
    } else {
      await ps_m_loyaltysettings.update(
        { business_id, outlet_id },
        { points, value, redemptions }
      );
      let data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Delete
export const DELETE_LOYALTYSETTINGS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id } = args;
    let is_active = "0";
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_loyaltysettings.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
