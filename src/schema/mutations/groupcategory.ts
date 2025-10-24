/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_groupcategory } from "../../entities/groupcategoryEntity";
import { ps_m_groupcategory_mapping } from "../../entities/groupcategorymappingEntity";
import { MessageType } from "../typedefs/messages";
import { getManager } from "typeorm";
// Insert
export const CREATE_GROUP_CATEGORY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    group_cat_name: { type: GraphQLString },
    group_cat_img: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    category: { type: GraphQLString },
    Group_cat_id: { type: GraphQLID },
    category_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },

  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const categories = args.category.split(",");
    var catid = categories.map(Number);
    var cat_name = args.group_cat_name;
    var data;
    let sql =
      "select id from ps_m_groupcategory  where Group_cat_name = ? and business_id = ? and outlet_id = ? and is_active=?";
    let list_g_cat = await entityManager.query(sql, [
      cat_name,
      args.business_id,
      args.outlet_id,
      "1",
    ]);
    var g_cat_map_args: any;
    if (list_g_cat.length > 0) {
      data = {
        successful: 0,
        message: context.contextReq.__("already exists...."),
      };
    } else {
      //insert group category
      var new_g_cat = await ps_m_groupcategory.save(args);
      g_cat_map_args = {
        Group_cat_id: new_g_cat.id,
        category_id: 0,
        c_ts: args.c_ts,
        u_ts: args.u_ts,
        is_active: args.is_active,
      };
      //map group category id with selected categories
      for (let i = 0; i < catid.length; i++) {
        ps_m_groupcategory_mapping.save({
          ...g_cat_map_args,
          category_id: catid[i],
        });
      }
      data = {
        successful: 1,
        message: context.contextReq.__("Inserted Successfully"),
        insertId: new_g_cat.id,
      };
    }
    return data;
  },
};
//Update
export const UPDATE_GROUP_CATEGORY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    group_cat_name: { type: GraphQLString },
    group_cat_img: { type: GraphQLString },
    category: { type: GraphQLString },
    Group_cat_id: { type: GraphQLID },
    category_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const { group_cat_name, group_cat_img } = args;
    const { id } = args;
    var data;
    const findone = await ps_m_groupcategory.findOne({ where: { id } });
    if (!findone) {
      data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
    } else {
      const categories = args.category.split(",");
      var catArr = categories.map(Number);
      let catid = [...new Set(catArr)];
      let sql =
        "delete from ps_m_groupcategory_mapping  where Group_cat_id = ?";
      await entityManager.query(sql, [id]);
      //update group category
      let dts = await ps_m_groupcategory.update(
        { id },
        {
          group_cat_name,
          group_cat_img,
        }
      );
      var g_cat_map_args: any = {
        Group_cat_id: id,
        category_id: 0,
        c_ts: args.c_ts,
        u_ts: args.u_ts,
        is_active: args.is_active,
      };
      //update group category mapping table
      for (let i = 0; i < catid.length; i++) {
        args.category = catid[i];
        ps_m_groupcategory_mapping.save({
          ...g_cat_map_args,
          category_id: catid[i],
        });
      }
      data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
    }
    return data;
  },
};
// Delete
export const DELETE_GROUP_CATEGORY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    var data;
    const { id, is_active } = args;
    const findone = await ps_m_groupcategory.findOne({ where: { id } });
    if (!findone) {
      data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
    } else {
      // Not deleting actual records, just making is_active as 0 //
      await ps_m_groupcategory.update({ id }, { is_active });
      // delete records in  group category mapping table
      let sql =
        "delete from ps_m_groupcategory_mapping  where Group_cat_id = ?";
      await entityManager.query(sql, [id]);
      data = {
        successful: 1,
        message: context.contextReq.__("Deleted Successfully"),
      };
    }
    return data;
  },
};
