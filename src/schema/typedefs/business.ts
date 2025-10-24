/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import {
  GraphQLObjectType,
  GraphQLID,
  GraphQLString,
  GraphQLList,
} from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_businesstype } from "../../entities/businesstypeEntity";
import { businesstypeType } from "../../schema/typedefs/businesstype";
import { businessOutletType } from "../../schema/typedefs/outlet_type";
import { ps_m_outlet } from "../../entities/outletEntity";
import { getManager } from "typeorm";

export const businessType = new GraphQLObjectType({
  name: "business",
  fields: () => ({
    id: { type: GraphQLID },
    business_name: { type: GraphQLString },
    display_as: { type: GraphQLString },
    business_owner: { type: GraphQLString },
    business_img: { type: GraphQLString },
    mobile: { type: GraphQLString },
    email: { type: GraphQLString },
    description: { type: GraphQLString },
    b_t_id: { type: GraphQLID },
    business_store: { type: GraphQLString },
    businesstype: {
      type: businesstypeType,
      async resolve(parent: any, args: any, context: any) {
        const { b_t_id } = parent;
        return ps_m_businesstype.findOne({ where: { id: b_t_id } });
      },
    },
    outlet: {
      type: new GraphQLList(businessOutletType),
      async resolve(parent: any, args: any, context: any) {
        const { id } = parent;
        let outlets: any = [];
        const entityManager = getManager();
        var sessionObj = context.contextReq.locals.jwtPayload;
        if (sessionObj.is_business_admin == "0") {
          outlets = await ps_m_outlet.find({
            where: { id: sessionObj.outlet_id, is_active: "1" },
          });
        } else if (sessionObj.is_business_admin == "1") {
          outlets = await ps_m_outlet.find({
            where: { business_id: id, is_active: "1" },
          });
        } else if (sessionObj.is_business_admin == undefined) {
          outlets = await ps_m_outlet.find({
            where: { business_id: id, is_active: "1" },
          });
        } else {
          outlets = await ps_m_outlet.find({
            where: { business_id: id, is_active: "1" },
          });
        }
        for (let outlet of outlets) {
          try {
            // Get aggregator mappings for this outlet
            const aggregatorMappings = await entityManager.query(
              `SELECT vendor, restaurant_id, location_id, brand_id, is_active 
             FROM ps_m_aggregator_outlet_mapping 
             WHERE outlet_id = ? AND is_active = 1`,
              [outlet.id]
            );

            // Format aggregator configs to match frontend payload structure
            const aggregatorConfigs = aggregatorMappings.map((mapping: any) => {
              const config: any = {
                vendor: mapping.vendor,
                restaurant_id: mapping.restaurant_id || "",
                is_active: mapping.is_active === 1,
              };

              // Add vendor-specific fields
              if (mapping.vendor.toLowerCase() === "deliveroo") {
                config.location_id = mapping.location_id || "";
                config.brand_id = mapping.brand_id || "";
                // brand_id is automatically fetched, so we don't need to include it in the config
              }
              // Add other vendor-specific fields as needed
              // else if (mapping.vendor.toLowerCase() === 'ubereats') {
              //   config.store_id = mapping.location_id || "";
              // }

              return config;
            });

            // Add aggregator_configs as JSON string to match insert/update format
            outlet.aggregator_configs =
              aggregatorConfigs.length > 0
                ? JSON.stringify(aggregatorConfigs)
                : "";
          } catch (error) {
            console.error(
              `Error fetching aggregator configs for outlet ${outlet.id}:`,
              error
            );
            outlet.aggregator_configs = "";
          }
        }
        return outlets;
      },
    },
    is_active: { type: GraphQLString },
    is_restro_bar: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
  }),
});
