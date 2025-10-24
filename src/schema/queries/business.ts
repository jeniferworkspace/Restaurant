/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { ps_m_business } from "../../entities/businessEntity";
import { businessType } from "../../schema/typedefs/business";
import { getManager } from "typeorm";

//list business
export const GET_ALLBUSINESS = {
  type: new GraphQLList(businessType),
  args: {
    id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id } = args;
    const entityManager = getManager();
    if (id == undefined) {
      return ps_m_business.find({
        order: {
          id: "DESC",
        },
      });
    } else {
      // return ps_m_business.find({ where: { id } });
      let outlet: any = ps_m_business.find({ where: { id } });
      try {
        // Get aggregator mappings for this outlet
        const aggregatorMappings = await entityManager.query(
          `SELECT vendor, restaurant_id, location_id, brand_id, is_active 
             FROM ps_m_aggregator_outlet_mapping 
             WHERE outlet_id = ? AND is_active = 1`,
          [id]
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
          aggregatorConfigs.length > 0 ? JSON.stringify(aggregatorConfigs) : "";
        return outlet;
      } catch (error) {
        console.error(
          `Error fetching aggregator configs for outlet ${outlet.id}:`,
          error
        );
        outlet.aggregator_configs = "";
      }
    }
  },
};
