/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { GraphQLObjectType, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");

export const ticketsType = new GraphQLObjectType({
  name: "tickets",
  fields: () => ({
    id: { type: GraphQLID },
    title: { type: GraphQLString },
    description: { type: GraphQLString },
    comments: { type: GraphQLString },
    screen_name: { type: GraphQLString },
    assigned_to: { type: GraphQLID },
    created_by: { type: GraphQLID },
    status: { type: GraphQLString },
    priority: { type: GraphQLString },
    serverity: { type: GraphQLString },
    profile_img: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  }),
});
