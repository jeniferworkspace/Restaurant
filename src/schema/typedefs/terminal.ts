/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { GraphQLObjectType, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");

export const terminalType = new GraphQLObjectType({
  name: "terminal",
  fields: () => ({
    id: { type: GraphQLID },
    terminal_name: { type: GraphQLString },
    udid: { type: GraphQLString },
    printer_data: { type: GraphQLString },
    is_active: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    apply_opening_cash: { type: GraphQLString },
    open_amount: { type: GraphQLID },
    max_order_no: { type: GraphQLID },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  }),
});
