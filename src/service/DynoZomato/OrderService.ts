import { Auth } from "./AuthService";

export class ZomatoOrderService {
  private auth: Auth;

  constructor() {
    this.auth = new Auth();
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

  async orderConfirmationStatus(orderId: string, param: any, status: string) {
    try {
      let endpoint: string,
        data: any,
        queryParams: string = "";

      switch (status) {
        case "accepted":
          endpoint = `/api/v1/zomato/orders/accept_order`;
          const acceptParams = new URLSearchParams({
            order_id: orderId,
            delivery_time: param.delivery_time || "30", // default delivery time
          });
          queryParams = `?${acceptParams.toString()}`;
          break;

        case "rejected":
          endpoint = `/api/v1/zomato/orders/reject`;
          const rejectParams = new URLSearchParams({
            // restaurant_id: param.restaurant_id || "123",
            order_id: orderId,
          });
          queryParams = `?${rejectParams.toString()}`;
          break;

        case "prep-stage":
          endpoint = `/api/v1/zomato/orders/mark_ready`;
          const prepParams = new URLSearchParams({
            order_id: orderId,
          });
          queryParams = `?${prepParams.toString()}`;
          break;

        default:
          throw new Error(`Unknown status: ${status}`);
      }
      const response = await this.auth.makeAuthenticatedRequest(
        "POST",
        endpoint + queryParams,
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
}
