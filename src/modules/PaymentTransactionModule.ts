import { getManager } from "typeorm";
import config from "../config/config";
import { error } from "console";

const YOUR_DOMAIN = config.base_url;

export class PaymentTransactions {
  // save transaction data in each payments
  savePaymentTransaction = async (params: any) => {
    const entityManager = getManager();
    try {
      // Prepare transaction data
      const data = {
        order_id: params.order_id,
        order_no: params.order_no,
        customer_id: params.customer_id,
        customer_email: params.customer_email,
        customer_mobile: params.customer_mobile,
        payment_intent_id: params.payment_intent_id,
        charge_id: params.charge_id,
        amount: params.amount,
        unit_amount: params.unit_amount,
        paid_amount: params.paid_amount,
        refund_amount: params.refund_amount,
        payment_method: params.payment_method,
        status: params.status,
        currency: params.currency,
        payment_for: params.payment_for,
        session_id: params.session_id || null,
        session_url: params.session_url || null,
        business_id: params.business_id,
        outlet_id: params.outlet_id,
      };
      // Check if a transaction with this session_id exists
      const existingTransaction: any = await entityManager.query(
        "SELECT id FROM ps_m_transactions WHERE session_id = ?",
        [params.session_id]
      );

      if (existingTransaction && existingTransaction.length > 0) {
        // Update existing transaction
        data.payment_intent_id =
          data.payment_intent_id == null
            ? existingTransaction[0].payment_intent_id
            : data.payment_intent_id;
        let data_res: any = await entityManager.query(
          "UPDATE ps_m_transactions SET ? WHERE session_id = ?",
          [data, params.session_id]
        );
        data_res.insertId = existingTransaction[0].id;
        return data_res;
      } else {
        // Insert new transaction
        return entityManager.query("INSERT INTO ps_m_transactions SET ?", [
          data,
        ]);
      }
    } catch (error) {
      console.log(error);
      throw error;
    }
  };

  // get transaction id
  getPaymentTransaction = async (
    transactionId: any,
    params: any,
    fetch_type?: any
  ) => {
    const entityManager = getManager();
    try {
      let transaction_data;
      if (params.refund_type == "partial_amt_refundmmmmm") {
        transaction_data = await entityManager.query(
          "SELECT * FROM ps_m_transactions WHERE amount >= ? and status = ? and order_id=?",
          [params.amount, "completed", params.id]
        );
      } else if (fetch_type == "all") {
        transaction_data = await entityManager.query(
          "SELECT * FROM ps_m_transactions WHERE order_id = ?",
          [params.id]
        );
      } else if (fetch_type == "pending_due_payment") {
        //  Fetch all pending transactions for 'additional pay' by order_id
        let transaction_data = await entityManager.query(
          "SELECT * FROM ps_m_transactions WHERE status = 'pending' AND payment_for = 'additional pay' AND order_id = ? ORDER BY id DESC",
          [params.order_id]
        );
        //  Get all IDs except the first one
        let idsToFail = transaction_data.slice(1).map((t: any) => t.id);
        // Mark all except the latest as 'Failed'
        if (idsToFail.length > 0) {
          await entityManager.query(
            `UPDATE ps_m_transactions SET status = 'Failed' WHERE id IN (${idsToFail.join(
              ","
            )})`
          );
        }
        // send the latest transaction for complete due payment
        transaction_data = transaction_data[0];
        return transaction_data;
      } else {
        transaction_data = await entityManager.query(
          "SELECT * FROM ps_m_transactions WHERE id = ?",
          [transactionId]
        );
      }
      return transaction_data;
    } catch (error) {
      console.log(error);
      throw error;
    }
  };

  // refund amount for cancel orders
  refundPayment = async (stripe: any, params: any) => {
    try {
      const result = await this.getPaymentTransaction(
        params.transactionId,
        params
      );
      if (result.length > 0) {
        let refund;
        if (params.refund_type == "payment_refund") {
          refund = await stripe.refunds.create({
            payment_intent: result[0].payment_intent_id, // Use the PaymentIntent ID from the transaction
          });
          console.log("Refund successful:", refund);
        } else if (params.refund_type == "partial_amt_refund") {
          refund = await stripe.refunds.create({
            payment_intent: result[0].payment_intent_id,
            amount: Math.round(params.amount * 100), // Amount in cents
          });
          console.log("Refund successful:", refund);
        } else {
          refund = 0;
        }

        if (refund !== 0) {
          await this.savePaymentTransaction({
            ...result[0],
            refund_amount:
              params.refund_type == "partial_amt_refund"
                ? parseFloat(result[0].refund_amount) +
                  parseFloat(params.amount)
                : result[0].amount,
            status: "refunded",
          });
        }

        return {
          success: refund !== 0,
          message:
            refund !== 0
              ? "Refund successful"
              : "Something went wrong in refund payment",
          result: refund,
        };
      } else {
        return {
          success: false,
          message: "Invalid transaction id",
          result: "",
        };
      }
    } catch (error: any) {
      console.error("Refund failed:", error);
      console.error("Refund failed:", error);
      let errorMessage;
      switch (error.type) {
        case "StripeInvalidRequestError":
          switch (error.code) {
            case "charge_already_refunded":
              errorMessage = "This payment has already been refunded";
              break;
            case "refund_failed":
              errorMessage =
                "The refund failed due to an issue with the payment method";
              break;
            case "charge_expired_for_capture":
              errorMessage = "This charge can no longer be refunded (expired)";
              break;
            case "amount_too_large":
              errorMessage =
                "Refund amount exceeds the available amount to refund";
              break;
            case "resource_missing":
              errorMessage =
                "The payment cannot be found or is no longer available for refund";
              break;
            default:
              errorMessage = error.raw.message; //"Invalid request when processing refund";
          }
          break;

        case "StripeCardError":
          errorMessage = "The card was declined for this refund";
          break;

        case "StripeRateLimitError":
          errorMessage = "Too many refund requests. Please try again later";
          break;

        case "StripeAPIError":
          errorMessage =
            "Stripe API is currently having issues. Please try again later";
          break;

        case "StripeConnectionError":
          errorMessage =
            "Could not connect to Stripe. Please check your internet connection";
          break;

        case "StripeAuthenticationError":
          errorMessage =
            "Authentication with Stripe failed. Please check your API keys";
          break;

        case "StripePermissionError":
          errorMessage = "You don't have permission to issue refunds";
          break;

        default:
          errorMessage = "An unknown error occurred during refund process";
      }
      return {
        success: false,
        message: errorMessage,
        result: "",
      };
    }
  };

  // deactivate payment
  updateTransaction = async (stripe: any, params: any) => {
    try {
      const result = await this.getPaymentTransaction(
        params.transactionId,
        params,
        "all"
      );
      if (result.length > 0) {
        for (const item of result) {
          if (item.status == "completed" && item.order_id == params.id) {
            await stripe.paymentLinks.update(item.session_id, {
              active: false,
            });
          }
        }
      } else {
        return {
          success: false,
          message: "Invalid transaction id",
          result: "",
        };
      }
    } catch (error: any) {
      console.error("Refund failed:", error);
      let errorMessage;
      switch (error.type) {
        case "StripeInvalidRequestError":
          switch (error.code) {
            case "charge_already_refunded":
              errorMessage = "This payment has already been refunded";
              break;
            case "refund_failed":
              errorMessage =
                "The refund failed due to an issue with the payment method";
              break;
            case "charge_expired_for_capture":
              errorMessage = "This charge can no longer be refunded (expired)";
              break;
            case "amount_too_large":
              errorMessage =
                "Refund amount exceeds the available amount to refund";
              break;
            case "resource_missing":
              errorMessage =
                "The payment cannot be found or is no longer available for refund";
              break;
            default:
              errorMessage = error.raw.message; //"Invalid request when processing refund";
          }
          break;

        case "StripeCardError":
          errorMessage = "The card was declined for this refund";
          break;

        case "StripeRateLimitError":
          errorMessage = "Too many refund requests. Please try again later";
          break;

        case "StripeAPIError":
          errorMessage =
            "Stripe API is currently having issues. Please try again later";
          break;

        case "StripeConnectionError":
          errorMessage =
            "Could not connect to Stripe. Please check your internet connection";
          break;

        case "StripeAuthenticationError":
          errorMessage =
            "Authentication with Stripe failed. Please check your API keys";
          break;

        case "StripePermissionError":
          errorMessage = "You don't have permission to issue refunds";
          break;

        default:
          errorMessage = "An unknown error occurred during refund process";
      }
      return {
        success: false,
        message: errorMessage,
        result: "",
      };
    }
  };
}
