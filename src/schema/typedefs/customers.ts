/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>,  Auto Generated Code August 2021
 */
import {
  GraphQLObjectType,
  GraphQLID,
  GraphQLString,
  GraphQLFloat,
} from "graphql";
var GraphQLDate = require("graphql-date");

export const customersType = new GraphQLObjectType({
  name: "customers",
  fields: () => ({
    id: { type: GraphQLID },
    first_name: { type: GraphQLString },
    last_name: { type: GraphQLString },
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    mobile2: { type: GraphQLString },
    profile_img: { type: GraphQLString },
    dob: { type: GraphQLString },
    address1: { type: GraphQLString },
    address2: { type: GraphQLString },
    address3: { type: GraphQLString },
    area: { type: GraphQLString },
    zipcode: { type: GraphQLString },
    tax_no: { type: GraphQLString },
    // store_name: { type: GraphQLString },
    anniversaary: { type: GraphQLString },
    country: { type: GraphQLString },
    is_online_customer: { type: GraphQLString },
    is_supplier: { type: GraphQLString },
    state: { type: GraphQLString },
    is_favorite: { type: GraphQLString },
    do_not_disturb: { type: GraphQLString },
    delivery_charge: { type: GraphQLFloat },
    is_active: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    loyalty_points: { type: GraphQLID },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  }),
});
