import { DeliverooAuth } from "./DeliverooAuthService";
import { DELIVEROO_CONFIG } from "../../config/aggregatorIntegrationConfig";

export class DeliverooOrderService {
  private auth: DeliverooAuth;

  constructor() {
    this.auth = new DeliverooAuth();
  }

  async getOrder(orderId: string) {
    try {
      const response = await this.auth.makeAuthenticatedRequest(
        "GET",
        `/v2/orders/${orderId}`
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error getting order:",
        error.response.data || error.message
      );
      throw error;
    }
  }

  async getOrders(params: any = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      const response = await this.auth.makeAuthenticatedRequest(
        "GET",
        `/v2/orders${queryString ? "?" + queryString : ""}`
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error getting orders:",
        error.response.data || error.message
      );
      throw error;
    }
  }

  async updateOrderStatus(orderId: string, param: any, status: string) {
    try {
      let endpoint: string, data: any;

      switch (status) {
        case "ACCEPTED":
          /*  endpoint = `/v2/orders/${orderId}/sync-status`;
          data = {
            status: "ACCEPTED",
            estimated_prep_time_minutes: estimatedPrepTime,
          }; */
          endpoint = `/order/v1/orders/${orderId}/sync-status`;
          data = {
            occurred_at: "2021-01-11T19:33:00Z",
            status: "succeeded",
            reason: "",
            notes: "",
          };
          break;
        case "prep-stage":
          endpoint = `/order/v1/orders/${orderId}/prep_stage`;
          data = {
            occurred_at: param.occurred_at,
            delay: param.delay,
            stage: param.prep_stage, //in_kitchen,ready_for_collection,ready_for_collection_soon,collected
          };
          break;
        default:
          throw new Error(`Unknown status: ${status}`);
      }

      const response = await this.auth.makeAuthenticatedRequest(
        "POST",
        endpoint,
        data
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error updating order status:",
        error.response.data || error.message
      );
      throw error;
    }
  }

  async orderConfirmation(data: any) {
    try {
      const response = await this.auth.makeAuthenticatedRequest(
        "PATCH",
        `/order/v1/orders/${data.orderId}`,
        {
          status: data.status, //"confirmed,accepted,rejected",
          reject_reason: data.reject_reason, //closing_early,busy,ingredient_unavailable,other
          notes: data.notes,
        }
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error cancelling order:",
        error.response.data || error.message
      );
      // throw error;
    }
  }

  async syncOrderStatus(data: any) {
    try {
      const response = await this.auth.makeAuthenticatedRequest(
        "POST",
        `/order/v1/orders/${data.order_id}/sync_status/`, // Note: correct endpoint with trailing slash
        {
          status: data.status,
          reason: data.reason || "",
          notes: data.notes || "",
          occurred_at: data.occurred_at || new Date().toISOString(),
        }
      );
      console.log(
        `Sync status response for order ${data.order_id}:`,
        response.data
      );
      return response.data;
    } catch (error: any) {
      console.error(
        "Error syncing order status:",
        error.response.data || error.message
      );
      // throw error;
    }
  }
}
