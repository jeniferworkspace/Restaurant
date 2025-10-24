/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { GraphQLObjectType, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");

export const countryType = new GraphQLObjectType({
  name: "country",
  fields: () => ({
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    abbreviation: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
    website_url_link: { type: GraphQLString },
    support_mobile: { type: GraphQLString },
    support_email: { type: GraphQLString },
    currency: { type: GraphQLString },
    currency_code: { type: GraphQLString },
    currency_name: { type: GraphQLString },
  }),
});
