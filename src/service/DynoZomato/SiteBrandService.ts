import { Auth } from "./AuthService";

export class ZomatoSiteBrandService {
  private auth: Auth;

  constructor() {
    this.auth = new Auth();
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
        error.response.data || error.message
      );
      throw error;
    }
  }
}
