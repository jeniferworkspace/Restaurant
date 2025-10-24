/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_roles } from "../../entities/rolesEntity";
import { MessageType } from "../typedefs/messages";
import { getManager } from "typeorm";

// Insert
export const CREATE_ROLES = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    display_as: { type: GraphQLString },
    description: { type: GraphQLString },
    is_active: { type: GraphQLString },
    allow_pos: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const { name, display_as, description, allow_pos, business_id, outlet_id } =
      args;
    var role_obj = {
      name: name,
      display_as: display_as,
      outlet_id: outlet_id,
      business_id: business_id,
      description: description,
      allow_pos: allow_pos,
    };
    let roleSql = "insert into ps_m_roles set?";
    var roles = entityManager
      .query(roleSql, [role_obj])
      .then((role_result) => {
        var data = {
          successful: 1,
          message: context.contextReq.__("Inserted Successfully"),
        };
        return data;
      })
      .catch((error) => {
        console.log(error);
      });
  },
};
// Update
export const UPDATE_ROLES = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    display_as: { type: GraphQLString },
    description: { type: GraphQLString },
    is_active: { type: GraphQLString },
    allow_pos: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { name, display_as, description, allow_pos } = args;
    const { id } = args;
    const fineone = await ps_m_roles.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    }
    await ps_m_roles.update(
      { id },
      { name, display_as, description, allow_pos }
    );
    var data = {
      successful: 1,
      message: context.contextReq.__("Updated Successfully"),
    };
    return data;
  },
};
// Delete
export const DELETE_ROLES = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_roles.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
