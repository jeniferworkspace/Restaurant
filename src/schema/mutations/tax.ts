/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLFloat, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_tax } from "../../entities/taxEntity";
import { MessageType } from "../typedefs/messages";

// Insert
export const CREATE_TAX = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    tax_name: { type: GraphQLString },
    tax_pct: { type: GraphQLString },
    tax_label: { type: GraphQLString },
    is_enable: { type: GraphQLString },
    is_active: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const tax = await ps_m_tax.save(args);
    var data = {
      successful: 1,
      insertId: tax.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_TAX = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    tax_name: { type: GraphQLString },
    tax_pct: { type: GraphQLString },
    tax_label: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { tax_name, tax_pct, tax_label, is_active } = args;
    const { id } = args;

    const fineone = await ps_m_tax.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_tax.update(
        { id },
        { tax_name, tax_pct, tax_label, is_active }
      );
      var data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Update tax config
export const UPDATE_TAX_CONFIG = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_enable: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { is_enable } = args;
    const { id } = args;

    const fineone = await ps_m_tax.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_tax.update({ id }, { is_enable });
      var data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Delete
export const DELETE_TAX = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_tax.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
