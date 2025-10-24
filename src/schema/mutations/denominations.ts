/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLFloat, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_cash_denominations } from "../../entities/denominationsEntity";
import { MessageType } from "../typedefs/messages";

// Insert
export const CREATE_DENOMINATIONS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    country: { type: GraphQLString },
    currency_name: { type: GraphQLString },
    currency_type: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const denominations = await ps_m_cash_denominations.save(args);
    var data = {
      successful: 1,
      insertId: denominations.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_DENOMINATIONS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    country: { type: GraphQLString },
    currency_name: { type: GraphQLString },
    currency_type: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { country, currency_name, currency_type } = args;
    const { id } = args;

    const fineone = await ps_m_cash_denominations.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_cash_denominations.update(
        { id },
        { country, currency_name, currency_type }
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
export const DELETE_DENOMINATIONS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_cash_denominations.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
