import { getManager } from "typeorm";
import { WebSocketModule } from "../modules/WebSocketModel";

export class DeliverooOrder {
  // Insert Deliveroo order into your POS system
  insert = (params: any, log_session_id: any, terminal_id: any) => {
    const entityManager = getManager();

    let order_hdr = {
      order_no: params.order_no || 0,
      customer_id: params.customer_id,
      biller_id: params.biller_id || 1, // Default biller for Deliveroo orders
      p_type: params.p_type || "CARD", // Most Deliveroo orders are prepaid
      transaction_no: params.transaction_no,
      card_machine: params.card_machine,
      tax: params.tax || 0,
      discount: params.discount || 0,
      sub_total: params.sub_total,
      actual_amount: params.actual_amount,
      total: params.total,
      given_amount: params.given_amount || params.total, // Prepaid
      balance: params.balance || 0, // No balance for prepaid orders
      outlet_id: params.outlet_id,
      business_id: params.business_id,
      status: params.status || "confirmed",
      log_session_id: log_session_id || 0,
      terminal_id: terminal_id || 0,
      table_id: params.table_id || null,
      is_takeaway: params.is_takeaway || 1, // Deliveroo orders are takeaway/delivery
      split_bill_count: params.split_bill_count || 0,
      miscellaneous: params.miscellaneous || 0,
      miscellaneous_items: params.miscellaneous_items || "",
      ac_charge: params.ac_charge || 0,
      order_date: params.order_date || new Date().toISOString().split("T")[0],
      order_time: params.order_time || new Date().toTimeString().split(" ")[0],
      order_notes: params.order_notes || "",
      delivery_charge: params.delivery_charge || 0,
      postcode: params.postcode || "",
      customer_type: params.customer_type || "DELIVERY",
      order_deliver_type: params.order_deliver_type || "DELIVERY",
      person_email: params.person_email || "",
      person_mobile: params.person_mobile || "",
      person_firstname: params.person_firstname || "",
      person_lastname: params.person_lastname || "",
      person_address: params.person_address || "",
      person_streetname: params.person_streetname || "",
      person_city: params.person_city || "",
      order_from: "DELIVEROO", // Important identifier
      split_table_id: params.split_table_id || null,
      split_table_name: params.split_table_name || "",
      service_charge_pct: params.service_charge_pct || 0.0,
      service_charge_amt: params.service_charge_amt || 0.0,
      kotstatus: 2, // Set to 2 for KOT
      order_status: 2, // Set to 2 for confirmed
      tip_percentage: params.tip_percentage || 0,
      tip_amount: params.tip_amount || 0,
      order_arrival_time: params.order_arrival_time || null,
      qr_order_cus_status: params.qr_order_cus_status || 0,
      last_update_biller_id: params.biller_id || 1,
      session_id: params.session_id || "",
      is_order_in_billing: 0,
      delivery_pay_type: params.delivery_pay_type || "PREPAID",
      transaction_id: params.transaction_id || "",
      card_terminal_id: params.card_terminal_id || "",
      card_payment_type: params.card_payment_type || "ONLINE",
      mgnt_disc_amt: params.mgnt_disc_amt || 0.0,
      mgnt_disc_pct: params.mgnt_disc_pct || 0.0,
      // Deliveroo specific fields
      deliveroo_order_id: params.deliveroo_order_id, // Important for tracking
      deliveroo_display_id: params.deliveroo_display_id,
      deliveroo_status: params.deliveroo_status || "new",
      platform: "deliveroo",
    };

    let sql = "INSERT INTO ps_m_order_hdr SET ?";
    return entityManager.query(sql, [order_hdr]);
  };

  // Get order by Deliveroo order ID
  getByDeliverooId = (deliveroo_order_id: string) => {
    const entityManager = getManager();
    let sql = "SELECT * FROM ps_m_order_hdr WHERE deliveroo_order_id = ?";
    return entityManager.query(sql, [deliveroo_order_id]);
  };

  // Update Deliveroo order status
  updateDeliverooStatus = (
    deliveroo_order_id: string,
    status: string,
    outlet_id: any
  ) => {
    const entityManager = getManager();
    let pos_order_status = 1; // default confirmed
    let kotstatus;
    let sql =
      "UPDATE ps_m_order_hdr SET deliveroo_status = ?, order_status = ?, kotstatus=? WHERE deliveroo_order_id = ?";
    // Map Deliveroo status to your POS status
    switch (status) {
      case "placed":
        pos_order_status = 1;
        break;
      case "rejected":
        pos_order_status = 5;
        break;
      case "accepted":
        pos_order_status = 2;
        kotstatus = 2;
        break;
      case "confirmed":
        pos_order_status = 2;
        kotstatus = 2;
        break;
      case "cancelled":
        pos_order_status = 5;
        break;
      /*    case "RIDER_ASSIGNED":
        pos_order_status = 3;
        break;
      case "RIDER_AT_RESTAURANT":
        pos_order_status = 4;
        break;
      case "RIDER_COLLECTED":
        pos_order_status = 5;
        break;
      case "DELIVERED":
        pos_order_status = 6;
        break;
      case "CANCELLED":
        pos_order_status = 0;
        break; */
    }
    const socket = WebSocketModule.getInstance();
    socket.sendNotificationToOutlet(outlet_id, {
      title: "Deliveroo Status update.",
      body: deliveroo_order_id,
      type: "deliveroo_status",
    });
    return entityManager.query(sql, [
      status,
      pos_order_status,
      kotstatus,
      deliveroo_order_id,
    ]);
  };

  updateDeliverooOrderInfo = async (param: any) => {
    const entityManager = getManager();
    let order_status; // default confirmed
    let kotstatus;
    let sql =
      "UPDATE ps_m_order_hdr SET deliveroo_status = ?, order_status = ?,is_remake_order=?,parent_order_id=?,order_prepare_time=? WHERE deliveroo_order_id = ?";
    // Map Deliveroo status to your POS status
    switch (param.deliveroo_status) {
      case "placed":
        order_status = 1;
        break;
      case "rejected":
        order_status = 5;
        break;
      case "accepted":
        order_status = 1;
        kotstatus = 2;
        break;
      case "confirmed":
        order_status = 2;
        kotstatus = 2;
        break;
      case "cancelled":
        order_status = 5;
        break;
    }
    if (param.is_remake_order == "1") {
      console.log("ifffffffffffffff");
      await entityManager.query(
        "update ps_m_order_hdr set is_active='0' where deliveroo_order_id=?",
        [param.parent_order_id]
      );
    }
    console.log(
      sql,
      param.deliveroo_status,
      order_status,
      param.is_remake_order,
      param.parent_order_id,
      kotstatus,
      param.order_prepare_time,
      // param.fulfillment_type,
      param.deliveroo_order_id
    );
    const socket = WebSocketModule.getInstance();
    socket.sendNotificationToOutlet(param.outlet_id, {
      title: "Deliveroo Status update.",
      body: param.deliveroo_order_id,
      type: "deliveroo_status",
    });
    return await entityManager.query(sql, [
      param.deliveroo_status,
      order_status,
      param.is_remake_order,
      param.parent_order_id,
      // kotstatus,
      param.order_prepare_time,
      // param.fulfillment_type,
      param.deliveroo_order_id,
    ]);
  };
}
