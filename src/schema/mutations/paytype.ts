/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLFloat, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_paytype } from "../../entities/paytypeEntity";
import { MessageType } from "../typedefs/messages";

// Insert
export const CREATE_PAYTYPE = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    is_enable: { type: GraphQLString },
    is_active: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const paytype = await ps_m_paytype.save(args);
    var data = {
      successful: 1,
      insertId: paytype.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_PAYTYPE = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    is_active: { type: GraphQLString },

    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { name } = args;
    const { id } = args;

    const fineone = await ps_m_paytype.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_paytype.update({ id }, { name });
      var data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Update pay type config
export const UPDATE_PAYTYPE_CONFIG = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_enable: { type: GraphQLString },
    order_by: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    try {
      const { is_enable, order_by } = args;
      const { id } = args;
      let order_by_arr = order_by.split(",");
      const foundItem = await ps_m_paytype.findOne({
        where: { id: id },
      });

      if (!foundItem) {
        console.log(`Item with ID ${id} not found.`);
        return {
          successful: 0,
          message: context.contextReq.__("Not Found"),
        };
      } else {
        await ps_m_paytype.update({ id: id }, { is_enable });

        for (let index = 0; index < order_by_arr.length; index++) {
          const currentId = Number(order_by_arr[index]);
          // Update the record
          await ps_m_paytype.update(
            { id: order_by_arr.length == 1 ? id : currentId },
            { order_by: order_by_arr.length == 1 ? order_by : index }
          );
        }
        return {
          successful: 1,
          message: context.contextReq.__("Updated Successfully"),
        };
      }
      // Final response
    } catch (error) {
      console.error("Error occurred:", error);
      throw new Error("An unexpected error occurred.");
    }
  },
};
// Delete
export const DELETE_PAYTYPE = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_paytype.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
