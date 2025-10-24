/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { ps_m_outlettime } from "../../entities/outletTimeEntity";
import { outletTimeType } from "../typedefs/outletTime";

//outlet time list
export const GET_ALL_OUTLETTIME = {
  type: new GraphQLList(outletTimeType),
  args: {
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { outlet_id, business_id } = args;
    return ps_m_outlettime.find({ where: { outlet_id, business_id } });
  },
};
