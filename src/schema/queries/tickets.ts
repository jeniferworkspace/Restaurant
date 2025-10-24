/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
import { MessageType } from "../typedefs/messages";
import { getManager, Like } from "typeorm";

export const GET_ALLTICKETS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const { id, business_id, outlet_id } = args;
    let orderSql = "";
    if (id == "" || id == undefined) {
      if (business_id == "" && outlet_id == "") {
        orderSql =
          "SELECT a.*,b.first_name,b.mobile,b.profile_img as user_img,c.business_name,d.first_name as assign_name,e.business_name as outlet_name FROM ps_m_tickets a left join ps_m_users b on a.created_by = b.id join ps_m_business c on a.business_id = c.id left join ps_m_users d on d.id = a.assigned_to join ps_m_outlet e on a.outlet_id = e.id where a.is_active=? order by a.id desc";
      } else {
        orderSql =
          "SELECT a.*,b.first_name,b.mobile,b.profile_img as user_img,c.business_name,d.first_name as assign_name,e.business_name as outlet_name FROM ps_m_tickets a left join ps_m_users b on a.created_by = b.id join ps_m_business c on a.business_id = c.id left join ps_m_users d on d.id = a.assigned_to join ps_m_outlet e on a.outlet_id = e.id where a.is_active=? and a.business_id=? and a.outlet_id=? order by a.id desc";
      }
      var result = await entityManager.query(orderSql, [
        "1",
        business_id,
        outlet_id,
      ]);
      var data = {
        successful: 1,
        data: result,
        message: context.contextReq.__("Success"),
      };
      return data;
    } else {
      orderSql =
        "SELECT a.*,b.first_name,b.mobile,b.profile_img as user_img,c.business_name,d.first_name as assign_name,e.business_name as outlet_name FROM ps_m_tickets a join ps_m_users b on a.created_by = b.id join ps_m_business c on a.business_id = c.id left join ps_m_users d on d.id = a.assigned_to join ps_m_outlet e on a.outlet_id = e.id where a.is_active=? and a.id=" +
        id +
        "";
      var result = await entityManager.query(orderSql, ["1"]);
      if (result.length > 0) {
        var sql =
          "select a.*,b.first_name,b.mobile,b.profile_img as user_img from ps_m_tickets_track a left join ps_m_users b on a.updated_by = b.id where a.is_active=? and a.ticket_id=?";
        var history = await entityManager.query(sql, ["1", id]);

        result[0]["track"] = history;
      }
      var data = {
        successful: 1,
        data: result,
        message: context.contextReq.__("Success"),
      };
      return data;
    }
  },
};
