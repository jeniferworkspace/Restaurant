/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_table_config_area } from "../../entities/tableConfigAreaEntity";
import { MessageType } from "../typedefs/messages";
import { httpcodes } from "../../config/httpcodes";

// Insert
export const CREATE_TABLE_CONFIG_AREA = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    area_name: { type: GraphQLString },
    floor: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { area_name, floor, business_id, outlet_id } = args;
    let is_active = "1";
    let isexit = await ps_m_table_config_area.find({
      where: { area_name, floor, is_active, business_id, outlet_id },
    });
    if (isexit.length <= 0) {
      const table_area = await ps_m_table_config_area.save(args);
      let data = {
        successful: 1,
        message: context.contextReq.__("Inserted Successfully"),
        insertId: table_area.id,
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
export const UPDATE_TABLE_CONFIG_AREA = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    area_name: { type: GraphQLString },
    floor: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { area_name, floor } = args;
    const { id } = args;
    const finedone = await ps_m_table_config_area.findOne({ where: { id } });
    if (!finedone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_table_config_area.update({ id }, { area_name, floor });
      var data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};

// Delete
export const DELETE_TABLE_CONFIG_AREA = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    area_name: { type: GraphQLString },
    floor: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_table_config_area.update({ id }, { is_active });
    var data = {
      successful: httpcodes["Ok"],
      message: "Deleted Successful",
    };
    return data;
  },
};
