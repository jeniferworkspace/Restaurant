import axios from "axios";
import { DELIVEROO_CONFIG } from "../../config/aggregatorIntegrationConfig";

export class DeliverooAuth {
  private accessToken: string | any = null;
  private tokenExpiry: number | any = null;

  async getAccessToken(): Promise<string> {
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      console.log(
        DELIVEROO_CONFIG.authUrl,
        {
          grant_type: "client_credentials",
          client_id: DELIVEROO_CONFIG.clientId,
          client_secret: DELIVEROO_CONFIG.clientSecret,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
        "---------------accesssstokennnnnnnnnnnnnnnnnnnnn"
      );
      const response = await axios.post(
        DELIVEROO_CONFIG.authUrl,
        {
          grant_type: "client_credentials",
          client_id: DELIVEROO_CONFIG.clientId,
          client_secret: DELIVEROO_CONFIG.clientSecret,
        },
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + response.data.expires_in * 1000 - 60000;
      return this.accessToken;
    } catch (error: any) {
      console.error(
        "Error getting access token:",
        error.response?.data || error.message
      );
      throw error;
    }
  }

  async makeAuthenticatedRequest(
    method: string,
    url: string,
    data: any = null
  ) {
    const token = await this.getAccessToken();
    const config: any = {
      method,
      url: `${DELIVEROO_CONFIG.baseUrl}${url}`,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    };
    if (data) {
      config.data = data;
    }

    return axios(config);
  }
}
