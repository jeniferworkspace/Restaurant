/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { GraphQLObjectType, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");

export const tableconfigType = new GraphQLObjectType({
  name: "tableconfig",
  fields: () => ({
    id: { type: GraphQLID },
    table_name: { type: GraphQLString },
    seating_capacity: { type: GraphQLID },
    waiter_name: { type: GraphQLString },
    area: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    is_ac: { type: GraphQLID },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
    status: { type: GraphQLString },
    order_id: { type: GraphQLID },
  }),
});
