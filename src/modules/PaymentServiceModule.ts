export class PaymentService {
  // stripe payment
  stripe_payment = async (params: any, stripe: any) => {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"], //["card", "us_bank_account"]
      line_items: [
        {
          price_data: {
            currency: params.currency_code /* "gbp", usd", "inr", */, //currency code for British Pounds.
            product_data: {
              name: params.name,
            },
            unit_amount:
              params.unit_amount /* Math.round(product.total * 100), */, // Convert product price to pence(our product price is in pounds, you should multiply it by 100 to convert it to pence.)
          },
          quantity: 1, //product.quantity,
        },
      ],
      mode: "payment",
      success_url: params.success_url,
      cancel_url: params.cancel_url,
      metadata: {
        order_no: params.order_no,
        order_id: params.order_id,
        business_id: params.business_id,
        outlet_id: params.outlet_id,
      },
    });
    let data = {
      id: session.id,
      url: session.url,
      order_no: params.order_no,
      order_insert_id: params.order_insert_id,
      type: "card",
    };
    return data;
  };
  //get paymnet intent id to save in transaction table
  getPaymentIntentFromSession = async (stripe: any, sessionId: any) => {
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      console.log(
        "PaymentIntent ID:",
        session.payment_intent,
        "session id",
        sessionId
      );
      return session;
    } catch (error) {
      console.error("Error retrieving session:", error);
    }
  };
}
