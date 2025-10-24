/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { ps_m_addon } from "../../entities/addonEntity";
import { addonType } from "../../schema/typedefs/addon";

//list addon
export const GET_ALLADDON = {
  type: new GraphQLList(addonType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, outlet_id, business_id } = args;
    let is_active = "1";
    if (id == undefined) {
      return ps_m_addon.find({
        where: { is_active, outlet_id, business_id },
      });
    } else {
      return ps_m_addon.find({ where: { id } });
    }
  },
};
