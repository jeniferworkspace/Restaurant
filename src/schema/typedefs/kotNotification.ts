/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { GraphQLObjectType, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");

export const kotNotificationType = new GraphQLObjectType({
  name: "kotNotification",
  fields: () => ({
    id: { type: GraphQLID },
    audio_file_name: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  }),
});
