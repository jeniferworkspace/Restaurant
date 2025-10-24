/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLFloat, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_possettings } from "../../entities/possettingsEntity";
import { ps_m_day_closer } from "../../entities/dayCloseEntity";
import { MessageType } from "../typedefs/messages";
import { getManager, Like } from "typeorm";

//  Insert
export const CREATE_POSSETTINGS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    transaction_name: { type: GraphQLString },
    amount: { type: GraphQLFloat },
    type: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    terminal_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    biller_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    is_all_day: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { type, business_id, outlet_id, amount, is_all_day, terminal_id } =
      args;
    const entityManager = getManager();
    if (type == "Start") {
      let startSql =
        "select * from ps_m_possettings where is_active=? and DATE(c_ts) = CURDATE() and business_id=? and outlet_id=? and type=? and terminal_id=?";
      var result = await entityManager.query(startSql, [
        "1",
        business_id,
        outlet_id,
        type,
        terminal_id,
      ]);
      var apply_opening_cash = "0";
      var open_amount = "0.0";
      if (is_all_day == "1") {
        apply_opening_cash = "1";
        open_amount = amount;
      } else {
        apply_opening_cash = "0";
        open_amount = amount;
      }
      let updateTerminal =
        "update ps_m_terminal set apply_opening_cash = '" +
        apply_opening_cash +
        "',open_amount='" +
        open_amount +
        "'  where id=?";

      var teminalRes = await entityManager.query(updateTerminal, [terminal_id]);
      if (result.length > 0) {
        await ps_m_possettings.update(
          { id: result[0].id },
          {
            amount,
            is_all_day,
          }
        );
        var data = {
          successful: 1,
          insertId: result[0].id,
          message: context.contextReq.__("Inserted Successfully"),
        };
        return data;
      } else {
        const possettings = await ps_m_possettings.save(args);
        let terminal = {
          terminal_id: terminal_id,
        };
        let find = "update ps_m_possettings set? where id=?";
        var result = await entityManager.query(find, [
          terminal,
          possettings.id,
        ]);
        var data = {
          successful: 1,
          insertId: possettings.id,
          message: context.contextReq.__("Inserted Successfully"),
        };
        return data;
      }
    } else {
      const possettings = await ps_m_possettings.save(args);
      let terminal = {
        terminal_id: terminal_id,
      };
      let find = "update ps_m_possettings set? where id=?";
      var result = await entityManager.query(find, [terminal, possettings.id]);
      var data = {
        successful: 1,
        insertId: possettings.id,
        message: context.contextReq.__("Inserted Successfully"),
      };
      return data;
    }
  },
};
// Update
export const UPDATE_POSSETTINGS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    transaction_name: { type: GraphQLString },
    amount: { type: GraphQLFloat },
    type: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    biller_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const { transaction_name, amount, type } = args;
    const { id } = args;

    const fineone = await ps_m_possettings.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_possettings.update(
        { id },
        {
          transaction_name,
          amount,
          type,
        }
      );
      var data = {
        successful: 1,
        message: context.contextReq.__("Updated Successfully"),
      };
      return data;
    }
  },
};
// Delete
export const DELETE_POSSETTINGS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id } = args;
    let is_active = "0";
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_possettings.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
// Insert
export const CREATE_DAYCLOSER = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    open_cash: { type: GraphQLFloat },
    payins: { type: GraphQLFloat },
    payouts: { type: GraphQLFloat },
    cash: { type: GraphQLFloat },
    card: { type: GraphQLFloat },
    tips: { type: GraphQLFloat },
    total: { type: GraphQLFloat },
    available_cash: { type: GraphQLFloat },
    overage_shartage: { type: GraphQLFloat },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    terminal_id: { type: GraphQLID },
    biller_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
    date: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const {
      business_id,
      outlet_id,
      open_cash,
      payins,
      payouts,
      cash,
      card,
      total,
      tips,
      available_cash,
      overage_shartage,
      terminal_id,
      date,
    } = args;
    var session_terminal_id = context.contextReq.locals.jwtPayload.terminal_id;
    const entityManager = getManager();
    let find = `select * from ps_m_day_closer where is_active=? and DATE_FORMAT(date, '%Y-%m-%d')  = '${date}' and business_id=? and outlet_id=? and terminal_id=?`;
    var result = await entityManager.query(find, [
      "1",
      business_id,
      outlet_id,
      terminal_id,
    ]);
    if (result.length > 0) {
      await ps_m_day_closer.update(
        { id: result[0].id },
        {
          open_cash,
          payins,
          payouts,
          cash,
          card,
          total,
          available_cash,
          overage_shartage,
          tips,
          date,
        }
      );
      var data = {
        successful: 1,
        insertId: result[0].id,
        message: context.contextReq.__("Inserted Successfully"),
      };
      return data;
    } else {
      const possettings = await ps_m_day_closer.save(args);
      let terminal = {
        terminal_id: terminal_id,
      };
      let find = "update ps_m_day_closer set? where id=?";
      var result = await entityManager.query(find, [terminal, possettings.id]);
      var data = {
        successful: 1,
        insertId: possettings.id,
        message: context.contextReq.__("Inserted Successfully"),
      };
      return data;
    }
  },
};
