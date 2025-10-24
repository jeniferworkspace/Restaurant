/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { GraphQLObjectType, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_business } from "../../entities/businessEntity";
import { businessType } from "../../schema/typedefs/business";
import { ps_m_country } from "../../entities/countryEntity";
import { countryType } from "../../schema/typedefs/country";
import { usersType } from "../../schema/typedefs/users";
import { ps_m_users } from "../../entities/usersEntity";
export const outletType: any = new GraphQLObjectType({
  name: "outlet",
  fields: () => ({
    id: { type: GraphQLID },
    business_name: { type: GraphQLString },
    display_as: { type: GraphQLString },
    contact_name: { type: GraphQLString },
    mobile: { type: GraphQLString },
    vat_no: { type: GraphQLString },
    email: { type: GraphQLString },
    business_email: { type: GraphQLString },
    business_mobile: { type: GraphQLString },
    role: { type: GraphQLString },
    outlet_img: { type: GraphQLString },
    business_id: { type: GraphQLID },
    website_url: { type: GraphQLString },
    website_logo: { type: GraphQLString },
    custom_domain: { type: GraphQLString },
    publish_website: { type: GraphQLString },
    enable_online_order: { type: GraphQLString },
    outlet_reg_id: { type: GraphQLString },
    allow_billing: { type: GraphQLString },
    aggregator_configs: { type: GraphQLString },
    business: {
      type: businessType,
      async resolve(parent: any, args: any, context: any) {
        const { business_id } = parent;
        return ps_m_business.findOne({ where: { id: business_id } });
      },
    },
    address: { type: GraphQLString },
    address_one: { type: GraphQLString },
    city: { type: GraphQLString },
    zipcode: { type: GraphQLString },
    country_id: { type: GraphQLID },
    country: {
      type: countryType,
      async resolve(parent: any, args: any, context: any) {
        const { country_id } = parent;
        return ps_m_country.findOne({ where: { id: country_id } });
      },
    },
    licence_period: { type: GraphQLString },
    licence_type: { type: GraphQLString },
    subscription_no: { type: GraphQLString },
    start: { type: GraphQLString },
    end: { type: GraphQLString },
    product_price: { type: GraphQLString },
    total_price: { type: GraphQLString },
    gst: { type: GraphQLString },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
    type: { type: GraphQLString },
    new_menus: { type: GraphQLString },
    last_order_date: { type: GraphQLDate },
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
