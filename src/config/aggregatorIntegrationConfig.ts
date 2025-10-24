// Deliveroo
export const DELIVEROO_CONFIG = {
  baseUrl:
    process.env.DELIVEROO_BASE_URL ||
    "https://api-sandbox.developers.deliveroo.com",
  authUrl:
    process.env.DELIVEROO_AUTH_URL ||
    "https://auth-sandbox.developers.deliveroo.com/oauth2/token",
  clientId: process.env.DELIVEROO_CLIENT_ID || "be6iel98b49brau7lla6j7e62",
  clientSecret:
    process.env.DELIVEROO_CLIENT_SECRET ||
    "19bdd1iu0cuvko46f12pbtg5cvg5n2vdudqlk7g41030b6ep66sm",
  brandId:
    process.env.DELIVEROO_BRAND_ID || "e3a58abe-28ba-49ea-87ad-d793f96413fa",
  siteId:
    process.env.DELIVEROO_SITE_ID || "0d87a383-53ea-495e-bc89-8b06a5602a78", //712360
  webhookSecret:
    process.env.DELIVEROO_WEBHOOK_SECRET ||
    "OSQagtXodfqhkkMB2sIpOGljPVzJzV4iMi-pNg0G8VpG5lnsdfdf2a6OTJ1Yvi59mT8C5Sb3T4tQ",
};
// dyno zomato
export const DYNO_ZOMATO_CONFIG = {
  baseUrl:
    process.env.ZOMATO_BASE_URL || "http://localhost:32567/api/v1/zomato",
};
