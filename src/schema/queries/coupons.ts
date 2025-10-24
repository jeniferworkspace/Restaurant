/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID } from "graphql";

import { MessageType } from "../typedefs/messages";
import { getManager, Like } from "typeorm";

// list coupon
export const GET_ALLCOUPONS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    var entityManager = getManager();
    const { outlet_id, business_id, id } = args;
    if (id == undefined || id == "") {
      var sql =
        "SELECT a.*,b.disc_name,DATE_FORMAT(CURDATE(), '%Y-%m-%d') as current_dt,(CASE WHEN DATE_FORMAT(a.valid_from, '%Y-%m-%d') <= DATE_FORMAT(CURDATE(), '%Y-%m-%d') and DATE_FORMAT(a.valid_till, '%Y-%m-%d') >= DATE_FORMAT(CURDATE(), '%Y-%m-%d') THEN 'Active' WHEN DATE_FORMAT(a.valid_from, '%Y-%m-%d') > DATE_FORMAT(CURDATE(), '%Y-%m-%d') THEN 'Scheduled' ELSE 'Expired' END) as status FROM ps_m_coupons a left join ps_m_disctype b on a.disc_type_id = b.id where a.is_active=? and a.outlet_id=? and a.business_id=? order by a.id desc";
      var result = await entityManager.query(sql, [
        "1",
        outlet_id,
        business_id,
      ]);
    } else {
      var sql =
        "SELECT a.*,b.disc_name,DATE_FORMAT(CURDATE(), '%Y-%m-%d') as current_dt,(CASE WHEN DATE_FORMAT(a.valid_from, '%Y-%m-%d') <= DATE_FORMAT(CURDATE(), '%Y-%m-%d') and DATE_FORMAT(a.valid_till, '%Y-%m-%d') >= DATE_FORMAT(CURDATE(), '%Y-%m-%d') THEN 'Active' WHEN DATE_FORMAT(a.valid_from, '%Y-%m-%d') > DATE_FORMAT(CURDATE(), '%Y-%m-%d') THEN 'Scheduled' ELSE 'Expired' END) as status FROM ps_m_coupons a left join ps_m_disctype b on a.disc_type_id = b.id where a.is_active=? and a.outlet_id=? and a.business_id=? and a.id=?";
      var result = await entityManager.query(sql, [
        "1",
        outlet_id,
        business_id,
        id,
      ]);
    }

    var data = {
      successful: 1,
      data: result,
      message: context.contextReq.__("Success"),
    };
    return data;
  },
};
