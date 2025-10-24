/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { MessageType } from "../typedefs/messages";
import { getManager, Like } from "typeorm";

//list employee
export const GET_ALLEMPLOYEE = {
  type: new GraphQLList(MessageType),
  args: {
    id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, business_id, outlet_id } = args;
    let is_active = "1";
    var entityManager = getManager();
    if (id == undefined) {
      var sql =
        "SELECT a.*,b.emp_type,c.name as emp_role FROM ps_m_employee a left join ps_m_emptype b on a.emp_t_id = b.id left join ps_m_roles c on a.role_id = c.id where a.is_active=? and a.business_id=? and a.outlet_id=?";
      var result = await entityManager.query(sql, [
        is_active,
        business_id,
        outlet_id,
      ]);
    } else {
      var sql =
        "SELECT a.*,b.emp_type,c.name as emp_role FROM ps_m_employee a left join ps_m_emptype b on a.emp_t_id = b.id left join ps_m_roles c on a.role_id = c.id where a.id=?";
      var result = await entityManager.query(sql, [id]);
    }
    var data = {
      successful: 1,
      data: result,
      message: context.contextReq.__("Success"),
    };
    return [data];
  },
};
