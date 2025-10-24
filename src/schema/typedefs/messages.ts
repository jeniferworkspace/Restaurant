/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, August 2021
 */
import {
  GraphQLObjectType,
  GraphQLID,
  GraphQLString,
  GraphQLBoolean,
} from "graphql";
const { GraphQLJSON } = require("graphql-type-json");

export const MessageType = new GraphQLObjectType({
  name: "message",
  fields: () => ({
    successful: { type: GraphQLBoolean },
    insertId: { type: GraphQLID },
    totalRecords: { type: GraphQLID },
    message: { type: GraphQLJSON },
    data: { type: GraphQLJSON },
    status: { type: GraphQLString },
  }),
});
