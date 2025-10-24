/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { GraphQLObjectType, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_emptype } from "../../entities/emptypeEntity";
import { emptypeType } from "../../schema/typedefs/emptype";
import { ps_m_roles } from "../../entities/rolesEntity";
import { rolesType } from "../../schema/typedefs/roles";
import { ps_m_outlet } from "../../entities/outletEntity";
import { outletType } from "../../schema/typedefs/outlet";
import { ps_m_business } from "../../entities/businessEntity";
import { businessType } from "../../schema/typedefs/business";

export const employeeType = new GraphQLObjectType({
  name: "employee",
  fields: () => ({
    id: { type: GraphQLID },
    email: { type: GraphQLString },
    emp_id: { type: GraphQLString },
    first_name: { type: GraphQLString },
    last_name: { type: GraphQLString },
    mobile: { type: GraphQLString },
    profile_img: { type: GraphQLString },
    id_proof: { type: GraphQLString },
    dob: { type: GraphQLString },
    joining_date: { type: GraphQLString },
    leaving_date: { type: GraphQLString },
    address: { type: GraphQLString },
    emp_t_id: { type: GraphQLID },
    emptype: {
      type: emptypeType,
      async resolve(parent: any, args: any, context: any) {
        const { emp_t_id } = parent;
        return ps_m_emptype.findOne({ where: { id: emp_t_id } });
      },
    },
    payment_by: { type: GraphQLString },
    role_id: { type: GraphQLID },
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
