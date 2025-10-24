/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import {
  GraphQLObjectType,
  GraphQLID,
  GraphQLString,
  GraphQLList,
} from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_roles } from "../../entities/rolesEntity";
import { rolesType } from "../../schema/typedefs/roles";
import { ps_m_outlet } from "../../entities/outletEntity";
import { outletType } from "../../schema/typedefs/outlet";
import { ps_m_business } from "../../entities/businessEntity";
import { businessType } from "../../schema/typedefs/business";

export const usersType = new GraphQLObjectType({
  name: "users",
  fields: () => ({
    id: { type: GraphQLID },
    email: { type: GraphQLString },
    first_name: { type: GraphQLString },
    last_name: { type: GraphQLString },
    password: { type: GraphQLString },
    pin: { type: GraphQLString },
    mobile: { type: GraphQLString },
    address: { type: GraphQLString },
    profile_img: { type: GraphQLString },
    user_from: { type: GraphQLString },
    is_business_admin: { type: GraphQLString },
    allow_billing: { type: GraphQLString },
    role_id: { type: GraphQLID },
    first_checkin: { type: GraphQLDate },
    last_checkin: { type: GraphQLDate },
    last_checkout: { type: GraphQLDate },
    total_working_hours: { type: GraphQLString },
    total_break_hours: { type: GraphQLString },
    actual_working_hours: { type: GraphQLString },
    break_count: { type: GraphQLID },
    out_count: { type: GraphQLID },
    in_mode: { type: GraphQLID },
    out_mode: { type: GraphQLID },
    break_mode: { type: GraphQLID },
    break_start: { type: GraphQLDate },
    break_end: { type: GraphQLDate },
    type: { type: GraphQLString },
    logs: {
      type: new GraphQLList(userAttLogsType),
      resolve(parent) {
        // This ensures the logs array is properly passed
        return parent.logs || [];
      },
    },
    roles: {
      type: rolesType,
      async resolve(parent: any, args: any, context: any) {
        const { role_id } = parent;
        return ps_m_roles.findOne({ where: { id: role_id } });
      },
    },
    outlet_id: { type: GraphQLID },
    outlet: {
      type: outletType,
      async resolve(parent: any, args: any, context: any) {
        const { outlet_id } = parent;
        return ps_m_outlet.findOne({ where: { id: outlet_id } });
      },
    },
    business_id: { type: GraphQLID },
    business: {
      type: businessType,
      async resolve(parent: any, args: any, context: any) {
        const { business_id } = parent;
        return ps_m_business.findOne({ where: { id: business_id } });
      },
    },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  }),
});

export const userAttLogsType = new GraphQLObjectType({
  name: "UserAttLogs",
  fields: () => ({
    id: { type: GraphQLID },
    user_id: { type: GraphQLID },
    in_time: { type: GraphQLDate },
    out_time: { type: GraphQLDate },
    type: { type: GraphQLString },
    working_hours: { type: GraphQLString },
    total_session_hours: { type: GraphQLString },
    break_hours: { type: GraphQLString },
  }),
});
