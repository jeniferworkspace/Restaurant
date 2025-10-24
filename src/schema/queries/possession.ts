/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLList } from "graphql";
import { MessageType } from "../typedefs/messages";
import { terminalType } from "../typedefs/terminal";
import { getManager } from "typeorm";
import { ps_m_terminal } from "../../entities/terminalEntity";

//all session
export const GET_ALL_SESSIONS = {
  type: MessageType,
  args: {
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const { outlet_id, business_id, id } = args;
    var is_active = "1";
    var sessionSql = "";
    if (id == "" || id == undefined) {
      sessionSql =
        "select a.*,date_format(logged_in,'%d-%m-%Y %h:%i:%s') as logged_in,date_format(logged_out,'%d-%m-%Y %h:%i:%s') as logged_out,a.terminal_name as session_name,d.terminal_name,count(b.id) as total_orders,sum(b.total) as amount,concat(c.first_name,' ',c.last_name) as biller_name,c.mobile,c.email from ps_m_user_login_session a join ps_m_order_hdr b on a.id = b.log_session_id join ps_m_users c on a.user_id = c.id left join ps_m_terminal d on a.udid = d.id where b.is_active=? and a.business_id=? and a.outlet_id=? group by b.log_session_id order by a.id desc ";
      let session = await entityManager.query(sessionSql, [
        is_active,
        business_id,
        outlet_id,
      ]);

      var resObj = {
        session: session,
        orders: [],
      };

      var data = {
        successful: 1,
        data: resObj,
        message: context.contextReq.__("Success"),
      };
      return data;
    } else {
      sessionSql =
        "select a.*,date_format(logged_in,'%d-%m-%Y %h:%i:%s') as logged_in,date_format(logged_out,'%d-%m-%Y %h:%i:%s') as logged_out,a.terminal_name as session_name,d.terminal_name,count(b.id) as total_orders,sum(b.total) as amount,concat(c.first_name,' ',c.last_name) as biller_name,c.mobile,c.email from ps_m_user_login_session a join ps_m_order_hdr b on a.id = b.log_session_id join ps_m_users c on a.user_id = c.id left join ps_m_terminal d on a.udid = d.id where b.is_active=? and a.business_id=? and a.outlet_id=? and b.log_session_id=? group by b.log_session_id order by a.id desc  ";
      let session = await entityManager.query(sessionSql, [
        is_active,
        business_id,
        outlet_id,
        id,
      ]);

      var ordersSql =
        "select a.customer_id,a.biller_id,a.transaction_no,a.id,a.order_no,a.total,a.status,a.tax,a.discount,a.mgnt_disc_amt,a.mgnt_disc_pct,a.sub_total,a.given_amount,a.balance,a.p_type,c.name as pay_type,b.first_name,b.last_name,b.mobile,concat(d.first_name,' ',d.last_name) as biller_name,a.coupon_code,a.coupon_discount,a.redeem_points,a.redeem_value,a.loyalty_points,b.loyalty_points as cust_loyalty_points,DATE_FORMAT(a.c_ts, '%d-%m-%Y') as date,TIME_FORMAT(a.c_ts, '%H:%i:%s') as time from ps_m_order_hdr a left join ps_m_customers b on a.customer_id= b.id left join ps_m_paytype c on c.id = a.p_type left join ps_m_users d on d.id = a.biller_id where a.is_active=? and a.business_id=? and a.outlet_id=? and a.log_session_id=? order by a.id desc";
      let orders = await entityManager.query(ordersSql, [
        is_active,
        business_id,
        outlet_id,
        id,
      ]);

      var result = {
        session: session,
        orders: orders,
      };
      var data_res = {
        successful: 1,
        data: result,
        message: context.contextReq.__("Success"),
      };
      return data_res;
    }
  },
};
//all session
export const GET_ALL_TERMINALS = {
  type: new GraphQLList(terminalType),
  args: {
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    let is_active = "1";
    const { outlet_id, business_id } = args;
    return ps_m_terminal.find({
      where: { is_active, outlet_id, business_id },
    });
  },
};
