/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { outletTimeType } from "../typedefs/outletTime";

// Insert

export const CREATE_OUTLETTIME = {
  type: outletTimeType,
  data: [
    {
      id: { type: GraphQLID },
      day_name: { type: GraphQLString },
      is_leave: { type: GraphQLString },
      open_time: { type: GraphQLString },
      close_time: { type: GraphQLString },
      is_active: { type: GraphQLString },
      c_ts: { type: GraphQLDate },
      u_ts: { type: GraphQLDate },
    },
  ],

  async resolve(parent: any, args: any, context: any) {
    var data = {
      successful: 1,
      insertId: 1,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
