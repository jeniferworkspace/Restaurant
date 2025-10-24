/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_unit } from "../../entities/unitEntity";
import { MessageType } from "../typedefs/messages";

// Insert
export const CREATE_UNIT = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    description: { type: GraphQLString },
    unit: { type: GraphQLString },
    is_active: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const existingUnit = await ps_m_unit.findOne({
      where: {
        unit: args.unit,
        outlet_id: args.outlet_id,
        is_active: args.is_active,
      },
    });

    if (existingUnit) {
      return {
        successful: 0,
        message: "Unit already exists for this outlet",
      };
    }
    const unit = await ps_m_unit.save(args);
    var data = {
      successful: 1,
      insertId: unit.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_UNIT = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    description: { type: GraphQLString },
    unit: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { description, unit, is_active } = args;
    const { id } = args;

    const fineone = await ps_m_unit.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      const existing = await ps_m_unit.findOne({ where: { unit } });

      if (existing && existing.id.toString() !== id.toString()) {
        let data = {
          successful: 0,
          message: "Unit already exists",
        };
        return data;
      }
      await ps_m_unit.update({ id }, { description, unit, is_active });
      var data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Delete
export const DELETE_UNIT = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    description: { type: GraphQLString },
    unit: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_unit.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
