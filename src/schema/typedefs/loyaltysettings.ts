/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021 
 */
import { GraphQLObjectType, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");


export const loyaltysettingsType = new GraphQLObjectType({
  name: "loyaltysettings",
  fields: () => ({id:{type:GraphQLID},points:{type:GraphQLID},value:{type:GraphQLID},apply_tax_after_disc:{type:GraphQLString},redemptions:{type:GraphQLID},outlet_id:{type:GraphQLID},business_id:{type:GraphQLID},is_active:{type:GraphQLString},c_ts:{type:GraphQLDate},u_ts:{type:GraphQLDate},}),
});
