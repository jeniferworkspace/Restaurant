/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID } from "graphql";
import { MessageType } from "../typedefs/messages";
import { getManager, Like } from "typeorm";

//pos settings
export const GET_ALLPOSSETTINGS = {
  type: MessageType,
  args: {
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    biller_id: { type: GraphQLID },
    id: { type: GraphQLID },
    terminal_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { outlet_id, business_id, biller_id, id, terminal_id } = args;
    const entityManager = getManager();
    if (id == undefined || id == "") {
      let startSql =
        "select id,transaction_name,amount,type,is_all_day from ps_m_possettings where is_active=? and DATE(c_ts) = CURDATE() and business_id=? and outlet_id=?";
      var result = await entityManager.query(startSql, [
        "1",
        business_id,
        outlet_id,
      ]);
    } else {
      let startSql =
        "select id,transaction_name,amount,type,is_all_day from ps_m_possettings where is_active=? and DATE(c_ts) = CURDATE() and business_id=? and outlet_id=? and id=?";
      var result = await entityManager.query(startSql, [
        "1",
        business_id,
        outlet_id,
        id,
      ]);
    }

    let checkDayClosed =
      "select id,biller_id,open_cash,payins,payouts,cash,card,total,available_cash,overage_shartage from ps_m_day_closer where is_active=? and DATE(c_ts) = CURDATE() and business_id=? and outlet_id=? and biller_id=?";
    var dayCheck = await entityManager.query(checkDayClosed, [
      "1",
      business_id,
      outlet_id,
      biller_id,
    ]);
    var status = false;
    if (dayCheck.length > 0) {
      status = true;
    }
    var data = {
      successful: 1,
      data: result,
      status: status,
      message: context.contextReq.__("Success"),
    };
    return data;
  },
};
