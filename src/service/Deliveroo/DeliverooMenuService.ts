import { DeliverooAuth } from "./DeliverooAuthService";
import { DELIVEROO_CONFIG } from "../../config/aggregatorIntegrationConfig";

export class DeliverooMenuService {
  private auth: DeliverooAuth;

  constructor() {
    this.auth = new DeliverooAuth();
  }

  async uploadMenuToDeliveroo(menuData: any) {
    try {
      const response = await this.auth.makeAuthenticatedRequest(
        "PUT",
        `/menu/v1/brands/${DELIVEROO_CONFIG.brandId}/menus/${menuData.name}`,
        menuData
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error uploading menu:",
        error.response?.data || error.message
      );
      throw error;
    }
  }

  async updateItemAvailability(
    menuId: string,
    itemId: string,
    isAvailable: boolean
  ) {
    try {
      const unavailabilityData = {
        item_unavailabilities: [
          {
            item_id: itemId,
            unavailable: !isAvailable,
            reason: isAvailable ? null : "OUT_OF_STOCK",
          },
        ],
      };

      const response = await this.auth.makeAuthenticatedRequest(
        "PUT",
        `/v1/brands/${DELIVEROO_CONFIG.brandId}/menus/${menuId}/item-unavailabilities/${DELIVEROO_CONFIG.siteId}`,
        unavailabilityData
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error updating item availability:",
        error.response?.data || error.message
      );
      throw error;
    }
  }
}
