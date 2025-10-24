/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID } from "graphql";
import { ps_m_outlet } from "../../entities/outletEntity";
import { outletType } from "../../schema/typedefs/outlet";
import { getManager } from "typeorm";

//outlet list
export const GET_ALLOUTLET = {
  type: new GraphQLList(outletType),
  args: {
    id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, business_id } = args;
    const entityManager = getManager();
    let is_active = "1";
    try {
      let outlets: any[] = [];

      if (business_id == 0) {
        outlets = await entityManager.query(
          "SELECT o.*, (SELECT oh.c_ts FROM ps_m_order_hdr oh WHERE oh.outlet_id = o.id ORDER BY oh.c_ts DESC LIMIT 1) AS last_order_date FROM ps_m_outlet o",
          []
        );
      } else if (id == undefined) {
        outlets = await ps_m_outlet.find({ where: { is_active, business_id } });
      } else {
        outlets = await ps_m_outlet.find({ where: { id } });
      }

      // Fetch aggregator configurations for each outlet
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
    } catch (error) {
      console.log(error);
      console.error("Error in GET_ALLOUTLET:", error);
      throw new Error("Failed to fetch outlet data");
    }
  },
};
