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

export const mealcomboType = new GraphQLObjectType({
  name: "mealcombo",
  fields: () => ({
    id: { type: GraphQLID },
    combo_name: { type: GraphQLString },
    item_type: { type: GraphQLString },
    combo_img: { type: GraphQLString },
    combo_id: { type: GraphQLID },
    product_id: { type: GraphQLID },
    price: { type: GraphQLFloat },
    saving_price: { type: GraphQLFloat },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  }),
});
