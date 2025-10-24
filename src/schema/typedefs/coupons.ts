/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import {
  GraphQLObjectType,
  GraphQLID,
  GraphQLString,
  GraphQLFloat,
} from "graphql";
var GraphQLDate = require("graphql-date");

export const couponsType = new GraphQLObjectType({
  name: "coupons",
  fields: () => ({
    id: { type: GraphQLID },
    coupon_name: { type: GraphQLString },
    coupon_code: { type: GraphQLString },
    valid_from: { type: GraphQLString },
    valid_till: { type: GraphQLString },
    disc_type_id: { type: GraphQLID },
    disc_value: { type: GraphQLFloat },
    apply_tax_after_disc: { type: GraphQLString },
    status: { type: GraphQLString },
    redemptions: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  }),
});
