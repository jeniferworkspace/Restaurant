import axios, { AxiosError } from "axios";
import PaymentCardConfigModel from "../modules/PaymentCardConfigModule";
import { DOJO_CONFIG } from "../config/dojoConfig";

// const DOJO_API_URL = `${DOJO_CONFIG.baseUrl}/payment-intents`;
// const DOJO_SESSION_URL = `${DOJO_CONFIG.baseUrl}/terminal-sessions`;
// const API_KEY =
//   "sk_sandbox_PnApegNsAL54oXLBIXcfBC1lIVALaLa4T9s3pb_mh4SebNAXH915aPJpu7Q2yJl26qi8BnWEcGyZJQpk1Ux3BA";
import config from "../config/config";
import { Common } from "../modules/CommonModel";

const YOUR_DOMAIN = config.base_url;
export const createPaymentIntent = async (
  value: number,
  currencyCode: string,
  orderNumber: string,
  business_id: any,
  outlet_id: any,
  tm_id: any,
  order_id?: any,
  captureMode?: any
) => {
  try {
    const response = await axios.post(
      `${DOJO_CONFIG.baseUrl}/payment-intents`,
      // DOJO_API_URL,
      {
        captureMode: captureMode, //"Auto", // "Manual"
        amount: { value, currencyCode },
        reference: `Order-${orderNumber}`,
        paymentMethods: ["Card"],
      },
      { headers: await getHeaders(business_id, outlet_id, tm_id) }
    );
    await PaymentCardConfigModel.updateIntent(response.data.id, order_id);
    return response.data;
  } catch (err: any) {
    const error = err as AxiosError;
    if (err.response) {
      // Create a new error but preserve the important properties
      const preservedError: any = new Error(err.message);
      preservedError.response = err.response; // Preserve the response
      preservedError.code = err.code; // Preserve the axios code
      preservedError.status = err.response.status; // Add status for easy access
      preservedError.name = "AxiosError"; // Keep the name
      preservedError.err = new Error(
        JSON.stringify(error.response?.data || error.message)
      ); // Keep the name
      throw preservedError;
    } else {
      // For non-axios errors, just re-throw
      throw err;
    }
  }
};
export const signatureVerification = async (
  accepted: boolean,
  terminalSessionId: string,
  business_id: any,
  outlet_id: any,
  tm_id: any
) => {
  try {
    const response = await axios.put(
      `${DOJO_CONFIG.baseUrl}/terminal-sessions/${terminalSessionId}/signature`,
      // DOJO_API_URL,
      {
        accepted: accepted,
      },
      { headers: await getHeaders(business_id, outlet_id, tm_id) }
    );
    return response.data;
  } catch (err: any) {
    const error = err as AxiosError;
    if (err.response) {
      // Create a new error but preserve the important properties
      const preservedError: any = new Error(err.message);
      preservedError.response = err.response; // Preserve the response
      preservedError.code = err.code; // Preserve the axios code
      preservedError.status = err.response.status; // Add status for easy access
      preservedError.name = "AxiosError"; // Keep the name
      preservedError.err = preservedError.err = new Error(
        JSON.stringify(error.response?.data || error.message)
      ); // Keep the name
      throw preservedError;
    } else {
      // For non-axios errors, just re-throw
      throw err;
    }
  }
};
export const dojoPaymentLink = async (
  value: number,
  currencyCode: string,
  orderNumber: string,
  business_id: any,
  outlet_id: any,
  tm_id: any,
  order_data?: any
) => {
  try {
    const base64Payload = order_data
      ? Buffer.from(JSON.stringify(order_data)).toString("base64")
      : order_data;
    const response = await axios.post(
      `${DOJO_CONFIG.baseUrl}/payment-intents`,
      // DOJO_API_URL,
      {
        amount: { value, currencyCode },
        reference: `Order-${orderNumber}`,
        paymentMethods: ["Card"],
        config: order_data
          ? {
              redirectUrl:
                order_data.order_from == "2"
                  ? `${YOUR_DOMAIN}api/v1/qrOrderPayment/payment/success` +
                    "?data=" +
                    base64Payload
                  : `${YOUR_DOMAIN}api/v1/onlineOrder/payment/success` +
                    "?data=" +
                    base64Payload,
              failureRedirectUrl:
                order_data.order_from == "2"
                  ? `${YOUR_DOMAIN}api/v1/qrOrderPayment/payment/cancel` +
                    "?data=" +
                    base64Payload
                  : `${YOUR_DOMAIN}api/v1/onlineOrder/payment/cancel` +
                    "?data=" +
                    base64Payload,
              cancelRedirectUrl:
                order_data.order_from == "2"
                  ? `${YOUR_DOMAIN}api/v1/qrOrderPayment/payment/cancel` +
                    "?data=" +
                    base64Payload
                  : `${YOUR_DOMAIN}api/v1/onlineOrder/payment/cancel` +
                    "?data=" +
                    base64Payload,
            }
          : {},
      },
      { headers: await getHeaders(business_id, outlet_id, tm_id) }
    );
    return response.data;
  } catch (err: any) {
    if (err.response) {
      // Create a new error but preserve the important properties
      const preservedError: any = new Error(err.message);
      preservedError.response = err.response; // Preserve the response
      preservedError.code = err.code; // Preserve the axios code
      preservedError.status = err.response.status; // Add status for easy access
      preservedError.name = "AxiosError"; // Keep the name
      const error = err as AxiosError;
      preservedError.err = preservedError.err = new Error(
        JSON.stringify(error.response?.data || error.message)
      );
      throw preservedError;
    } else {
      const error = err as AxiosError;
      // For non-axios errors, just re-throw
      throw new Error(JSON.stringify(error.response?.data || error.message));
    }
  }
};

export const createTerminalSession = async (
  terminalId: string,
  paymentIntentId: string,
  business_id: any,
  outlet_id: any,
  tm_id: any
) => {
  try {
    const response = await axios.post(
      `${DOJO_CONFIG.baseUrl}/terminal-sessions`,
      // DOJO_SESSION_URL,
      {
        terminalId,
        details: {
          sale: { paymentIntentId },
          sessionType: "Sale",
        },
      },
      { headers: await getHeaders(business_id, outlet_id, tm_id) }
    );

    console.log("Terminal Session Created:", response.data);
    return response.data;
  } catch (err: any) {
    if (err.response) {
      // Create a new error but preserve the important properties
      const preservedError: any = new Error(err.message);
      preservedError.response = err.response; // Preserve the response
      preservedError.code = err.code; // Preserve the axios code
      preservedError.status = err.response.status; // Add status for easy access
      preservedError.name = "AxiosError"; // Keep the name
      const error = err as AxiosError;
      preservedError.err = preservedError.err = new Error(
        JSON.stringify(error.response?.data || error.message)
      );
      throw preservedError;
    } else {
      const error = err as AxiosError;
      // For non-axios errors, just re-throw
      console.error(
        "Error creating terminal session:",
        error.response?.data || error.message
      );
      throw new Error(JSON.stringify(error.response?.data || error.message));
    }
  }
};
export const getTerminalSession = async (
  terminalSessionId: any,
  business_id: any,
  outlet_id: any,
  tm_id: any
) => {
  try {
    const response = await axios.get(
      `${DOJO_CONFIG.baseUrl}/terminal-sessions/${terminalSessionId}`,
      {
        headers: await getHeaders(business_id, outlet_id, tm_id),
      }
    );

    return response.data;
  } catch (err: any) {
    if (err.response) {
      // Create a new error but preserve the important properties
      const preservedError: any = new Error(err.message);
      preservedError.response = err.response; // Preserve the response
      preservedError.code = err.code; // Preserve the axios code
      preservedError.status = err.response.status; // Add status for easy access
      preservedError.name = "AxiosError"; // Keep the name
      const error = err as AxiosError;
      preservedError.err = preservedError.err = new Error(
        JSON.stringify(error.response?.data || error.message)
      );
      throw preservedError;
    } else {
      const error = err as AxiosError;
      // For non-axios errors, just re-throw
      console.error(
        "Error fetching terminal session:",
        error.response?.data || error.message
      );
      throw new Error(JSON.stringify(error.response?.data || error.message));
    }
  }
};
export const cancelTerminalSession = async (
  terminalSessionId: any,
  business_id: any,
  outlet_id: any,
  tm_id: any
) => {
  try {
    const dojoConfig = await PaymentCardConfigModel.getAll(
      business_id,
      outlet_id,
      "dojo"
    );
    if (dojoConfig.length === 0) {
      console.error("Dojo config not found");
      return { success: false, message: "Dojo config not found" };
    }

    const response = await axios.put(
      `${DOJO_CONFIG.baseUrl}/terminal-sessions/${terminalSessionId}/cancel`,
      {},
      { headers: await getHeaders(business_id, outlet_id, tm_id) }
    );

    return response.data;
  } catch (err: any) {
    if (err.response) {
      // Create a new error but preserve the important properties
      const preservedError: any = new Error(err.message);
      preservedError.response = err.response; // Preserve the response
      preservedError.code = err.code; // Preserve the axios code
      preservedError.status = err.response.status; // Add status for easy access
      preservedError.name = "AxiosError"; // Keep the name
      const error = err as AxiosError;
      preservedError.err = preservedError.err = new Error(
        JSON.stringify(error.response?.data || error.message)
      );
      throw preservedError;
    } else {
      const error = err as AxiosError;
      console.error(
        "Error fetching terminal session:",
        error.response?.data || error.message
      );
      throw new Error(JSON.stringify(error.response?.data || error.message));
    }
  }
};
export const createUnlinkedRefundSession = async (
  terminalId: string,
  value: number,
  currencyCode: string,
  business_id: any,
  outlet_id: any,
  tm_id: any
) => {
  try {
    if (!terminalId || !value || !currencyCode) {
      throw new Error(
        "Missing required parameters: terminalId, value, or currencyCode."
      );
    }

    const response = await axios.post(
      `${DOJO_CONFIG.baseUrl}/terminal-sessions`,
      // DOJO_SESSION_URL,
      {
        terminalId,
        details: {
          unlinkedRefund: {
            amount: { value, currencyCode },
          },
          sessionType: "UnlinkedRefund",
        },
      },
      { headers: await getHeaders(business_id, outlet_id, tm_id) }
    );

    console.log("Unlinked Refund Session Created:", response.data);
    return response.data;
  } catch (err: any) {
    if (err.response) {
      // Create a new error but preserve the important properties
      const preservedError: any = new Error(err.message);
      preservedError.response = err.response; // Preserve the response
      preservedError.code = err.code; // Preserve the axios code
      preservedError.status = err.response.status; // Add status for easy access
      preservedError.name = "AxiosError"; // Keep the name
      const error = err as AxiosError;
      preservedError.err = preservedError.err = new Error(
        JSON.stringify(error.response?.data || error.message)
      );
      throw preservedError;
    } else {
      const error = err as AxiosError;
      console.error(
        "Error creating Unlinked Refund session:",
        error.response?.data || error.message
      );
      throw new Error(JSON.stringify(error.response?.data || error.message));
    }
  }
};
export const getPaymentIntent = async (
  paymentIntentId: string,
  business_id: any,
  outlet_id: any,
  tm_id: any
) => {
  try {
    const response = await axios.get(
      `${DOJO_CONFIG.baseUrl}/payment-intents/${paymentIntentId}`,
      {
        headers: await getHeaders(business_id, outlet_id, tm_id),
      }
    );

    return response.data;
  } catch (error: any) {
    if (error.response) {
      // Create a new error but preserve the important properties
      const preservedError: any = new Error(error.message);
      preservedError.response = error.response; // Preserve the response
      preservedError.code = error.code; // Preserve the axios code
      preservedError.status = error.response.status; // Add status for easy access
      preservedError.name = "AxiosError"; // Keep the name
      const error1 = error as AxiosError;
      preservedError.err = preservedError.err = new Error(
        JSON.stringify(error1.response?.data || error1.message)
      );
      throw preservedError;
    } else {
      console.error(
        "Error fetching payment intent:",
        error.response?.data || error.message
      );
      throw new Error(JSON.stringify(error.response?.data || error.message));
    }
  }
};
export const cancelPaymentIntent = async (
  paymentIntentId: string,
  business_id: any,
  outlet_id: any,
  tm_id: any
) => {
  try {
    const response = await axios.delete(
      `${DOJO_CONFIG.baseUrl}/payment-intents/${paymentIntentId}`,
      {
        headers: await getHeaders(business_id, outlet_id, tm_id),
      }
    );

    return response.data;
  } catch (err: any) {
    if (err.response) {
      // Create a new error but preserve the important properties
      const preservedError: any = new Error(err.message);
      preservedError.response = err.response; // Preserve the response
      preservedError.code = err.code; // Preserve the axios code
      preservedError.status = err.response.status; // Add status for easy access
      preservedError.name = "AxiosError"; // Keep the name
      const error = err as AxiosError;
      preservedError.err = preservedError.err = new Error(
        JSON.stringify(error.response?.data || error.message)
      );
      throw preservedError;
    } else {
      const error = err as AxiosError;
      console.error(
        " Error canceling payment intent:",
        error.response?.data || error.message
      );
      throw new Error(JSON.stringify(error.response?.data || error.message));
    }
  }
};

export const createRefundOrSaleSession = async (
  terminalId: string,
  sessionType: "UnlinkedRefund" | "MatchedRefund" | "Sale",
  paymentIntentId?: string,
  amount?: number,
  currencyCode?: string,
  business_id?: number,
  outlet_id?: number,
  order_from?: string
) => {
  try {
    const details: any = { sessionType };
    if (order_from == "1" || order_from == "2") {
      try {
        let common = new Common();
        return await axios.post(
          `https://api.dojo.tech/payment-intents/${paymentIntentId}/refunds`,
          {
            amount: amount,
            refundReason: "order return or cancel",
          },
          {
            headers: {
              ...(await getHeaders(business_id, outlet_id)),
              idempotencyKey: common.randomStringGenerator(8),
            },
          }
        );
      } catch (err: any) {
        if (err.response) {
          // Create a new error but preserve the important properties
          const preservedError: any = new Error(err.message);
          preservedError.response = err.response; // Preserve the response
          preservedError.code = err.code; // Preserve the axios code
          preservedError.status = err.response.status; // Add status for easy access
          preservedError.name = "AxiosError"; // Keep the name
          const error = err as AxiosError;
          preservedError.err = preservedError.err = new Error(
            JSON.stringify(error.response?.data || error.message)
          );
          throw preservedError;
        } else {
          console.log(err);
          throw new Error(JSON.stringify(err.response?.data || err.message));
        }
      }
    }
    if (
      sessionType === "UnlinkedRefund" &&
      amount !== undefined &&
      currencyCode
    ) {
      details.unlinkedRefund = { amount: { value: amount, currencyCode } };
    }

    if (
      sessionType === "MatchedRefund" &&
      paymentIntentId &&
      amount !== undefined &&
      currencyCode
    ) {
      details.matchedRefund = {
        paymentIntentId,
        amount: { value: amount, currencyCode },
      };
    }

    if (sessionType === "Sale" && paymentIntentId) {
      details.sale = { paymentIntentId };
    }
    const dojoConfig = await PaymentCardConfigModel.getAll(
      business_id,
      outlet_id,
      "dojo"
    );
    if (dojoConfig.length === 0) {
      console.error("Dojo config not found");
      return { success: false, message: "Dojo config not found" };
    }

    const response = await axios.post(
      `${DOJO_CONFIG.baseUrl}/terminal-sessions`,
      // DOJO_SESSION_URL,
      { terminalId, details },
      { headers: await getHeaders(business_id, outlet_id, terminalId) }
    );

    return response.data;
  } catch (err: any) {
    if (err.response) {
      // Create a new error but preserve the important properties
      const preservedError: any = new Error(err.message);
      preservedError.response = err.response; // Preserve the response
      preservedError.code = err.code; // Preserve the axios code
      preservedError.status = err.response.status; // Add status for easy access
      preservedError.name = "AxiosError"; // Keep the name
      const error = err as AxiosError;
      preservedError.err = preservedError.err = new Error(
        JSON.stringify(error.response?.data || error.message)
      );
      throw preservedError;
    } else {
      const error = err as AxiosError;
      console.error(
        `Error creating ${sessionType} session:`,
        error.response?.data || error.message
      );
      throw new Error(JSON.stringify(error.response?.data || error.message));
    }
  }
};

export const getHeaders = async (
  business_id: any,
  outlet_id: any,
  tm_id?: any
) => {
  try {
    const dojoConfig = await PaymentCardConfigModel.getAll(
      business_id,
      outlet_id,
      "dojo",
      tm_id
    );
    const headers =
      dojoConfig.length == 0
        ? {}
        : {
            "Content-Type": "application/json",
            Authorization: `Basic ${DOJO_CONFIG.authorization}`,
            Version: dojoConfig[0].version,
            "software-house-id": "SH660H38", //dojoConfig[0].software_house_id,
            "reseller-id": "SH660H38", //dojoConfig[0].reseller_id,
          };
    if (dojoConfig.length == 0) {
      throw new Error(JSON.stringify("Dojo config not found"));
    } else {
      return headers;
    }
  } catch (error) {
    console.log(error);
    throw error;
  }
};
