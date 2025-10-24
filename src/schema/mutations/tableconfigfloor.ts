/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLFloat, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_table_config_floor } from "../../entities/tableConfigFloorEntity";
import { MessageType } from "../typedefs/messages";
import { httpcodes } from "../../config/httpcodes";

// Insert
export const CREATE_TABLE_CONFIG_FLOOR = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    floor_name: { type: GraphQLString },
    bussiness_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { floor_name } = args;
    let is_active = "1";
    let isexit = await ps_m_table_config_floor.find({
      where: { floor_name, is_active },
    });
    if (isexit.length <= 0) {
      const table_floor = await ps_m_table_config_floor.save(args);
      let data = {
        successful: 1,
        message: context.contextReq.__("Inserted Successfully"),
        insertId: table_floor.id,
      };
      return data;
    } else {
      let data = {
        successful: 1,
        message: context.contextReq.__("Already Exists..."),
      };
      return data;
    }
  },
};

// Update
export const UPDATE_TABLE_CONFIG_FLOOR = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    floor_name: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { floor_name } = args;
    const { id } = args;
    let is_active = "1";
    const finedone = await ps_m_table_config_floor.findOne({ where: { id } });
    if (!finedone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      let isexit = await ps_m_table_config_floor.find({
        where: { floor_name, is_active },
      });
      if (isexit.length <= 0) {
        await ps_m_table_config_floor.update({ id }, { floor_name });
        var data = {
          successful: 1,
          message: context.contextReq.__("Updated Successfully"),
        };
        return data;
      } else {
        let data = {
          successful: 1,
          message: context.contextReq.__("Floor Name Already Exists..."),
        };
        return data;
      }
    }
  },
};

// Delete
export const DELETE_TABLE_CONFIG_FLOOR = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_table_config_floor.update({ id }, { is_active });
    return { successful: httpcodes["Ok"], message: "Deleted Successful" };
  },
};
