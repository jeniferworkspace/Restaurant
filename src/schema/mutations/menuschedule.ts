/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_menu_schedule } from "../../entities/menuScheduleEntity";
import { ps_t_menu_schedule_map } from "../../entities/menuScheduleMappingEntity";
import { MessageType } from "../typedefs/messages";
import { getManager } from "typeorm";

// Insert
export const CREATE_MENU_SCHEDULE = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    type: { type: GraphQLString },
    available_days: { type: GraphQLString },
    timing: { type: GraphQLString },
    available_data: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    var obj: any;
    obj = {
      name: args.name,
      type: args.type,
      available_days: args.available_days,
      available_data: args.available_data,
      timing: args.timing,
      outlet_id: args.outlet_id,
      business_id: args.business_id,
    };
    //insert menu schedule
    var res = await ps_m_menu_schedule.save(obj);
    var prod_cat_id = args.available_data.split(",");
    var idsAry = prod_cat_id.map(Number);
    //map inserted menu schedule id with selected products
    for (let i = 0; i < idsAry.length; i++) {
      var objMap: any;
      objMap = {
        menu_schedule_id: res.id,
        prod_id: idsAry[i],
        outlet_id: args.outlet_id,
        business_id: args.business_id,
      };
      ps_t_menu_schedule_map.save({
        ...objMap,
        prod_id: idsAry[i],
      });
    }
    var data = {
      successful: 1,
      insertId: res.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_MENU_SCHEDULE = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    type: { type: GraphQLString },
    available_days: { type: GraphQLString },
    timing: { type: GraphQLString },
    available_data: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const {
      name,
      type,
      available_days,
      timing,
      outlet_id,
      business_id,
      available_data,
    } = args;
    const { id } = args;

    const fineone = await ps_m_menu_schedule.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      // update menu schedule
      await ps_m_menu_schedule.update(
        { id },
        {
          name,
          type,
          available_days,
          timing,
          outlet_id,
          business_id,
          available_data,
        }
      );
      let sql =
        "delete from ps_t_menu_schedule_map  where menu_schedule_id = ?";
      await entityManager.query(sql, [id]);
      var prod_cat_id = available_data.split(",");
      var idsAry = prod_cat_id.map(Number);
      //update menu schedule mapping table
      for (let i = 0; i < idsAry.length; i++) {
        var objMap: any;
        objMap = {
          menu_schedule_id: id,
          prod_id: idsAry[i],
          outlet_id: args.outlet_id,
          business_id: args.business_id,
        };
        ps_t_menu_schedule_map.save({
          ...objMap,
          prod_id: idsAry[i],
        });
      }
      var data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Delete
export const DELETE_MENU_SCHEDULE = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const { id } = args;
    let is_active = "0";
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_menu_schedule.update({ id }, { is_active });
    //delete records in menu schedule mapping table
    let sql = "delete from ps_t_menu_schedule_map  where menu_schedule_id = ?";
    await entityManager.query(sql, [id]);
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
