/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { ps_m_disctype } from "../../entities/disctypeEntity";
import { disctypeType } from "../../schema/typedefs/disctype";

//list disctype
export const GET_ALLDISCTYPE = {
  type: new GraphQLList(disctypeType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, outlet_id, business_id } = args;
    let is_active = "1";
    if (id == undefined) {
      return ps_m_disctype.find({
        where: { is_active, outlet_id, business_id },
      });
    } else {
      return ps_m_disctype.find({ where: { id } });
    }
  },
};
