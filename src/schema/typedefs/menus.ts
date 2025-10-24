/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { GraphQLObjectType, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");

export const menusType = new GraphQLObjectType({
  name: "menus",
  fields: () => ({
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    display_as: { type: GraphQLString },
    parent_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  }),
});
