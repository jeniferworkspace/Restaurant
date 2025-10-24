/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_country } from "../../entities/countryEntity";
import { MessageType } from "../typedefs/messages";

// Insert
export const CREATE_COUNTRY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    abbreviation: { type: GraphQLString },
    website_url_link: { type: GraphQLString },
    currency_name: { type: GraphQLString },
    support_email: { type: GraphQLString },
    support_mobile: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
    currency: { type: GraphQLString },
    currency_code: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const country = await ps_m_country.save(args);
    var data = {
      successful: 1,
      insertId: country.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
// Update
export const UPDATE_COUNTRY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    abbreviation: { type: GraphQLString },
    currency_name: { type: GraphQLString },
    website_url_link: { type: GraphQLString },
    support_email: { type: GraphQLString },
    support_mobile: { type: GraphQLString },
    currency: { type: GraphQLString },
    currency_code: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  },
  async resolve(parent: any, args: any, context: any) {
    const {
      name,
      abbreviation,
      website_url_link,
      support_email,
      support_mobile,
      currency_code,
      currency,
      currency_name,
    } = args;
    const { id } = args;
    const fineone = await ps_m_country.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      await ps_m_country.update(
        { id },
        {
          name,
          abbreviation,
          website_url_link,
          support_email,
          support_mobile,
          currency,
          currency_code,
          currency_name,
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
export const DELETE_COUNTRY = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_country.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
