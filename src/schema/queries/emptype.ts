/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { ps_m_emptype } from "../../entities/emptypeEntity";
import { emptypeType } from "../../schema/typedefs/emptype";

//eployee type
export const GET_ALLEMPTYPE = {
  type: new GraphQLList(emptypeType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, outlet_id, business_id } = args;
    let is_active = "1";
    if (id == undefined) {
      return ps_m_emptype.find({
        where: { is_active, outlet_id, business_id },
      });
    } else {
      return ps_m_emptype.find({ where: { id } });
    }
  },
};
