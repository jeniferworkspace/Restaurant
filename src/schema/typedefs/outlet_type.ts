/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { GraphQLObjectType, GraphQLID, GraphQLString } from "graphql";

import { ps_m_country } from "../../entities/countryEntity";
import { countryType } from "../../schema/typedefs/country";
import { usersType } from "../../schema/typedefs/users";
import { ps_m_users } from "../../entities/usersEntity";

var GraphQLDate = require("graphql-date");
export const businessOutletType: any = new GraphQLObjectType({
  name: "outletType",
  fields: () => ({
    id: { type: GraphQLID },
    business_name: { type: GraphQLString },
    display_as: { type: GraphQLString },
    contact_name: { type: GraphQLString },
    mobile: { type: GraphQLString },
    business_mobile: { type: GraphQLString },
    role: { type: GraphQLString },
    email: { type: GraphQLString },
    business_email: { type: GraphQLString },
    outlet_img: { type: GraphQLString },
    address: { type: GraphQLString },
    address_one: { type: GraphQLString },
    city: { type: GraphQLString },
    zipcode: { type: GraphQLString },
    licence_period: { type: GraphQLString },
    licence_type: { type: GraphQLString },
    subscription_no: { type: GraphQLString },
    product_price: { type: GraphQLString },
    total_price: { type: GraphQLString },
    gst: { type: GraphQLString },
    start: { type: GraphQLString },
    vat_no: { type: GraphQLString },
    end: { type: GraphQLString },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
    country_id: { type: GraphQLID },
    website_url: { type: GraphQLString },
    custom_domain: { type: GraphQLString },
    publish_website: { type: GraphQLString },
    enable_online_order: { type: GraphQLString },
    outlet_reg_id: { type: GraphQLString },
    aggregator_configs: { type: GraphQLString },
    country: {
      type: countryType,
      async resolve(parent: any, args: any, context: any) {
        const { country_id } = parent;
        return ps_m_country.findOne({ where: { id: country_id } });
      },
    },
    referred_by: { type: GraphQLID },
    referred_by_details: {
      type: usersType,
      async resolve(parent: any, args: any, context: any) {
        const { refferd_by } = parent;
        return ps_m_users.findOne({ where: { id: refferd_by } });
      },
    },
  }),
});
