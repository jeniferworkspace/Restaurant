/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */
import { getManager } from "typeorm";
import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_table_configuration } from "../../entities/tableConfigEntity";
import { MessageType } from "../typedefs/messages";
import { httpcodes } from "../../config/httpcodes";
import { WebSocketModule } from "../../modules/WebSocketModel";

// Insert
export const CREATE_TABLE_CONFIG = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    table_name: { type: GraphQLString },
    seating_capacity: { type: GraphQLID },
    waiter_name: { type: GraphQLString },
    area: { type: GraphQLID },
    is_ac: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { table_name, area, business_id, outlet_id } = args;
    let is_active = "1";
    let isexit = await ps_m_table_configuration.find({
      where: { table_name, area, business_id, outlet_id, is_active },
    });
    if (isexit.length <= 0) {
      const table_area = await ps_m_table_configuration.save(args);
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

export const UPDATE_TABLE_CONFIG = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    table_name: { type: GraphQLString },
    seating_capacity: { type: GraphQLID },
    waiter_name: { type: GraphQLString },
    is_ac: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { table_name, seating_capacity, waiter_name, area, is_ac } = args;
    const { id } = args;
    const finedone = await ps_m_table_configuration.findOne({ where: { id } });
    if (!finedone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_table_configuration.update(
        { id },
        { table_name, seating_capacity, waiter_name, is_ac }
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
export const DELETE_TABLE_CONFIG = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    await ps_m_table_configuration.update({ id }, { is_active });
    var data = {
      successful: httpcodes["Ok"],
      message: "Deleted Successful",
    };
    return data;
  },
};
// Update table status

export const UPDATE_TABLE_CONFIG_STATUS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    status: { type: GraphQLString },
    order_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    split_table_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { status, order_id, outlet_id, split_table_id } = args;
    const { id } = args;
    await ps_m_table_configuration.update({ id }, { status, order_id }); //if all order cleared give status as inactive value
    const entityManager = getManager();
    const socket = WebSocketModule.getInstance();

    if (status == "0") {
      let split_tbl = await entityManager.query(
        "select * from ps_m_table_orders where table_id=? and is_active='1'",
        [id]
      );
      let split_orders_count = split_tbl.reduce((count: any, item: any) => {
        return item.split_order_status == "1" && item.order_id == 0
          ? count + 1
          : count;
      }, 0);
      if (split_orders_count == split_tbl.length - 1) {
        await entityManager.query(
          "update ps_m_table_orders set order_id=0,split_order_status='1' where id = ? and table_id=?",
          [split_table_id, id]
        );
        await entityManager.query(
          "delete from ps_m_table_orders where table_id = ?",
          [id]
        );
      } else {
        await entityManager.query(
          "update ps_m_table_orders set order_id=0,split_order_status='1' where id = ? and table_id=?",
          [split_table_id, id]
        );
      }
      // clear split table if pocess complete else update split table order payment status
    }
    socket.sendNotificationToOutlet(outlet_id, {
      title: "Refresh Dine in page.",
      body: `${order_id}`,
      type: "dine_in",
      table_id: id,
    });

    var data = {
      successful: 1,
      message: context.contextReq.__("Updated Successfully"),
    };
    return data;
  },
};
