import { getManager } from "typeorm";
import * as geolib from "geolib";
import { error } from "console";
import { throttle } from "underscore";

export class OnlineOrderPickupDeliver {
  /**
   * Save delivery charge configuration
   */
  saveDeliveryChargeConfig = (params: any) => {
    const entityManager = getManager();
    // Check if configuration already exists for this business/outlet
    return this.getDeliveryChargeConfig(params).then((results) => {
      const args: any = {
        business_id: params.business_id,
        outlet_id: params.outlet_id,
        restaurant_postcode: params.restaurant_postcode,
        restaurant_latitude: params.restaurant_latitude,
        restaurant_longitude: params.restaurant_longitude,
        delivery_charge_config: params.delivery_charge_config,
        default_delivery_charge: params.default_delivery_charge || 0.0,
        order_deliver_options: params.order_deliver_options,
        enable_order_now_redirect: params.enable_order_now_redirect,
        pickup_delivery_slot_interval: params.pickup_delivery_slot_interval,
      };

      // If configuration exists, update it
      if (results && results.length > 0) {
        const configId = results[0].id;
        let sql = "UPDATE ps_m_delivery_charge_config SET ? WHERE id=?";
        return entityManager.query(sql, [args, configId]);
      }
      // Otherwise, insert new configuration
      else {
        let sql = "INSERT INTO ps_m_delivery_charge_config SET ?";
        return entityManager.query(sql, [args]);
      }
    });
  };

  /**
   * Get delivery charge configuration for a business/outlet
   */
  getDeliveryChargeConfig = (params: any) => {
    const entityManager = getManager();
    let sql =
      "SELECT * FROM ps_m_delivery_charge_config WHERE business_id=? AND outlet_id=?";
    return entityManager.query(sql, [params.business_id, params.outlet_id]);
  };

  /**
   * insert address by postcode
   */
  insertAddressLookup = async (params: any) => {
    try {
      const entityManager = getManager();
      await entityManager
        .query(
          "INSERT INTO ps_m_postcode_addresses (address_id, url, line_1, line_2, line_3, town_or_city, country, postcode) VALUES ? ON DUPLICATE KEY UPDATE url=VALUES(url), line_1=VALUES(line_1), line_2=VALUES(line_2), line_3=VALUES(line_3), town_or_city=VALUES(town_or_city), country=VALUES(country)",
          [
            params.map((item: any) => {
              let address = item.address.split(",");
              return [
                item.id,
                item.url,
                address[0],
                address[1],
                address[2],
                address[3],
                address[4],
                address[5].replace(" ", ""),
              ];
            }),
          ]
        )
        .then((address_result) => {
          return true;
        })
        .catch((error) => {
          console.log(error);
          return false;
        });
    } catch (error) {
      console.log(error);
      return false;
    }
  };
  /**
   * Get group of addresses by postcode
   */
  getAddressLookup = async (params: any) => {
    const entityManager = getManager();
    let sql = `SELECT pa.address_id as id, pa.url, pa.postcode, CONCAT_WS(', ', pa.line_1, pa.line_2, pa.line_3, pa.town_or_city, pa.country, pa.postcode) AS address FROM ps_m_postcode_addresses pa WHERE pa.is_active = '1' AND pa.postcode = '${params}'`;
    return await entityManager.query(sql, [params]);
  };

  /**
   * Calculate delivery charge based on customer location
   */
  calculateDeliveryCharge = (params: any) => {
    // First, get the delivery charge config
    return this.getDeliveryChargeConfig(params).then((results) => {
      if (!results || results.length === 0) {
        throw new Error("Delivery charge configuration not found");
      }
      const config = results[0];
      // Parse delivery charge config
      const deliveryChargeConfig = JSON.parse(config.delivery_charge_config);
      const defaultDeliveryCharge = config.default_delivery_charge;

      // Calculate distance in meters
      const distanceInMeters = geolib.getDistance(
        {
          latitude: config.restaurant_latitude,
          longitude: config.restaurant_longitude,
        },
        {
          latitude: params.customer_latitude,
          longitude: params.customer_longitude,
        }
      );

      // Convert to miles
      const distanceInMiles = distanceInMeters * 0.000621371;
      const roundedDistance = Math.round(distanceInMiles * 100) / 100;

      // Determine delivery charge based on distance
      let deliveryCharge = defaultDeliveryCharge;
      let is_delivery_available = false;
      for (const tier of deliveryChargeConfig) {
        if (roundedDistance <= tier.min_miles) {
          deliveryCharge = tier.delivery_charge;
          is_delivery_available = true;
          break;
        }
      }

      // Return the result
      return {
        customer_postcode: params.customer_postcode,
        restaurant_postcode: config.restaurant_postcode,
        distance_miles: roundedDistance,
        delivery_charge: deliveryCharge,
        is_delivery_available,
      };
    });
  };
}
