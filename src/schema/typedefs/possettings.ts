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

export const possettingsType = new GraphQLObjectType({
  name: "possettings",
  fields: () => ({
    id: { type: GraphQLID },
    transaction_name: { type: GraphQLString },
    amount: { type: GraphQLFloat },
    type: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    biller_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    is_all_day: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  }),
});
