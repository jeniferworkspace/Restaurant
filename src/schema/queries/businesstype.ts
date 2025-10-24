/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { ps_m_businesstype } from "../../entities/businesstypeEntity";
import { businesstypeType } from "../../schema/typedefs/businesstype";

// list business type
export const GET_ALLBUSINESSTYPE = {
  type: new GraphQLList(businesstypeType),
  args: {
    id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id } = args;
    if (id == undefined) {
      return ps_m_businesstype.find({ where: { is_active: "1" } });
    } else {
      return ps_m_businesstype.find({ where: { id } });
    }
  },
};
