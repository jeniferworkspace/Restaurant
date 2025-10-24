/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLList, GraphQLID, GraphQLString } from "graphql";
import { MessageType } from "../../schema/typedefs/messages";
import { getManager } from "typeorm";

export const GET_DASHBOARD = {
  type: new GraphQLList(MessageType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    start_date: { type: GraphQLString },
    end_date: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, start_date, end_date, outlet_id, business_id } = args;
    const entityManager = getManager();
    let orderSql = `SELECT
                    COUNT(IF(status = 'Settled', id, NULL)) AS settled,
                    SUM(status = 'Cancelled') AS cancelled,
                    SUM(status = 'Returned') AS returned,
                    SUM(status IN ('Settled', 'Returned')) AS total,
                    SUM(status IN ('Settled', 'Returned') AND miscellaneous IS NOT NULL) AS miscellaneous,
                    SUM(status IN ('Settled', 'Returned') AND tip_amount IS NOT NULL) AS tips
                  FROM
                    ps_m_order_hdr
                  WHERE
                    is_active = ?
                    AND business_id = ?
                    AND outlet_id = ? AND DATE_FORMAT(c_ts, '%Y-%m-%d') between 
        '${start_date}' and 
        '${end_date}'`;
    let getOrdersCount = await entityManager.query(orderSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    // invoice amount
    let invoiceSql = `SELECT 
                      SUM(CASE WHEN status = 'Settled' THEN total ELSE 0 END) AS settled,
                      SUM(CASE WHEN status = 'Cancelled' THEN total ELSE 0 END) AS cancelled,
                      SUM(CASE WHEN status = 'Returned' THEN total ELSE 0 END) AS returned,
                      SUM(CASE WHEN status <> 'Draft' THEN total ELSE 0 END) AS total
                  FROM 
                      ps_m_order_hdr 
                  WHERE 
                      is_active = ?
                      AND business_id = ?
                      AND outlet_id = ? AND DATE_FORMAT(c_ts, '%Y-%m-%d') between 
        '${start_date}' and 
        '${end_date}'`;
    let getinvoiceAmount = await entityManager.query(invoiceSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let salesSql = `SELECT sum(tax) as tax,
                    SUM(sub_total) as sub_total,
                    SUM(total) as total,
                    SUM(discount) as discount,
                    SUM(mgnt_disc_amt) as mgnt_discount,
                    SUM(service_charge_amt) as service_charge_amt,
                    SUM(tip_amount) as tip,
                    SUM(miscellaneous) as miscellaneous
              FROM
                    ps_m_order_hdr
              WHERE
                    is_active=?
                    AND business_id=?
                    AND outlet_id=?
                    AND status in ('Settled','Returned') and DATE_FORMAT(c_ts, '%Y-%m-%d') between 
        '${start_date}' and 
        '${end_date}'`;
    let getSalesCount = await entityManager.query(salesSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let paymethodSql = `SELECT b.name,sum(a.total) as total 
                        FROM ps_m_order_hdr a
                        JOIN ps_m_paytype b ON a.p_type = b.id
                        WHERE a.is_active=? and a.business_id=? and a.outlet_id=? and b.is_active=? and b.business_id=? and b.outlet_id=? and DATE_FORMAT(a.c_ts, '%Y-%m-%d') between 
        '${start_date}' and 
        '${end_date}' group by b.name `;
    let getpaymethodCount = await entityManager.query(paymethodSql, [
      "1",
      business_id,
      outlet_id,
      "1",
      business_id,
      outlet_id,
    ]);

    var resObj = {
      orders: getOrdersCount,
      sales: getSalesCount,
      paymethod: getpaymethodCount,
      invoice: getinvoiceAmount,
    };
    var data = {
      successful: 1,
      data: resObj,
      message: context.contextReq.__("Success"),
    };
    return [data];
  },
};
// invoice count
export const GET_INVOICE_COUNT = {
  type: new GraphQLList(MessageType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    start_date: { type: GraphQLString },
    end_date: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { start_date, end_date, outlet_id, business_id } = args;
    const entityManager = getManager();
    let orderSql = `SELECT 
                    COUNT(CASE WHEN status = 'Settled' THEN id END) AS settled,
                    COUNT(CASE WHEN status = 'Cancelled' THEN id END) AS cancelled,
                    COUNT(CASE WHEN status = 'Returned' THEN id END) AS returned,
                    COUNT(CASE WHEN status != 'Draft' THEN id END) AS total,
                    COUNT(CASE WHEN miscellaneous > 0 THEN id END) AS miscellaneous,
                    COUNT(CASE WHEN other_payment <> 'null' THEN id END) AS upi,
                    COUNT(CASE WHEN tip_amount > 0 THEN id END) AS tips,
                    COUNT(CASE WHEN ac_charge > 0 THEN id END) AS ac_charge
                FROM 
                    ps_m_order_hdr 
                WHERE 
                    is_active = ?
                    AND business_id = ?
                    AND outlet_id = ?
                    AND DATE_FORMAT(c_ts, '%Y-%m-%d') BETWEEN '${start_date}' and '${end_date}'`;
    let getOrdersCount = await entityManager.query(orderSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    // invoice amount
    let invoiceSql = `SELECT 
                      SUM(CASE WHEN status = 'Settled' THEN total ELSE 0 END) AS settled,
                      SUM(CASE WHEN status = 'Cancelled' THEN total ELSE 0 END) AS cancelled,
                      SUM(CASE WHEN status = 'Returned' THEN total ELSE 0 END) AS returned,
                      SUM(CASE WHEN status != 'Draft' THEN total ELSE 0 END) AS total,
                      SUM(CASE WHEN status IN ('Settled', 'Returned') THEN miscellaneous ELSE 0 END) AS miscellaneous,
                      SUM(CASE WHEN status IN ('Settled', 'Returned') AND other_payment <> 'null' THEN total ELSE 0 END) AS upi,
                      SUM(CASE WHEN status IN ('Settled', 'Returned') THEN tip_amount ELSE 0 END) AS tips,
                      SUM(CASE WHEN status IN ('Settled', 'Returned') THEN ac_charge ELSE 0 END) AS ac_charge
                  FROM 
                      ps_m_order_hdr 
                  WHERE 
                      is_active = ?
                      AND business_id = ?
                      AND outlet_id = ?
                      AND DATE_FORMAT(c_ts, '%Y-%m-%d') BETWEEN '${start_date}' and '${end_date}'`;
    let getinvoiceAmount = await entityManager.query(invoiceSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    var resObj = {
      orders: getOrdersCount,
      invoice: getinvoiceAmount,
    };
    var data = {
      successful: 1,
      data: resObj,
      message: context.contextReq.__("Success"),
    };
    return [data];
  },
};
//sale summary
export const GET_SALES_SUMMARY = {
  type: new GraphQLList(MessageType),
  args: {
    id: { type: GraphQLID },
    date: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    limit: { type: GraphQLID },
    offset: { type: GraphQLID },
    start_date: { type: GraphQLString },
    end_date: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    let { date, outlet_id, business_id, limit, offset, start_date, end_date } =
      args;
    offset =
      offset == undefined || offset == "" || offset == 0 ? 0 : Number(offset);
    limit = limit == undefined || limit == "" ? 10 : Number(limit);
    var interval = 0;
    if (date == "current_date") {
    } else {
      interval = 7;
    }
    const entityManager = getManager();
    let orderSql =
      "SELECT (SELECT COUNT(*) FROM ps_m_order_hdr o_hdr WHERE o_hdr.is_active='1' and o_hdr.business_id=? and o_hdr.outlet_id=? and status = 'Settled' and DATE_FORMAT(c_ts, '%Y-%m-%d') between '" +
      start_date +
      "' and '" +
      end_date +
      "' order by a.id desc) as total_count,a.id,a.order_no,DATE_FORMAT(a.c_ts, '%d-%m-%Y') as date,a.status,a.total,a.sub_total as amount,a.tax,a.discount,a.mgnt_disc_amt,a.mgnt_disc_pct,a.service_charge_pct,a.service_charge_amt,b.name as pay_type,concat(COALESCE(c.first_name, ''), ' ', COALESCE(c.last_name, '')) as biller_name,concat(COALESCE(cd.first_name, ''), ' ', COALESCE(cd.last_name, '')) as last_update_biller_name,d.first_name as customer_name, d.mobile,a.miscellaneous,a.tip_amount,a.ac_charge,a.other_payment,a.order_from,a.order_status,a.coupon_discount,a.coupon_code,a.redeem_value,a.redeem_points,a.delivery_charge,a.p_type,a.kotstatus,a.is_takeaway FROM ps_m_order_hdr a left join ps_m_paytype b on a.p_type = b.id left join ps_m_users c on a.biller_id = c.id left join ps_m_users cd on a.last_update_biller_id = cd.id left join ps_m_customers d on a.customer_id = d.id where a.is_active='1' and a.business_id =? and a.outlet_id =? and a.status = 'Settled'  and DATE_FORMAT(a.c_ts, '%Y-%m-%d') between '" +
      start_date +
      "' and '" +
      end_date +
      "' order by a.id desc  LIMIT ?  OFFSET " +
      offset +
      "";
    let getOrdersCount = await entityManager.query(orderSql, [
      business_id,
      outlet_id,
      business_id,
      outlet_id,
      limit,
    ]);
    var data = {
      successful: 1,
      data: getOrdersCount,
      totalRecords:
        getOrdersCount.length > 0 ? getOrdersCount[0].total_count : 0,
      message: context.contextReq.__("Success"),
    };
    return [data];
  },
};
//invoice summary
export const GET_INVOICE_SUMMARY = {
  type: new GraphQLList(MessageType),
  args: {
    id: { type: GraphQLID },
    date: { type: GraphQLString },
    start_date: { type: GraphQLString },
    end_date: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    limit: { type: GraphQLID },
    offset: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    try {
      let { start_date, end_date, outlet_id, business_id, limit, offset } =
        args;
      offset =
        offset == undefined || offset == "" || offset == 0 ? 0 : Number(offset);
      limit = limit == undefined || limit == "" ? 10 : Number(limit);
      const entityManager = getManager();
      let orderSql =
        "select (SELECT COUNT(*) FROM ps_m_order_hdr o_hdr WHERE o_hdr.is_active='1' and o_hdr.business_id=? and o_hdr.outlet_id=? and o_hdr.order_status not in (2,3) and DATE_FORMAT(o_hdr.c_ts, '%Y-%m-%d')  between '" +
        start_date +
        "' and '" +
        end_date +
        "') AS total_count,a.id as order_id,a.order_no as id,DATE_FORMAT(a.c_ts, '%d-%m-%Y') as date,a.status,a.total,a.actual_amount,a.sub_total as amount,a.ac_charge,a.tax,a.service_charge_pct,a.service_charge_amt,a.discount,a.mgnt_disc_amt,a.mgnt_disc_pct,c.name as pay_type,b.first_name as customer_name,b.mobile,b.email,concat(COALESCE(d.first_name, ''), ' ', COALESCE(d.last_name, '')) as biller_name,concat(COALESCE(cd.first_name, ''), ' ', COALESCE(cd.last_name, '')) as last_update_biller_name,a.miscellaneous,a.tip_amount,a.other_payment,a.ac_charge,a.order_from,a.order_status,a.order_notes,a.service_person,a.delivery_charge,a.p_type,a.kotstatus,a.is_takeaway,a.coupon_discount,a.coupon_code,a.redeem_value,a.redeem_points  from ps_m_order_hdr a left join ps_m_customers b on a.customer_id= b.id left join ps_m_paytype c on c.id = a.p_type left join ps_m_users d on d.id = a.biller_id left join ps_m_users cd on cd.id = a.last_update_biller_id where a.is_active='1' and a.business_id=? and a.outlet_id=? and a.order_status not in (2,3) and DATE_FORMAT(a.c_ts, '%Y-%m-%d')  between '" +
        start_date +
        "' and '" +
        end_date +
        "' order by a.id desc  LIMIT ?  OFFSET " +
        offset +
        " ";
      let getOrdersCount = await entityManager.query(orderSql, [
        business_id,
        outlet_id,
        business_id,
        outlet_id,
        limit,
      ]);
      var data = {
        successful: 1,
        data: getOrdersCount,
        totalRecords:
          getOrdersCount.length > 0 ? getOrdersCount[0].total_count : 0,
        message: context.contextReq.__("Success"),
      };
      return [data];
    } catch (error) {
      console.log(error);
    }
  },
};
//sale count
export const GET_SALES_COUNT = {
  type: new GraphQLList(MessageType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    start_date: { type: GraphQLString },
    end_date: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { start_date, end_date, outlet_id, business_id } = args;
    const entityManager = getManager();

    // Regular card payments (excluding split bills)
    let cardSql =
      "SELECT b.name,sum(a.total) as card_amount,count(a.id) as card_count FROM ps_m_order_hdr a join ps_m_paytype b on a.p_type = b.id where a.status in ('Settled','Returned') and a.is_active=? and a.business_id=? and a.outlet_id=? and b.name=? and a.split_bill_count = 0 and DATE_FORMAT(a.c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "'";
    let cardPayments = await entityManager.query(cardSql, [
      "1",
      business_id,
      outlet_id,
      "Card",
    ]);

    // Split bill card payments
    let splitCardSql =
      "SELECT 'Card' as name, sum(a.amount) as split_card_amount, count(a.id) as split_card_count " +
      "FROM ps_m_order_split_bill a " +
      "JOIN ps_m_paytype c ON c.id = a.p_type " +
      "JOIN ps_m_order_hdr h ON h.id = a.order_id " +
      "WHERE a.is_active='1' AND c.name='Card' " +
      "AND h.business_id=? AND h.outlet_id=? " +
      "AND DATE_FORMAT(h.c_ts, '%Y-%m-%d') BETWEEN '" +
      start_date +
      "' AND '" +
      end_date +
      "'";
    let splitCardPayments = await entityManager.query(splitCardSql, [
      business_id,
      outlet_id,
    ]);

    // Regular cash payments (excluding split bills)
    let cashSql =
      "SELECT b.name,sum(a.total) as cash_amount,count(a.id) as cash_count FROM ps_m_order_hdr a join ps_m_paytype b on a.p_type = b.id where a.status in ('Settled','Returned') and a.is_active=? and a.business_id=? and a.outlet_id=? and b.name=? and a.split_bill_count = 0 and DATE_FORMAT(a.c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "'";
    let cashPayments = await entityManager.query(cashSql, [
      "1",
      business_id,
      outlet_id,
      "Cash",
    ]);

    // Split bill cash payments
    let splitCashSql =
      "SELECT 'Cash' as name, sum(a.amount) as split_cash_amount, count(a.id) as split_cash_count " +
      "FROM ps_m_order_split_bill a " +
      "JOIN ps_m_paytype c ON c.id = a.p_type " +
      "JOIN ps_m_order_hdr h ON h.id = a.order_id " +
      "WHERE a.is_active='1' AND c.name='Cash' " +
      "AND h.business_id=? AND h.outlet_id=? " +
      "AND DATE_FORMAT(h.c_ts, '%Y-%m-%d') BETWEEN '" +
      start_date +
      "' AND '" +
      end_date +
      "'";
    let splitCashPayments = await entityManager.query(splitCashSql, [
      business_id,
      outlet_id,
    ]);

    // Regular UPI payments (excluding split bills)
    let upiSql =
      "SELECT 'UPI' as name,sum(a.total) as upi_amount,count(a.id) as upi_count FROM ps_m_order_hdr a where a.status in ('Settled','Returned') and a.is_active=? and a.business_id=? and a.outlet_id=? and other_payment <> 'null' and a.split_bill_count = 0 and DATE_FORMAT(a.c_ts, '%Y-%m-%d') between '" +
      start_date +
      "' and '" +
      end_date +
      "'";
    let upiPayments = await entityManager.query(upiSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    // Split bill UPI payments
    let splitUpiSql =
      "SELECT 'UPI' as name, sum(a.amount) as split_upi_amount, count(a.id) as split_upi_count " +
      "FROM ps_m_order_split_bill a " +
      "JOIN ps_m_order_hdr h ON h.id = a.order_id " +
      "WHERE a.is_active='1' AND a.other_payment <> 'null' " +
      "AND h.business_id=? AND h.outlet_id=? " +
      "AND DATE_FORMAT(h.c_ts, '%Y-%m-%d') BETWEEN '" +
      start_date +
      "' AND '" +
      end_date +
      "'";
    let splitUpiPayments = await entityManager.query(splitUpiSql, [
      business_id,
      outlet_id,
    ]);

    // Calculate combined totals
    const totalCardAmount =
      parseFloat(cardPayments[0]?.card_amount || 0) +
      parseFloat(splitCardPayments[0]?.split_card_amount || 0);
    const totalCardCount =
      parseInt(cardPayments[0]?.card_count || 0) +
      parseInt(splitCardPayments[0]?.split_card_count || 0);

    const totalCashAmount =
      parseFloat(cashPayments[0]?.cash_amount || 0) +
      parseFloat(splitCashPayments[0]?.split_cash_amount || 0);
    const totalCashCount =
      parseInt(cashPayments[0]?.cash_count || 0) +
      parseInt(splitCashPayments[0]?.split_cash_count || 0);

    const totalUpiAmount =
      parseFloat(upiPayments[0]?.upi_amount || 0) +
      parseFloat(splitUpiPayments[0]?.split_upi_amount || 0);
    const totalUpiCount =
      parseInt(upiPayments[0]?.upi_count || 0) +
      parseInt(splitUpiPayments[0]?.split_upi_count || 0);

    // Update the payment objects with combined totals
    if (cardPayments.length > 0) {
      cardPayments[0].card_amount = totalCardAmount;
      cardPayments[0].card_count = totalCardCount;
    } else if (splitCardPayments.length > 0) {
      cardPayments = [
        {
          name: "Card",
          card_amount: totalCardAmount,
          card_count: totalCardCount,
        },
      ];
    }

    if (cashPayments.length > 0) {
      cashPayments[0].cash_amount = totalCashAmount;
      cashPayments[0].cash_count = totalCashCount;
    } else if (splitCashPayments.length > 0) {
      cashPayments = [
        {
          name: "Cash",
          cash_amount: totalCashAmount,
          cash_count: totalCashCount,
        },
      ];
    }

    if (upiPayments.length > 0) {
      upiPayments[0].upi_amount = totalUpiAmount;
      upiPayments[0].upi_count = totalUpiCount;
    } else if (splitUpiPayments.length > 0) {
      upiPayments = [
        {
          name: "UPI",
          upi_amount: totalUpiAmount,
          upi_count: totalUpiCount,
        },
      ];
    }

    // The rest of the queries remain unchanged
    let taxSql =
      "SELECT sum(tax) as tax,count(id) as tax_count FROM ps_m_order_hdr where status in ('Settled','Returned') and is_active=? and business_id=? and outlet_id=? and tax > 0 and  DATE_FORMAT(c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "'";
    let getTaxCount = await entityManager.query(taxSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let serviceChargeSql =
      "SELECT sum(service_charge_amt) as service_charge_amt,count(id) as service_charge_count FROM ps_m_order_hdr where status in ('Settled','Returned') and is_active=? and business_id=? and outlet_id=? and service_charge_amt > 0 and  DATE_FORMAT(c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "'";
    let serviceChargeCount = await entityManager.query(serviceChargeSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let discountSql =
      "SELECT sum(discount) as discount,count(id) as discount_count FROM ps_m_order_hdr where status in ('Settled','Returned') and is_active=? and business_id=? and outlet_id=? and discount > 0 and DATE_FORMAT(c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "'";
    let getDiscountCount = await entityManager.query(discountSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let mgntdiscountSql =
      "SELECT sum(mgnt_disc_amt) as mgnt_discount,count(id) as mgnt_discount_count FROM ps_m_order_hdr where status in ('Settled','Returned') and is_active=? and business_id=? and outlet_id=? and mgnt_disc_amt > 0 and DATE_FORMAT(c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "'";
    let getMgntDiscCount = await entityManager.query(mgntdiscountSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let expensesSql =
      "SELECT sum(amount) as payout,count(id) as payout_count FROM ps_m_possettings where is_active=? and business_id=? and outlet_id=? and  DATE_FORMAT(c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "' and type = 'Payout'";
    let getExpensesCount = await entityManager.query(expensesSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let miscellaneousSql =
      "select count(id) as miscellaneous_count, sum(miscellaneous) as miscellaneous from ps_m_order_hdr where is_active=? and (status='Settled' or status='Returned') and miscellaneous > 0 and business_id=? and outlet_id=? and  DATE_FORMAT(c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "' ";
    var miscellaneous = await entityManager.query(miscellaneousSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let tipSql =
      "select count(id) as tip_count, sum(tip_amount) as tip from ps_m_order_hdr where is_active=? and (status='Settled' or status='Returned') and tip_amount > 0 and business_id=? and outlet_id=? and  DATE_FORMAT(c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "'";
    var tip_amount = await entityManager.query(tipSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let ac_charge_Sql =
      "select count(id) as ac_charge_count, sum(ac_charge) as ac_charge from ps_m_order_hdr where is_active=? and (status='Settled' or status='Returned') and business_id=? and outlet_id=? and  DATE_FORMAT(c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "' ";
    var ac_amount = await entityManager.query(ac_charge_Sql, [
      "1",
      business_id,
      outlet_id,
    ]);

    var resObj = {
      card: cardPayments,
      cash: cashPayments,
      tax: getTaxCount,
      expenses: getExpensesCount,
      discount: getDiscountCount,
      mgnt_discount: getMgntDiscCount,
      service_charge: serviceChargeCount,
      miscellaneous: miscellaneous,
      tip: tip_amount,
      upi: upiPayments,
      ac_charge: ac_amount,
      // Include the split payment details for reference if needed
      split_card: splitCardPayments,
      split_cash: splitCashPayments,
      split_upi: splitUpiPayments,
    };

    var data = {
      successful: 1,
      data: resObj,
      message: context.contextReq.__("Success"),
    };
    return [data];
  },
};
//customer list
export const GET_CUSTOMER_REPORT = {
  type: new GraphQLList(MessageType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    start_date: { type: GraphQLString },
    end_date: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { start_date, end_date, outlet_id, business_id } = args;
    const entityManager = getManager();

    let customerSql =
      "SELECT count(id) as customer_count FROM ps_m_customers where is_active=? and business_id=? and outlet_id=?";
    let customerLength = await entityManager.query(customerSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let customerListSql =
      "SELECT *,DATE_FORMAT(c_ts, '%d-%m-%Y') as created_dt FROM ps_m_customers where is_active=? and business_id=? and outlet_id=? and DATE_FORMAT(c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "'";
    let customers = await entityManager.query(customerListSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    var result = customers.reduce(function (r: any, a: any) {
      r[a.created_dt] = r[a.created_dt] || [];
      r[a.created_dt].push(a);
      return r;
    }, Object.create(null));

    let customerNewSql =
      "SELECT *,DATE_FORMAT(c_ts, '%d-%m-%Y') as created_dt FROM ps_m_customers where is_active=? and business_id=? and outlet_id=? order by id desc limit 6";
    let newcustomers = await entityManager.query(customerNewSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    var resObj = {
      customer_count: customerLength,
      customers: customers,
      tanew_customers: newcustomers,
      customers_summary: result,
    };
    var data = {
      successful: 1,
      data: resObj,
      message: context.contextReq.__("Success"),
    };
    return [data];
  },
};
//product summary
export const GET_PRODUCT_SUMMARY = {
  type: new GraphQLList(MessageType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    start_date: { type: GraphQLString },
    end_date: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { start_date, end_date, outlet_id, business_id } = args;
    const entityManager = getManager();

    let inStockSql =
      "SELECT a.prod_name,a.available_qty,e.cat_name FROM ps_m_product_hdr a left join ps_m_category e on a.cat_id = e.id where a.is_active=? and a.business_id=? and a.outlet_id=? and a.available_qty > a.min_qty";
    let instock = await entityManager.query(inStockSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let outStockSql =
      "SELECT a.*,d.disc_name,e.cat_name FROM ps_m_product_hdr a left join ps_m_disctype d on a.disc_type_id = d.id left join ps_m_category e on a.cat_id = e.id where a.is_active=? and a.business_id=? and a.outlet_id=? and a.available_qty < a.min_qty";
    let outstock = await entityManager.query(outStockSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    var resObj = {
      instock: instock,
      outstock: outstock,
    };
    var data = {
      successful: 1,
      data: resObj,
      message: context.contextReq.__("Success"),
    };
    return [data];
  },
};
//highest selling
export const GET_HIGHEST_SELLING = {
  type: new GraphQLList(MessageType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    start_date: { type: GraphQLString },
    end_date: { type: GraphQLString },
    limit: { type: GraphQLID },
    offset: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    let { start_date, end_date, outlet_id, business_id, limit, offset } = args;
    offset =
      offset == undefined || offset == "" || offset == 0 ? 0 : Number(offset);
    limit = limit == undefined || limit == "" ? 10 : Number(limit);
    const entityManager = getManager();
    let sellingSql =
      "SELECT (SELECT COUNT(DISTINCT a.prod_id) FROM ps_m_order_item a LEFT JOIN ps_m_product_hdr c ON a.prod_id = c.id  WHERE a.status = 'Settled'  AND a.is_active = '1' and c.business_id=" +
      business_id +
      " and c.is_generic = '0' and c.outlet_id=" +
      outlet_id +
      " and DATE_FORMAT(a.c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "' ) AS total_count,c.is_generic,(CASE  WHEN c.is_generic = '1' THEN  CASE  WHEN a.generic_name IS NULL THEN 'manual' ELSE a.generic_name END ELSE c.prod_name END) AS prod_name,c.prod_name,c.product_img,d.cat_name,count(a.prod_id) as count,IF(c.disc_amount = 0, 0, GREATEST(0, (c.price - (CASE WHEN disc.disc_name = 'Percentage' AND c.disc_amount != 0 THEN (c.price * c.disc_amount / 100) WHEN disc.disc_name = 'Fixed Amount' AND c.disc_amount != 0 THEN c.disc_amount ELSE 0 END)))) as discount_price,c.price,SUM(a.total_price) AS total_price FROM ps_m_order_item a left join ps_m_product_hdr c on a.prod_id = c.id left join ps_m_category d on c.cat_id = d.id left join ps_m_disctype disc on c.disc_type_id = disc.id where a.status=? and a.is_active=? and c.business_id=?  and c.outlet_id=? and DATE_FORMAT(a.c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "' group by a.prod_id order by count(a.prod_id) desc LIMIT ?  OFFSET " +
      offset +
      "";
    let selling = await entityManager.query(sellingSql, [
      "Settled",
      "1",
      business_id,
      outlet_id,
      limit,
    ]);
    let categorySql =
      "SELECT d.cat_name,d.cat_image,count(c.cat_id) as count FROM ps_m_order_item a left join ps_m_product_hdr c on a.prod_id = c.id left join ps_m_category d on c.cat_id = d.id  where a.status=? and c.is_generic = '0' and a.is_active=? and c.business_id=? and c.outlet_id=? and DATE_FORMAT(a.c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "' group by c.cat_id order by count(c.cat_id) desc ";
    let category = await entityManager.query(categorySql, [
      "Settled",
      "1",
      business_id,
      outlet_id,
    ]);

    var resObj = {
      product: selling,
      category: category,
    };
    var data = {
      successful: 1,
      data: resObj,
      totalRecords: selling.length > 0 ? selling[0].total_count : 0,
      message: context.contextReq.__("Success"),
    };
    return [data];
  },
};
// Sales Trends
export const GET_SALESTRENDS = {
  type: new GraphQLList(MessageType),
  args: {
    id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    start_date: { type: GraphQLString },
    end_date: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, outlet_id, business_id, start_date, end_date } = args;
    const entityManager = getManager();
    let trendSql =
      " select DATE_FORMAT(a.c_ts, '%d-%m-%Y') as date,sum(a.total) as count from ps_m_order_hdr a  WHERE  DATE_FORMAT(a.c_ts, '%Y-%m-%d')  between '" +
      start_date +
      "' and '" +
      end_date +
      "' and a.is_active=? and a.business_id = ? and a.outlet_id = ? and a.status='Settled' group by DATE_FORMAT(a.c_ts, '%Y-%m-%d')";
    let getOrdersCount = await entityManager.query(trendSql, [
      "1",
      business_id,
      outlet_id,
    ]);
    var data = {
      successful: 1,
      data: getOrdersCount,
      message: context.contextReq.__("Success"),
    };
    return [data];
  },
};
