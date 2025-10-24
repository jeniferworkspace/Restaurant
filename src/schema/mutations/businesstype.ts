/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_businesstype } from "../../entities/businesstypeEntity";
import { businesstypeType } from "../../schema/typedefs/businesstype";
import { MessageType } from "../typedefs/messages";

// Insert
export const CREATE_BUSINESSTYPE = {
  type: businesstypeType,
  args: {
    id: { type: GraphQLID },
    b_type_cat: { type: GraphQLString },
    b_type_value: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any) {
    const business_type = await ps_m_businesstype.save(args);
    return business_type;
  },
};

// Update
export const UPDATE_BUSINESSTYPE = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    b_type_cat: { type: GraphQLString },
    b_type_value: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { b_type_cat, b_type_value } = args;
    const { id } = args;
    const fineone = await ps_m_businesstype.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_businesstype.update({ id }, { b_type_cat, b_type_value });
      var data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};

// Delete
export const DELETE_BUSINESSTYPE = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    await ps_m_businesstype.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Delete Successfully"),
    };
    return data;
  },
};
