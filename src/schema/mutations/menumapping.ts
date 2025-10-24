/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_role_menumapping } from "../../entities/menumappingEntity";
import { MessageType } from "../typedefs/messages";

// Insert
export const CREATE_MENUMAPPING = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    role_id: { type: GraphQLID },
    menu_id: { type: GraphQLID },
    is_enabled: { type: GraphQLString },
    path: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { role_id, menu_id, is_enabled, path } = args;
    const fineone = await ps_m_role_menumapping.findOne({
      where: { role_id, menu_id },
    });
    if (!fineone) {
      const menumapping = await ps_m_role_menumapping.save(args);
      var data = {
        successful: 1,
        insertId: menumapping.id,
        message: context.contextReq.__("Inserted Successfully"),
      };
      return data;
    } else {
      await ps_m_role_menumapping.update(
        { role_id, menu_id },
        { is_enabled, path }
      );
      let data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Update
export const UPDATE_MENUMAPPING = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    role_id: { type: GraphQLID },
    menu_id: { type: GraphQLID },
    is_enabled: { type: GraphQLString },
    path: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { role_id, menu_id, is_enabled, path } = args;

    const fineone = await ps_m_role_menumapping.findOne({
      where: { role_id, menu_id },
    });
    if (!fineone) {
      const menumapping = await ps_m_role_menumapping.save(args);
      var data = {
        successful: 1,
        insertId: menumapping.id,
        message: context.contextReq.__("Inserted Successfully"),
      };
      return data;
    } else {
      await ps_m_role_menumapping.update(
        { role_id, menu_id },
        { is_enabled, path }
      );
      let data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Delete
export const DELETE_MENUMAPPING = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_role_menumapping.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
