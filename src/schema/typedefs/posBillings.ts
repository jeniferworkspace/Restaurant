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

export const posBillings = new GraphQLObjectType({
  name: "posBillings",
  fields: () => ({
    id: { type: GraphQLID },
    prod_name: { type: GraphQLString },
    brand_name: { type: GraphQLString },
    variation: { type: GraphQLString },
    addon: { type: GraphQLString },
    is_favorite: { type: GraphQLString },
    is_taxable: { type: GraphQLString },
    price: { type: GraphQLFloat },
    product_img: { type: GraphQLString },
    cat_id: { type: GraphQLID },
    disc_amount: { type: GraphQLFloat },
    from_scale: { type: GraphQLString },
    available_qty: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  }),
});

export const posBillingVariation = new GraphQLObjectType({
  name: "posBillingsVariation",
  fields: () => ({
    id: { type: GraphQLID },
    variation_name: { type: GraphQLString },
    p_hdr_id: { type: GraphQLID },
    sku: { type: GraphQLString },
    barcode: { type: GraphQLString },
    price: { type: GraphQLFloat },
    product_img: { type: GraphQLString },
    quantity: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  }),
});
