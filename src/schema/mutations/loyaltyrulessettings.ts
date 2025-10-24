/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_loyaltyrulessettings } from "../../entities/loyaltyrulessettingsEntity";
import { MessageType } from "../typedefs/messages";

// Insert
export const CREATE_LOYALTYRULESSETTINGS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    events: { type: GraphQLString },
    points: { type: GraphQLID },
    condition: { type: GraphQLString },
    value: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const loyaltyrulessettings = await ps_m_loyaltyrulessettings.save(args);
    var data = {
      successful: 1,
      insertId: loyaltyrulessettings.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_LOYALTYRULESSETTINGS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    events: { type: GraphQLString },
    points: { type: GraphQLID },
    condition: { type: GraphQLString },
    value: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { events, condition, value, points } = args;
    const { id } = args;

    const fineone = await ps_m_loyaltyrulessettings.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_loyaltyrulessettings.update(
        { id },
        { events, condition, value, points }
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
export const DELETE_LOYALTYRULESSETTINGS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id } = args;
    let is_active = "0";
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_loyaltyrulessettings.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
