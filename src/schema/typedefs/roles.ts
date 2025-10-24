/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { GraphQLObjectType, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");

export const rolesType = new GraphQLObjectType({
  name: "roles",
  fields: () => ({
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    display_as: { type: GraphQLString },
    description: { type: GraphQLString },
    is_active: { type: GraphQLString },
    allow_pos: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  }),
});
