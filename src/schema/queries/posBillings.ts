import { GraphQLID, GraphQLString } from "graphql";
import { MessageType } from "../typedefs/messages";
import { getManager, Like } from "typeorm";
import { any } from "underscore";

export const GET_PRODUCTS = {
  type: MessageType,
  args: {
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    cat_id: { type: GraphQLID },
    offset: { type: GraphQLID },
    limit: { type: GraphQLID },
    request_from: { type: GraphQLString },
    order_by: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    let {
      outlet_id,
      business_id,
      cat_id,
      offset,
      limit,
      request_from,
      order_by,
    } = args;
    var entityManager = getManager();
    var sql;
    limit = limit == 0 || limit == undefined ? 20 : limit;
    if (request_from == "1") {
      //get products in online orders
      var cat_result = await entityManager.query(
        "select id,cat_name,cat_image from ps_m_category where is_active=? and outlet_id=? and business_id=? and parent_id=? and is_pos_on=?",
        ["1", outlet_id, business_id, 0, "1"]
      );
      for (let x = 0; x < cat_result.length; x++) {
        var result = await entityManager.query(
          "SELECT a.sub_cat_id FROM ps_m_product_hdr a left join ps_m_category e on e.id = a.cat_id where a.is_active=? and a.outlet_id=? and a.business_id=? and a.cat_id=? GROUP BY a.sub_cat_id order by sub_cat_id desc",
          ["1", outlet_id, business_id, cat_result[x].id]
        );
        for (let i = 0; i < result.length; i++) {
          var prod_sql =
            result[i].sub_cat_id == 0
              ? "SELECT a.id, a.cat_id,e.cat_image,a.unit,a.unit_value,a.sub_cat_id,a.description, a.disc_type_id,a.from_scale, a.is_favorite, a.is_age_restricted,a.enable_metric_mass, a.disc_amount, a.is_taxable,a.variation_list,a.is_addon_group_enabled,a.addonGroup, a.addon, a.min_qty, a.available_qty,a.outlet_id,a.business_id, a.is_active, a.c_ts, a.u_ts, a.price,a.price as product_unit_price, a.product_img,a.is_enable, a.prod_name, a.is_generic, a.spl_notes,a.type,a.stock_maintain, a.parent_cat, a.is_enable_online,a.item_type, a.product_order_no,IF(a.disc_amount = 0, 0, GREATEST(0, (a.price - (CASE WHEN d.disc_name = 'Percentage' AND a.disc_amount != 0 THEN (a.price * a.disc_amount / 100) WHEN d.disc_name = 'Fixed Amount' AND a.disc_amount != 0 THEN a.disc_amount ELSE 0 END)))) as discount_price,d.disc_name,e.color_code,a.spl_notes,'All Products' as cat_name FROM ps_m_product_hdr a left join ps_m_disctype d on a.disc_type_id = d.id  left join ps_m_category e on e.id = a.sub_cat_id  where a.is_active=? and a.outlet_id=? and a.business_id=? and a.sub_cat_id=0 and a.cat_id=" +
                cat_result[x].id +
                " order by a.id "
              : "SELECT a.id, a.cat_id,e.cat_image,a.sub_cat_id,a.unit,a.unit_value,a.description,a.disc_type_id, a.from_scale, a.is_favorite, a.is_age_restricted,a.enable_metric_mass,a.price as product_unit_price, a.disc_amount, a.is_taxable,a.variation_list,a.is_addon_group_enabled,a.addonGroup, a.addon, a.min_qty, a.available_qty,a.outlet_id,a.business_id, a.is_active, a.c_ts, a.u_ts, a.price, a.product_img,a.is_enable, a.prod_name, a.is_generic, a.spl_notes,a.type,a.stock_maintain, a.parent_cat, a.is_enable_online,a.item_type, a.product_order_no,IF(a.disc_amount = 0, 0, GREATEST(0, (a.price - (CASE WHEN d.disc_name = 'Percentage' AND a.disc_amount != 0 THEN (a.price * a.disc_amount / 100) WHEN d.disc_name = 'Fixed Amount' AND a.disc_amount != 0 THEN a.disc_amount ELSE 0 END)))) as discount_price,d.disc_name,e.color_code,a.spl_notes,e.cat_name FROM ps_m_product_hdr a left join ps_m_disctype d on a.disc_type_id = d.id  left join ps_m_category e on e.id = a.sub_cat_id  where a.is_active=? and a.outlet_id=? and a.business_id=? and a.sub_cat_id=? order by a.id";
          var product_result = await entityManager.query(prod_sql, [
            "1",
            outlet_id,
            business_id,
            result[i].sub_cat_id,
          ]);
          result[i]["sub_cat_name"] = product_result[0].cat_name;
          result[i]["products"] = product_result;
        }
        cat_result[x]["sub_categories"] = result;
      }

      var data = {
        successful: 1,
        data: cat_result,
        message: context.contextReq.__("Success"),
      };
      return data;
    } else if (request_from == "all") {
      //get product list for offline storage
      sql =
        "SELECT a.id,a.product_color_code,e.cat_image,a.price as product_unit_price,a.product_order_no,a.unit,a.unit_value,a.cat_id, a.disc_amount,a.price, a.product_img,a.enable_metric_mass,a.is_enable, a.prod_name, a.is_generic,a.spl_notes,a.type,a.item_type,d.disc_name,IF(a.disc_amount = 0, 0, GREATEST(0, (a.price - (CASE WHEN d.disc_name = 'Percentage' AND a.disc_amount != 0 THEN (a.price * a.disc_amount / 100) WHEN d.disc_name = 'Fixed Amount' AND a.disc_amount != 0 THEN a.disc_amount ELSE 0 END)))) as discount_price,e.color_code,a.spl_notes FROM ps_m_product_hdr a left join ps_m_disctype d on a.disc_type_id = d.id left join ps_m_category e on e.id = a.cat_id  where a.is_active=? and a.outlet_id=? and a.business_id=? and e.is_pos_on='1' order by a.id";
    } else {
      //get product list in pos with pagination
      const baseSelect =
        "SELECT a.id,a.product_color_code,a.price as product_unit_price, a.cat_id, a.product_order_no,a.unit,a.unit_value, a.disc_amount,a.price,a.enable_metric_mass, a.product_img,a.is_enable, a.prod_name, a.is_generic,a.spl_notes,a.type,a.item_type, a.addon,a.variation_list,a.is_addon_group_enabled,a.addonGroup, IF(a.disc_amount = 0, 0, GREATEST(0, (a.price - (CASE WHEN d.disc_name = 'Percentage' AND a.disc_amount != 0 THEN (a.price * a.disc_amount / 100) WHEN d.disc_name = 'Fixed Amount' AND a.disc_amount != 0 THEN a.disc_amount ELSE 0 END)))) as discount_price, d.disc_name, e.color_code, a.spl_notes";
      const baseJoin =
        "FROM ps_m_product_hdr a LEFT JOIN ps_m_disctype d ON a.disc_type_id = d.id LEFT JOIN ps_m_category e ON e.id = a.cat_id";
      const whereBase =
        "WHERE a.is_active = ? AND a.outlet_id = ? AND a.business_id = ?";
      const whereCatId = " AND a.cat_id = " + cat_id;
      const wherePosOn = " AND e.is_pos_on = '1'";
      if (cat_id != 0) {
        if (offset === undefined || limit === undefined) {
          sql = `${baseSelect} ${baseJoin} ${whereBase}${whereCatId}`;
        } else {
          sql = `
      ${baseSelect},  
        (SELECT COUNT(*) 
         FROM ps_m_product_hdr p_hdr 
         LEFT JOIN ps_m_category e ON e.id = p_hdr.cat_id 
         LEFT JOIN ps_m_category ce ON ce.id = p_hdr.cat_id 
         where p_hdr.is_active = '1' AND p_hdr.outlet_id = ${outlet_id} AND p_hdr.business_id = ${business_id} AND ce.is_pos_on = '1' AND p_hdr.cat_id = ${cat_id}
         ORDER BY p_hdr.id DESC) as total_count
        ${baseJoin} ${whereBase} ${wherePosOn} ${whereCatId} ${
            order_by == "product_no"
              ? "ORDER BY CASE WHEN a.product_order_no = 0 THEN 1 ELSE 0 END, a.product_order_no"
              : "order by a.id"
          }
        LIMIT ${limit} OFFSET ${offset}`;
        }
      } else {
        if (limit != 0) {
          sql = `
       ${baseSelect},
        (SELECT COUNT(*) 
         FROM ps_m_product_hdr p_hdr 
         LEFT JOIN ps_m_category ce ON ce.id = p_hdr.cat_id 
         WHERE p_hdr.is_active = '1' AND p_hdr.outlet_id = ${outlet_id} AND p_hdr.business_id = ${business_id} AND ce.is_pos_on = '1'
         ORDER BY p_hdr.id DESC) as total_count 
         ${baseJoin} ${whereBase} ${wherePosOn} ${
            order_by == "product_no"
              ? "ORDER BY CASE WHEN a.product_order_no = 0 THEN 1 ELSE 0 END, a.product_order_no"
              : "order by a.id"
          } 
        LIMIT ${limit} OFFSET ${offset}`;
        } else {
          sql = `
       ${baseSelect},
        (SELECT COUNT(*) 
         FROM ps_m_product_hdr p_hdr 
         LEFT JOIN ps_m_category ce ON ce.id = p_hdr.cat_id 
         p_hdr.is_active = '1' AND p_hdr.outlet_id = ${outlet_id} AND p_hdr.business_id = ${business_id} AND ce.is_pos_on = '1'
         ORDER BY p_hdr.id DESC) as total_count
        ${baseJoin} ${whereBase} ${wherePosOn} ${
            order_by == "product_no"
              ? "ORDER BY CASE WHEN a.product_order_no = 0 THEN 1 ELSE 0 END, a.product_order_no"
              : "order by a.id"
          }`;
        }
      }
    }
    var result = await entityManager.query(sql, [
      "1",
      outlet_id,
      business_id,
      "1",
      outlet_id,
      business_id,
      cat_id,
    ]);
    var res_data = {
      successful: 1,
      data: result,
      totalRecords: result.length > 0 ? result[0].total_count : 0,
      message: context.contextReq.__("Success"),
    };
    return res_data;
  },
};
// Get favorite products
export const GET_FAVORITES = {
  type: MessageType,
  args: {
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const { outlet_id, business_id } = args;
    var entityManager = getManager();
    var sql =
      "SELECT a.id,a.product_color_code,a.price as product_unit_price,a.enable_metric_mass,a.unit,a.unit_value, a.cat_id, a.product_order_no, a.disc_amount,a.price, a.product_img,a.is_enable, a.prod_name, a.is_generic,a.spl_notes,a.type,a.item_type, a.addon,a.variation_list,a.is_addon_group_enabled,a.addonGroup, IF(a.disc_amount = 0, 0, GREATEST(0, (a.price - (CASE WHEN d.disc_name = 'Percentage' AND a.disc_amount != 0 THEN (a.price * a.disc_amount / 100) WHEN d.disc_name = 'Fixed Amount' AND a.disc_amount != 0 THEN a.disc_amount ELSE 0 END)))) as discount_price, d.disc_name, e.color_code, a.spl_notes FROM ps_m_product_hdr a left join ps_m_disctype d on a.disc_type_id = d.id left join ps_m_category e on e.id = a.cat_id where a.is_active=? and a.outlet_id=? and a.business_id=? and a.is_favorite=? and a.is_enable='1'";
    var result = await entityManager.query(sql, [
      "1",
      outlet_id,
      business_id,
      "1",
    ]);
    var data = {
      successful: 1,
      data: result,
      message: context.contextReq.__("Success"),
    };
    return data;
  },
};
// get order list for current date
export const GET_ORDER_LIST = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    search: { type: GraphQLString },
    order_no: { type: GraphQLString },
    type: { type: GraphQLString },
    order_type: { type: GraphQLString },
    today: { type: GraphQLString },
    business_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    terminal_id: { type: GraphQLID },
    is_kot: { type: GraphQLID },
    is_online_order: { type: GraphQLString },
    order_from: { type: GraphQLString },
    customer_id: { type: GraphQLID },
    offset: { type: GraphQLID },
    limit: { type: GraphQLID },
  },

  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const {
      search,
      order_no,
      today,
      business_id,
      outlet_id,
      is_online_order,
      terminal_id,
      order_type,
      type,
      customer_id,
      order_from,
    } = args;

    let { offset, limit } = args;
    offset =
      offset == undefined || offset == "" || offset == 0 ? 0 : Number(offset);
    limit = limit == undefined || limit == "" ? 10 : Number(limit);

    try {
      // Build WHERE conditions
      const conditions = buildWhereConditions({
        today,
        order_no,
        search,
        type,
        order_type,
        is_online_order,
        order_from,
        customer_id,
      });

      // OPTIMIZATION 1: Single query with all JOINs and subqueries
      const optimizedQuery = `
        SELECT 
          -- Total count subquery (executed once)
          (SELECT COUNT(DISTINCT a.id) 
           FROM ps_m_order_hdr a
           LEFT JOIN ps_m_customers b ON a.customer_id = b.id
           LEFT JOIN ps_m_paytype c ON a.p_type = c.id
           WHERE a.is_active = '1' 
           AND a.business_id = ? 
           AND a.outlet_id = ?
           ${conditions.where}
          ) as total_record,
          
          -- Main order data
          a.id, a.additional_payment_due, a.card_terminal_id, a.card_payment_type,
          a.transaction_id, a.is_order_in_billing, a.due_amount, a.mgnt_disc_reason,
          a.order_no, a.total, a.is_takeaway, a.order_from, a.order_status,
          a.customer_type, a.order_deliver_type, a.postcode, a.order_arrival_time,
          a.person_email, a.person_mobile, a.person_firstname, a.person_lastname,
          a.person_address, a.person_streetname, a.person_city, a.order_notes,
          a.service_person, a.delivery_charge, a.table_id, a.service_charge_pct,
          a.service_charge_amt, a.mgnt_disc_pct, a.mgnt_disc_amt, a.tip_percentage,
          a.tip_amount, a.sub_total, a.c_ts, a.status, a.p_type, a.split_table_id,
          a.split_table_name, a.split_b_type, a.split_bill_count, a.kotstatus,
          a.other_payment, a.rtn_sub_total as retTotBil, a.discount,a.deliveroo_order_id,
          a.deliveroo_display_id,a.deliveroo_status,a.platform,a.fulfillment_type,a.is_remake_order,a.order_prepare_time,a.is_asap_order,a.parent_order_id,
          
          -- Customer data
          b.email, b.first_name, b.last_name, b.mobile, b.mobile2,
          b.address3, b.area, b.address2, b.address1, b.profile_img,
          
          -- Payment type
          c.name as pay_type,
          
          -- User names (concatenated)
          CONCAT(COALESCE(d.first_name, ''), ' ', COALESCE(d.last_name, '')) as biller_name,
          CONCAT(COALESCE(cd.first_name, ''), ' ', COALESCE(cd.last_name, '')) as last_update_biller_name,
          CONCAT(COALESCE(rd.first_name, ''), '', COALESCE(rd.last_name, '')) as rtn_cancel_biller_name,
          CONCAT(COALESCE(bu.first_name, ''), ' ', COALESCE(bu.last_name, '')) as order_process_by,
          
          -- Discount data
          f.disc_name, e.disc_value,
          
          -- Table details (when table_id > 0)
          tc.table_name, tc.seating_capacity, tc.waiter_name,
          ta.id as table_area_id, ta.area_name,
          tf.id as table_floor_id, tf.floor_name
          
        FROM ps_m_order_hdr a
        LEFT JOIN ps_m_customers b ON a.customer_id = b.id
        LEFT JOIN ps_m_paytype c ON a.p_type = c.id
        LEFT JOIN ps_m_users d ON d.id = a.biller_id
        LEFT JOIN ps_m_users cd ON cd.id = a.last_update_biller_id
        LEFT JOIN ps_m_users rd ON rd.id = a.rtn_cancel_biller_id
        LEFT JOIN ps_m_users bu ON bu.id = a.is_order_in_billing
        LEFT JOIN ps_m_coupons e ON e.coupon_code = a.coupon_code
        LEFT JOIN ps_m_disctype f ON f.id = e.disc_type_id
        
        -- Table details (only when needed)
        LEFT JOIN ps_m_table_configuration tc ON a.table_id = tc.id AND a.table_id > 0
        LEFT JOIN ps_m_table_config_area ta ON ta.id = tc.area
        LEFT JOIN ps_m_table_config_floor tf ON tf.id = ta.floor
        
        WHERE a.is_active = '1'
        AND a.business_id = ?
        AND a.outlet_id = ?
        ${conditions.where}
        ORDER BY ${order_type === "order_history" ? "a.u_ts DESC" : "a.id DESC"}
        LIMIT ${limit} OFFSET ${offset}
      `;

      // OPTIMIZATION 2: Execute main query
      const mainResult = await entityManager.query(optimizedQuery, [
        business_id,
        outlet_id, // for count subquery
        business_id,
        outlet_id, // for main query
      ]);

      if (mainResult.length === 0) {
        return {
          successful: 1,
          data: [],
          totalRecords: 0,
          message: context.contextReq.__("Success"),
        };
      }

      // OPTIMIZATION 3: Get all order items and tax data in parallel
      const orderIds = mainResult.map((order: any) => order.id);

      const orderItemsQuery = `
        SELECT
          oi.o_hdr_id, oi.id AS item_id, oi.prod_id, oi.quantity, oi.return_quantity,
          oi.price, oi.status, oi.addon AS addOnArray, oi.variation, oi.kotstatus,
          oi.addonTotal, oi.prepared_count, oi.comment, oi.total_price,
          oi.is_take_away_item, oi.take_away_qty, oi.addonGroupData,oi.item_order_by_no,oi.sale_unit,oi.sale_unit_value,
          
          -- Product data
          (CASE 
            WHEN p.is_generic = '1' THEN 
              CASE WHEN oi.generic_name IS NULL THEN 'manual' ELSE oi.generic_name END
            ELSE p.prod_name 
          END) AS prod_name,
          p.product_img, p.spl_notes,
          
          -- User names
          CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, '')) as biller_name,
          CONCAT(COALESCE(bu.first_name, ''), ' ', COALESCE(bu.last_name, '')) as last_update_biller_name
          
        FROM ps_m_order_item oi
        LEFT JOIN ps_m_product_hdr p ON oi.prod_id = p.id
        LEFT JOIN ps_m_users u ON u.id = oi.biller_id
        LEFT JOIN ps_m_users bu ON bu.id = oi.last_update_biller_id
        WHERE oi.is_active = '1'
        AND oi.business_id = ?
        AND oi.outlet_id = ?
        AND oi.o_hdr_id IN (${orderIds.map(() => "?").join(",")})
        ORDER BY oi.o_hdr_id, oi.id
      `;

      // Get tax data for all orders
      const orderTaxQuery = `
        SELECT *
        FROM ps_m_order_tax
        WHERE o_hdr_id IN (${orderIds.map(() => "?").join(",")})
        ORDER BY o_hdr_id
      `;

      // Execute both queries in parallel for better performance
      const [allOrderItems, allOrderTax] = await Promise.all([
        entityManager.query(orderItemsQuery, [
          business_id,
          outlet_id,
          ...orderIds,
        ]),
        entityManager.query(orderTaxQuery, orderIds),
      ]);

      // OPTIMIZATION 4: Group order items and tax data by order ID for faster lookup
      const itemsByOrderId = allOrderItems.reduce((acc: any, item: any) => {
        if (!acc[item.o_hdr_id]) {
          acc[item.o_hdr_id] = [];
        }
        acc[item.o_hdr_id].push(item);
        return acc;
      }, {});

      const taxByOrderId = allOrderTax.reduce((acc: any, tax: any) => {
        if (!acc[tax.o_hdr_id]) {
          acc[tax.o_hdr_id] = [];
        }
        acc[tax.o_hdr_id].push(tax);
        return acc;
      }, {});

      // OPTIMIZATION 5: Process results in memory (no more loops with async calls)
      const processedResults = mainResult.map((order: any) => {
        // Add table details
        if (order.table_id && order.table_id > 0) {
          order.tbl_details = [
            {
              id: order.table_id,
              table_name: order.table_name,
              seating_capacity: order.seating_capacity,
              waiter_name: order.waiter_name,
              areaid: order.table_area_id,
              area_name: order.area_name,
              floorid: order.table_floor_id,
              floor_name: order.floor_name,
            },
          ];
        } else {
          order.tbl_details = [];
        }

        // Add order items
        order.order_items = itemsByOrderId[order.id] || [];

        // Add tax data
        order.tax_data = taxByOrderId[order.id] || [];

        order.totalRecords = mainResult.length;

        // Clean up table fields from main object
        delete order.table_name;
        delete order.seating_capacity;
        delete order.waiter_name;
        delete order.table_area_id;
        delete order.area_name;
        delete order.table_floor_id;
        delete order.floor_name;

        return order;
      });

      return {
        successful: 1,
        data: processedResults,
        totalRecords: mainResult[0]?.total_record || 0,
        message: context.contextReq.__("Success"),
      };
    } catch (error) {
      console.error("Order list query error:", error);
      return {
        successful: 0,
        data: [],
        totalRecords: 0,
        message: "Database error occurred",
      };
    }
  },
};

// OPTIMIZATION 6: Helper function to build WHERE conditions
function buildWhereConditions({
  today,
  order_no,
  search,
  type,
  order_type,
  is_online_order,
  order_from,
  customer_id,
}: any) {
  let where = "";

  if (today === "yes") {
    where += " AND DATE(a.c_ts) = CURDATE()";
  } else if (order_no) {
    where += type ? ` AND split_b_type = '${type}'` : "";
    where +=
      order_from == "1"
        ? ` AND customer_id=${customer_id} AND a.order_no = '${order_no}'`
        : ` AND a.order_no = '${order_no}'`;
  } else if (search) {
    where += ` AND (b.first_name LIKE '%${search}%' OR b.mobile LIKE '%${search}%') AND DATE(a.c_ts) = CURDATE()`;
  } else if (type) {
    where += ` AND split_b_type = '${type}' AND DATE(a.c_ts) = CURDATE()`;
  } else {
    where += " AND DATE(a.c_ts) = CURDATE()";
  }

  // Add order type conditions
  if (order_type) {
    switch (order_type) {
      case "split_order":
        where += ` AND a.split_bill_count <> 0`;
        break;
      case "pending":
        where += ` AND ((a.status = 'Draft' and (a.order_from not in ('1','2') or a.order_from is null) ) OR (a.kotstatus = 4 AND a.status = 'kot')) AND DATE(a.c_ts) = CURDATE()`;
        break;
      case "order_history":
        where += ` AND a.status in ('Settled','Returned','Cancelled')`;
        break;
      case "aggregator_orders":
        where += ` AND a.platform in ('deliveroo') AND a.order_status not in (4,5) AND ((c.name = 'Card' AND a.status = 'Settled') OR c.name = 'Cash')`;
        break;
      case "qr_table_orders":
        where += ` AND a.order_from = '2' AND a.order_status not in (4,5) AND a.status in ('Draft','Settled') AND ((c.name = 'Card' AND a.status = 'Settled') OR c.name = 'Cash')  `;
        break;
    }
  }

  if (is_online_order === "1" && order_type !== "order_history") {
    where += ` AND a.order_status not in (4,5) AND (a.order_from = '1' and a.platform IS NULL) AND ((c.name = 'Card' AND a.status = 'Settled') OR c.name = 'Cash')`;
  }

  return { where };
}
//barcode search
export const BARCODE_SEARCH = {
  type: MessageType,
  args: {
    barcode: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    type: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { barcode, business_id, outlet_id, type } = args;
    var entityManager = getManager();
    let search_sql =
      type == "product_number"
        ? `d.product_order_no = ${barcode}`
        : `d.prod_name LIKE '%${barcode}%' ${
            barcode == "generic" ? `` : ` and d.is_enable ='1'`
          }`;
    let sql =
      "SELECT d.id as item_id,d.enable_metric_mass,d.cat_id,d.id as id,d.unit,d.unit_value,d.product_img,d.price as product_unit_price,d.variation_list,d.is_addon_group_enabled,d.addonGroup,d.price,d.addon,d.prod_name,d.is_enable,e.disc_name,d.disc_amount,d.spl_notes,d.type,c.color_code,IF(d.disc_amount = 0, 0, GREATEST(0, (d.price - (CASE WHEN e.disc_name = 'Percentage' AND d.disc_amount != 0 THEN (d.price * d.disc_amount / 100) WHEN e.disc_name = 'Fixed Amount' AND d.disc_amount != 0 THEN d.disc_amount ELSE 0 END)))) as discount_price FROM ps_m_product_hdr d left join ps_m_category c on c.id = d.cat_id left join ps_m_disctype e on d.disc_type_id = e.id where d.is_active=? and d.business_id=? and d.outlet_id=? and " +
      search_sql +
      " group by d.id";

    var result = await entityManager.query(sql, ["1", business_id, outlet_id]);

    var data = {
      successful: 1,
      data: result,
      message: context.contextReq.__("Success"),
    };
    return data;
  },
};
// get sales summary for current day
export const SALES_SUMMARY = {
  type: MessageType,
  args: {
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    terminal_id: { type: GraphQLID },
    type: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const { outlet_id, business_id, terminal_id, type } = args;
    let result;
    let sales_summary;
    let sales_total_count = 0;
    let sales_total_sales = 0.0;
    let salesSql =
      "select count(id) as sales, sum(sub_total) as sales_amount from ps_m_order_hdr where is_active=? and (status='Settled' or status='Returned')  and DATE(c_ts) = CURDATE() and business_id=? and outlet_id=?";
    var sales = await entityManager.query(salesSql, [
      "1",
      business_id,
      outlet_id,
    ]);
    let cancelSql =
      "select count(id) as cancel, sum(total) as cancel_amount from ps_m_order_hdr where is_active=? and status='Cancelled' and DATE(c_ts) = CURDATE() and business_id=? and outlet_id=?";
    var cancel = await entityManager.query(cancelSql, [
      "1",
      business_id,
      outlet_id,
    ]);
    let returnSql =
      "select count(id) as return_count, sum(return_total) as return_amount from ps_m_order_hdr where is_active=? and status='Returned' and DATE(c_ts) = CURDATE() and business_id=? and outlet_id=?";
    var return_order = await entityManager.query(returnSql, [
      "1",
      business_id,
      outlet_id,
    ]);
    let taxSql =
      "select count(id) as tax, sum(tax) as tax_amount from ps_m_order_hdr where is_active=? and (status='Settled' or status='Returned') and tax > 0 and DATE(c_ts) = CURDATE() and business_id=? and outlet_id=?";
    var tax = await entityManager.query(taxSql, ["1", business_id, outlet_id]);
    let deliverchargeSql =
      "select count(id) as delivery_charge_count, sum(delivery_charge) as delivery_charge_amt from ps_m_order_hdr where is_active=? and (status='Settled' or status='Returned') and delivery_charge > 0 and DATE(c_ts) = CURDATE() and business_id=? and outlet_id=?";
    var delivery_charge = await entityManager.query(deliverchargeSql, [
      "1",
      business_id,
      outlet_id,
    ]);
    let serviceChargeSql =
      "select count(id) as service_charge_count, sum(service_charge_amt) as service_charge_amt from ps_m_order_hdr where is_active=? and (status='Settled' or status='Returned') and service_charge_amt > 0 and DATE(c_ts) = CURDATE() and business_id=? and outlet_id=?";
    var service_charge = await entityManager.query(serviceChargeSql, [
      "1",
      business_id,
      outlet_id,
    ]);
    let discountSql =
      "select count(id) as discount, sum(discount) as discount_amount from ps_m_order_hdr where is_active=? and (status='Settled' or status='Returned') and discount > 0 and DATE(c_ts) = CURDATE() and business_id=? and outlet_id=?";
    var discount = await entityManager.query(discountSql, [
      "1",
      business_id,
      outlet_id,
    ]);
    let mgntdiscountSql =
      "select count(id) as mgnt_discount, sum(mgnt_disc_amt) as mgnt_disc_amt from ps_m_order_hdr where is_active=? and (status='Settled' or status='Returned') and mgnt_disc_amt > 0 and DATE(c_ts) = CURDATE() and business_id=? and outlet_id=? ";
    var mgnt_discount = await entityManager.query(mgntdiscountSql, [
      "1",
      business_id,
      outlet_id,
    ]);
    let miscellaneousSql =
      "select count(id) as miscellaneous, sum(miscellaneous) as miscellaneous_amount from ps_m_order_hdr where is_active=? and (status='Settled' or status='Returned') and miscellaneous>0 and DATE(c_ts) = CURDATE() and business_id=? and outlet_id=?";
    var miscellaneous = await entityManager.query(miscellaneousSql, [
      "1",
      business_id,
      outlet_id,
    ]);
    if (type == "pos") {
      sales_summary = [
        {
          type: "Sales",
          count: sales[0].sales,
          amount: sales[0].sales_amount == null ? 0 : sales[0].sales_amount,
        },
        {
          type: "Cancellation",
          count: cancel[0].cancel,
          amount:
            cancel[0].cancel_amount == null ? 0.0 : cancel[0].cancel_amount,
        },
        {
          type: "Return",
          count: return_order[0].return_count,
          amount:
            return_order[0].return_amount == null
              ? 0
              : return_order[0].return_amount,
        },
        {
          type: "Tax",
          count: tax[0].tax,
          amount: tax[0].tax_amount == null ? 0 : tax[0].tax_amount,
        },
        {
          type: "Delivery Charge",
          count: delivery_charge[0].delivery_charge_count,
          amount:
            delivery_charge[0].delivery_charge_amt == null
              ? 0
              : delivery_charge[0].delivery_charge_amt,
        },
        {
          type: "Service Charge",
          count: service_charge[0].service_charge_count,
          amount:
            service_charge[0].service_charge_amt == null
              ? 0
              : service_charge[0].service_charge_amt,
        },
        {
          type: "Loyalty/Coupons",
          count: discount[0].discount,
          amount:
            discount[0].discount_amount == null
              ? 0
              : discount[0].discount_amount,
        },
        {
          type: "Management Discount",
          count: mgnt_discount[0].mgnt_discount,
          amount:
            mgnt_discount[0].mgnt_disc_amt == null
              ? 0
              : mgnt_discount[0].mgnt_disc_amt,
        },
      ];
      sales_summary.forEach(function (item: any) {
        sales_total_count = sales_total_count + parseInt(item.count);
        sales_total_sales =
          sales_total_sales +
          (item.type == "Cancellation" ||
          item.type == "Return" ||
          item.type == "Loyalty/Coupons" ||
          item.type == "Management Discount"
            ? 0
            : parseFloat(item.amount));
      });

      result = {
        sales_summary,
        sales_total_count,
        sales_total_sales: sales_total_sales.toFixed(2),
      };
    } else {
      result = {
        sales: sales[0],
        cancel: cancel[0],
        return: return_order[0],
        tax: tax[0],
        service_charge: service_charge[0],
        discount: discount[0],
        mgnt_discount: mgnt_discount[0],
        miscellaneous: miscellaneous[0],
        delivery_charge: delivery_charge[0],
      };
    }

    var data = {
      successful: 1,
      data: result,
      message: context.contextReq.__("Success"),
    };
    return data;
  },
};

// get sales summary for current day
export const SALES_TRANSACTIONS = {
  type: MessageType,
  args: {
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    terminal_id: { type: GraphQLID },
    date: { type: GraphQLString },
    type: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const { outlet_id, business_id, terminal_id, type, date } = args;
    let result: any;
    let transaction_summary;
    let transaction_total_count = 0;
    let transaction_total_sales = 0.0;

    // Start, Payin, Payout queries remain unchanged
    let startSql = `select count(id) as start, sum(amount) as starting_amount from ps_m_possettings where is_active=? and type='Start' and business_id=? and outlet_id=?  and DATE_FORMAT(c_ts, '%Y-%m-%d')  = '${date}'`;
    var start = await entityManager.query(startSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let payinSql = `select count(id) as payin, sum(amount) as payin_amount from ps_m_possettings where is_active=? and type='Payin' and business_id=? and outlet_id=? and DATE_FORMAT(c_ts, '%Y-%m-%d')  = '${date}'`;
    var payin = await entityManager.query(payinSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let payoutSql = `select count(id) as payout, sum(amount) as payout_amount from ps_m_possettings where is_active=? and type='Payout' and business_id=? and outlet_id=? and DATE_FORMAT(c_ts, '%Y-%m-%d')  = '${date}'`;
    var payout = await entityManager.query(payoutSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    // Modified queries to exclude split orders (split_bill_count = 0)
    let cardSql = `select count(a.id) as card, sum(a.total) as card_payments from ps_m_order_hdr a join ps_m_paytype b on a.p_type = b.id  where a.status in ('Settled','Returned') and a.is_active=? and b.name='Card' and a.business_id=? and a.outlet_id=? and a.split_bill_count = 0 and DATE_FORMAT(a.c_ts, '%Y-%m-%d')  = '${date}'`;
    var card = await entityManager.query(cardSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let cashSql = `select count(a.id) as cash, sum(a.total) as cash_payments from ps_m_order_hdr a join ps_m_paytype b on a.p_type = b.id  where a.status in ('Settled','Returned') and a.is_active=? and b.name='Cash' and a.business_id=? and a.outlet_id=? and a.split_bill_count = 0 and DATE_FORMAT(a.c_ts, '%Y-%m-%d')  = '${date}'`;
    var cash = await entityManager.query(cashSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    let upiSql = `select count(a.id) as upi,a.other_payment, sum(a.total) as upi_payments from ps_m_order_hdr a where a.status in ('Settled','Returned') and a.is_active=? and a.business_id=? and a.outlet_id=? and a.other_payment <> 'null' and a.split_bill_count = 0 and DATE_FORMAT(a.c_ts, '%Y-%m-%d')  = '${date}'`;
    var upi = await entityManager.query(upiSql, ["1", business_id, outlet_id]);

    // New queries for split payments
    let splitCardSql = `
      select count(a.id) as split_card, sum(a.amount) as split_card_payments 
      from ps_m_order_split_bill a 
      join ps_m_paytype c on c.id = a.p_type 
      join ps_m_order_hdr h on h.id = a.order_id
      where a.is_active='1' and c.name='Card' 
      and h.business_id=? and h.outlet_id=? 
      and DATE_FORMAT(h.c_ts, '%Y-%m-%d') = '${date}'`;
    var splitCard = await entityManager.query(splitCardSql, [
      business_id,
      outlet_id,
    ]);

    let splitCashSql = `
      select count(a.id) as split_cash, sum(a.amount) as split_cash_payments 
      from ps_m_order_split_bill a 
      join ps_m_paytype c on c.id = a.p_type 
      join ps_m_order_hdr h on h.id = a.order_id
      where a.is_active='1' and c.name='Cash' 
      and h.business_id=? and h.outlet_id=? 
      and DATE_FORMAT(h.c_ts, '%Y-%m-%d') = '${date}'`;
    var splitCash = await entityManager.query(splitCashSql, [
      business_id,
      outlet_id,
    ]);

    let splitUpiSql = `
      select count(a.id) as split_upi, sum(a.amount) as split_upi_payments 
      from ps_m_order_split_bill a 
      join ps_m_order_hdr h on h.id = a.order_id
      where a.is_active='1' and a.other_payment <> 'null' 
      and h.business_id=? and h.outlet_id=? 
      and DATE_FORMAT(h.c_ts, '%Y-%m-%d') = '${date}'`;
    var splitUpi = await entityManager.query(splitUpiSql, [
      business_id,
      outlet_id,
    ]);

    // Rest of the queries remain unchanged
    let daySql = `select * from ps_m_day_closer a where a.business_id=? and a.outlet_id=? and DATE_FORMAT(date, '%Y-%m-%d')  = '${date}'`;
    var dayClose = await entityManager.query(daySql, [business_id, outlet_id]);

    let tipSql = `select count(a.id) as tip, sum(a.tip_amount) as total_tip from ps_m_order_hdr a where a.status in ('Settled','Returned') and a.is_active=? and DATE_FORMAT(a.c_ts, '%Y-%m-%d')  = '${date}' and a.business_id=? and a.outlet_id=? and a.tip_amount > 0 `;
    var tip = await entityManager.query(tipSql, ["1", business_id, outlet_id]);

    let miscellaneousSql = `select count(id) as miscellaneous, sum(miscellaneous) as miscellaneous_amount from ps_m_order_hdr where is_active=? and (status='Settled' or status='Returned') and miscellaneous>0 and DATE_FORMAT(c_ts, '%Y-%m-%d')  = '${date}' and business_id=? and outlet_id=?`;
    var miscellaneous = await entityManager.query(miscellaneousSql, [
      "1",
      business_id,
      outlet_id,
    ]);

    // Calculate combined totals for card, cash, and UPI
    const totalCardCount =
      parseInt(card[0].card || 0) + parseInt(splitCard[0].split_card || 0);
    const totalCardPayments =
      parseFloat(card[0].card_payments || 0) +
      parseFloat(splitCard[0].split_card_payments || 0);

    const totalCashCount =
      parseInt(cash[0].cash || 0) + parseInt(splitCash[0].split_cash || 0);
    const totalCashPayments =
      parseFloat(cash[0].cash_payments || 0) +
      parseFloat(splitCash[0].split_cash_payments || 0);

    const totalUpiCount =
      parseInt(upi[0].upi || 0) + parseInt(splitUpi[0].split_upi || 0);
    const totalUpiPayments =
      parseFloat(upi[0].upi_payments || 0) +
      parseFloat(splitUpi[0].split_upi_payments || 0);

    if (type == "pos") {
      transaction_summary = [
        {
          type: "Starting Cash",
          count: start[0].start,
          amount:
            start[0].starting_amount == null ? 0 : start[0].starting_amount,
        },
        {
          type: "Cash Payments",
          count: totalCashCount,
          amount: totalCashPayments || 0,
        },
        {
          type: "Card Payments",
          count: totalCardCount,
          amount: totalCardPayments || 0,
        },
        {
          type: "Payins",
          count: payin[0].payin,
          amount: payin[0].payin_amount == null ? 0 : payin[0].payin_amount,
        },
        {
          type: "Payouts",
          count: payout[0].payout,
          amount: payout[0].payout_amount == null ? 0 : payout[0].payout_amount,
        },
        {
          type: "UPI Payments",
          count: totalUpiCount,
          amount: totalUpiPayments || 0,
        },
        {
          type: "Tip",
          count: tip[0].tip,
          amount: tip[0].total_tip == null ? 0 : tip[0].total_tip,
        },
        {
          type: "Day Closer",
          count: dayClose.length > 0 ? 1 : 0,
          amount: 0,
          available_cash: dayClose.length > 0 ? dayClose[0].available_cash : 0,
          overage_shartage:
            dayClose.length > 0 ? dayClose[0].overage_shartage : 0,
        },
        {
          type: "Miscellaneous",
          count: miscellaneous[0].miscellaneous,
          amount:
            miscellaneous[0].miscellaneous_amount == null
              ? 0
              : miscellaneous[0].miscellaneous_amount,
        },
      ];

      transaction_summary.forEach(function (item: any) {
        transaction_total_count =
          item.type == "Tip" ||
          item.type == "Miscellaneous" ||
          item.type == "Payouts"
            ? transaction_total_count
            : transaction_total_count + parseInt(item.count);
        transaction_total_sales =
          item.type == "Miscellaneous" || item.type == "Payouts"
            ? transaction_total_sales - item.amount
            : item.type == "Tip"
            ? transaction_total_sales
            : transaction_total_sales + parseFloat(item.amount);
      });

      result = {
        transaction_summary: transaction_summary,
        transaction_total_count: transaction_total_count,
        transaction_total_sales: transaction_total_sales.toFixed(2),
      };
    } else {
      result = {
        start: start[0],
        payin: payin[0],
        payout: payout[0],
        card: {
          card: totalCardCount,
          card_payments: totalCardPayments || 0,
        },
        cash: {
          cash: totalCashCount,
          cash_payments: totalCashPayments || 0,
        },
        upi: {
          upi: totalUpiCount,
          upi_payments: totalUpiPayments || 0,
        },
        split_card: splitCard[0],
        split_cash: splitCash[0],
        split_upi: splitUpi[0],
        day_closer: dayClose[0],
        tip: tip[0],
        miscellaneous: miscellaneous[0],
      };
    }
    var data: any = {
      successful: 1,
      data: result,
      message: context.contextReq.__("Success"),
    };
    return data;
  },
};

// get sales summary for current day
export const SALES_BY_CATEGORY = {
  type: MessageType,
  args: {
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    terminal_id: { type: GraphQLID },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    const { outlet_id, business_id, terminal_id } = args;
    let result: any;
    let total_sales = 0;
    let total_count = 0;
    let startSql =
      "SELECT SUM(a.quantity) AS count, COALESCE(c.cat_id, 0) AS cat_id, COALESCE(d.cat_name, 'Manual') AS cat_name,a.quantity,c.price,SUM(case when e.status = 'Returned' then GREATEST(0, a.quantity - a.return_quantity) * a.price else (a.quantity*a.price) end) as amount,SUM(a.total_price) AS total_price FROM ps_m_order_item a JOIN ps_m_product_hdr c ON c.id = a.prod_id LEFT JOIN ps_m_category d ON d.id = c.cat_id JOIN ps_m_order_hdr e ON e.id = a.o_hdr_id WHERE (a.status = 'Settled' or a.status = 'Returned') and (e.status='Settled' or e.status='Returned') AND a.is_active = ? AND a.business_id = ? AND a.outlet_id = ?  AND DATE(a.c_ts) = CURDATE() GROUP BY COALESCE(c.cat_id, 0)";
    let categories_res = await entityManager.query(startSql, [
      "1",
      business_id,
      outlet_id,
    ]);
    categories_res.forEach(function (item: any) {
      total_count = total_count + parseInt(item.count);
      total_sales = total_sales + parseFloat(item.amount);
    });
    result = {
      categories: categories_res,
      total_count,
      total_sales,
    };
    var data = {
      successful: 1,
      data: result,
      message: context.contextReq.__("Success"),
    };
    return data;
  },
};
