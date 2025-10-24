import { DeliverooAuth } from "./DeliverooAuthService";

export class DeliverooSiteBrandService {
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
      console.error("Error get brand id for a site:", error);
      throw error;
    }
  }
}
