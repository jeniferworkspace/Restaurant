/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID, GraphQLString } from "graphql";
import { ps_m_cash_denominations } from "../../entities/denominationsEntity";
import { denominationsType } from "../../schema/typedefs/denominations";

//list denominations
export const GET_ALLDENOMINATIONS = {
  type: new GraphQLList(denominationsType),
  args: {
    id: { type: GraphQLID },
    country: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, country } = args;
    let is_active = "1";
    if (id == undefined) {
      return ps_m_cash_denominations.find({
        where: { is_active, country },
        order: {
          id: "DESC",
        },
      });
    } else {
      return ps_m_cash_denominations.find({ where: { id } });
    }
  },
};
