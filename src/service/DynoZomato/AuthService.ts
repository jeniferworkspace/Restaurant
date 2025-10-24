import axios from "axios";
import { DYNO_ZOMATO_CONFIG } from "../../config/aggregatorIntegrationConfig";

export class Auth {
  async makeAuthenticatedRequest(
    method: string,
    url: string,
    data: any = null
  ) {
    const config: any = {
      method,
      url: `${DYNO_ZOMATO_CONFIG.baseUrl}${url}`,
      headers: {
        "Content-Type": "application/json",
      },
    };
    if (data) {
      config.data = data;
    }

    return axios(config);
  }
}
