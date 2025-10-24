/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { ps_m_paytype } from "../../entities/paytypeEntity";
import { paytypeType } from "../../schema/typedefs/paytype";

//payment types
export const GET_ALLPAYTYPE = {
  type: new GraphQLList(paytypeType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, outlet_id, business_id } = args;
    let is_active = "1";
    try {
      if (id === undefined) {
        return await ps_m_paytype.find({
          where: { is_active, outlet_id, business_id }, // Conditions for filtering
          order: { order_by: "ASC" }, // Order by 'order_by' column in ascending order
        });
      } else {
        return await ps_m_paytype.find({
          where: { id }, // Filter by 'id'
        });
      }
    } catch (error) {
      console.error("Error fetching pay types:", error);
      throw new Error("Failed to fetch pay types. Please try again later.");
    }
  },
};
