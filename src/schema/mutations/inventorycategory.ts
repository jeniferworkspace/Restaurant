/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_inventory_category } from "../../entities/inventorycategoryEntity";
import { MessageType } from "../typedefs/messages";

// Insert
export const CREATE_INVENTORY_CATEGORY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    description: { type: GraphQLString },
    cat_name: { type: GraphQLString },
    is_active: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const existingCategory = await ps_m_inventory_category.findOne({
      where: {
        cat_name: args.cat_name,
        outlet_id: args.outlet_id,
        is_active: "1",
      },
    });

    if (existingCategory) {
      return {
        successful: 0,
        message: "Category name already exists for this outlet",
      };
    }
    const unit = await ps_m_inventory_category.save(args);
    var data = {
      successful: 1,
      insertId: unit.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_INVENTORY_CATEGORY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    description: { type: GraphQLString },
    cat_name: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { description, cat_name, is_active } = args;
    const { id } = args;

    const fineone = await ps_m_inventory_category.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      const existing = await ps_m_inventory_category.findOne({
        where: { cat_name },
      });

      if (existing && existing.id.toString() !== id.toString()) {
        let data = {
          successful: 0,
          message: "Category name already exists",
        };
        return data;
      }
      await ps_m_inventory_category.update(
        { id },
        { description, cat_name, is_active }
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
export const DELETE_INVENTORY_CATEGORY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    description: { type: GraphQLString },
    cat_name: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_inventory_category.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
