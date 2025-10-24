import { DeliverooAuth } from "./Deliveroo/DeliverooAuthService";
// import { DELIVEROO_CONFIG } from "../../config/aggregatorIntegrationConfig";
import { getManager } from "typeorm";

export class OutletAggregatorMapService {
  private auth: DeliverooAuth;

  constructor() {
    this.auth = new DeliverooAuth();
  }

  async getSiteBrandId(site_id: string) {
    try {
      const response = await this.auth.makeAuthenticatedRequest(
        "GET",
        `/site/v1/restaurant_locations/${site_id}`
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error get brand id for a site:",
        error.response?.data || error.message
      );
      throw error;
    }
  }

  // Save aggregator configurations for outlet
  saveAggregatorConfigs = async (
    outlet_id: number,
    business_id: number,
    aggregator_configs: string
  ) => {
    try {
      if (!aggregator_configs || aggregator_configs === "") {
        return { successful: 1, message: "No aggregator configs to save" };
      }

      const configs = JSON.parse(aggregator_configs);
      if (!Array.isArray(configs) || configs.length === 0) {
        return { successful: 1, message: "No valid aggregator configs" };
      }
      const entityManager = getManager();
      // Delete existing configurations
      await entityManager.query(
        "DELETE FROM ps_m_aggregator_outlet_mapping WHERE outlet_id = ?",
        [outlet_id]
      );

      // Process each configuration
      for (const config of configs) {
        await this.processAggregatorConfig(outlet_id, business_id, config);
      }

      return {
        successful: 1,
        message: "Aggregator configurations saved successfully",
      };
    } catch (error) {
      console.error("Error saving aggregator configs:", error);
      throw new Error("Failed to save aggregator configurations");
    }
  };

  // Process individual aggregator configuration
  async processAggregatorConfig(
    outlet_id: number,
    business_id: number,
    config: any
  ) {
    try {
      let brand_id = "";
      let location_id = "";
      const vendor = config.vendor.toLowerCase();

      // Handle Deliveroo site_id to brand_id mapping
      // if (vendor == "deliveroo" && config.site_id) {
      try {
        // const siteData = await this.getSiteBrandId(config.site_id);
        brand_id = config.brand_id;
        // brand_id = siteData.brand_id?.[0] || "";
        location_id = config.location_id;
      } catch (error) {
        console.error(
          `Error getting brand_id for site_id ${config.site_id}:`,
          error
        );
        // Continue with empty brand_id, but log the error
      }
      // }

      // Insert configuration
      const insertQuery = `
        INSERT INTO ps_m_aggregator_outlet_mapping 
        (outlet_id, business_id, vendor, restaurant_id, location_id, brand_id, is_active, created_at, updated_at) 
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `;
      const entityManager = getManager();
      await entityManager.query(insertQuery, [
        outlet_id,
        business_id,
        vendor,
        config.restaurant_id || "",
        location_id,
        brand_id,
        config.is_active !== false ? 1 : 0,
      ]);

      console.log(`Saved ${vendor} configuration for outlet ${outlet_id}`);
    } catch (error) {
      console.error(`Error processing ${config.vendor} configuration:`, error);
      throw error;
    }
  }
  async getOutletMappingByLocationId(location_id: string) {
    try {
      const query = `
      SELECT outlet_id, business_id, brand_id, restaurant_id 
      FROM ps_m_aggregator_outlet_mapping 
      WHERE vendor = 'deliveroo' 
        AND location_id = ? 
        AND is_active = 1
      LIMIT 1
    `;
      const entityManager = getManager();
      const result = await entityManager.query(query, [location_id]);

      if (!result || result.length === 0) {
        throw new Error(
          `No active outlet mapping found for Deliveroo location_id: ${location_id}`
        );
      }

      return result[0];
    } catch (error) {
      console.error("Error fetching outlet mapping:", error);
      throw error;
    }
  }

  async getOutletId(order_no: string, vendor: string) {
    try {
      const query = `
      SELECT outlet_id, business_id,deliveroo_display_id ,platform
      FROM ps_m_order_hdr 
      WHERE platform = 'deliveroo' 
        AND deliveroo_order_id = ?
      LIMIT 1
    `;
      const entityManager = getManager();
      const result = await entityManager.query(query, [order_no]);

      if (!result || result.length === 0) {
        throw new Error(
          `No active outlet mapping found for Deliveroo location_id: ${order_no}`
        );
      }

      return result[0];
    } catch (error) {
      console.error("Error fetching outlet mapping:", error);
      throw error;
    }
  }
}
