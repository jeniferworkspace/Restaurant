import { GraphQLID, GraphQLString } from "graphql";
import { MessageType } from "../typedefs/messages";
import { getManager, Like } from "typeorm";
import { any, filter } from "underscore";

// get kot order list for current date
export const GET_KOT_ORDER_ITEM_COUNT = {
  type: MessageType,
  args: {
    business_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    type: { type: GraphQLString },
    filter_by: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const entityManager = getManager();
    let { business_id, outlet_id, type, filter_by } = args;

    // Base WHERE conditions that are common to both queries
    const baseConditions = `
      DATE(oh.c_ts) = CURDATE() AND
      ((oi.prepared_count <> oi.quantity) OR oi.prepared_count IS NULL) AND
      oi.kotStatus <> 4 AND 
      oi.is_active = '1' AND
      oh.business_id = ? AND
      oi.status IN ('Settled','Draft') AND
      oh.outlet_id = ? AND
      oh.order_status = 2 AND
      oh.is_active = '1'
    `;

    //list total items count by category wise
    if (type == "categorywise_count") {
      let sql = `SELECT 
                      CASE 
                          WHEN p.is_generic = '1' THEN 'Manual'
                          WHEN oi.is_combo <> 0 THEN 'Combo Items'
                          ELSE cat.name 
                      END as main_cat_name,
                      cat.order_by as main_cat_order_no,
                      cat.priority_view,
                      cat.id as main_cat_id,
                      p.prod_name,
                      GROUP_CONCAT(DISTINCT oh.id ORDER BY oh.id) as order_ids,
                      p.id as product_id,
                      COUNT(oi.id) as order_count,
                      SUM(oi.quantity-COALESCE(oi.prepared_count, 0)) as total_quantity,
                      -- Takeaway count based on take_away_qty field
                      SUM(CASE 
                          WHEN oi.take_away_qty > 0 OR oh.is_takeaway = '1' 
                          THEN (oi.quantity-COALESCE(oi.prepared_count, 0))
                          ELSE 0 
                      END) as takeaway_count,
                      -- Dine-in count (non-takeaway items in orders with table_id)
                      SUM(
                          CASE 
                              WHEN oh.table_id <> 0 AND (oi.take_away_qty = 0 OR oi.take_away_qty IS NULL) 
                              THEN (oi.quantity - COALESCE(oi.prepared_count, 0))
                              ELSE 0 
                          END
                      ) as dinein_count,
                      -- Total online orders count
                      SUM(CASE 
                          WHEN oh.order_from = '1' THEN (oi.quantity-COALESCE(oi.prepared_count, 0))
                          ELSE 0 
                      END) as online_order_count,
                      -- Online delivery count
                      SUM(CASE 
                          WHEN oh.order_from = '1' AND oh.order_deliver_type = 'delivery' 
                          THEN (oi.quantity-COALESCE(oi.prepared_count, 0))
                          ELSE 0 
                      END) as online_delivery_count,
                      -- Online pickup count
                      SUM(CASE 
                          WHEN oh.order_from = '1' AND oh.order_deliver_type = 'pickup' 
                          THEN (oi.quantity-COALESCE(oi.prepared_count, 0))
                          ELSE 0 
                      END) as online_pickup_count
                  FROM ps_m_order_hdr oh
                  INNER JOIN ps_m_order_item oi ON oh.id = oi.o_hdr_id
                  INNER JOIN ps_m_product_hdr p ON oi.prod_id = p.id
                  LEFT JOIN ps_m_main_category cat ON p.main_cat_id = cat.id
                  WHERE ${baseConditions}
                  GROUP BY 
                      main_cat_name,
                      cat.priority_view,
                      p.id,
                      p.prod_name,
                      cat.order_by,
                      cat.id
                  ORDER BY
                      CASE WHEN p.is_generic = '1' THEN 1 ELSE 0 END,
                      cat.priority_view,
                      cat.order_by,
                      main_cat_name,
                      total_quantity DESC`;

      var result = await entityManager.query(sql, [business_id, outlet_id]);

      // Transform the flat result into category-wise grouped data
      const groupedData = result.reduce((acc: any, item: any) => {
        const category = item.main_cat_name || "Uncategorized";

        if (!acc[category]) {
          acc[category] = [];
        }

        acc[category].push({
          prod_name: item.prod_name,
          product_id: item.product_id,
          order_count: item.order_count,
          order_ids: item.order_ids,
          total_quantity: item.total_quantity,
          main_cat_id: item.main_cat_id,
          priority_view: item.priority_view,
          takeaway_count: parseInt(item.takeaway_count) || 0,
          dinein_count: parseInt(item.dinein_count) || 0,
          online_order_count: parseInt(item.online_order_count) || 0,
          online_delivery_count: parseInt(item.online_delivery_count) || 0,
          online_pickup_count: parseInt(item.online_pickup_count) || 0,
        });

        return acc;
      }, {});

      var data = {
        successful: 1,
        data: groupedData,
        message: context.contextReq.__("Success"),
      };
      return data;
    } else {
      let filterCondition = "";
      let queryParams = [business_id, outlet_id];
      filter_by = filter_by ? filter_by : "active";

      if (filter_by != "active") {
        filterCondition = `AND (
            (? = 'takeaway' AND (oi.take_away_qty > 0 OR oh.is_takeaway = '1')) OR
            (? = 'dinein' AND oh.table_id <> 0 AND (oi.take_away_qty = 0 OR oi.take_away_qty IS NULL)) OR
            (? = 'pickup' AND oh.order_from = '1' AND oh.order_deliver_type = 'pickup') OR
            (? = 'delivery' AND oh.order_from = '1' AND oh.order_deliver_type = 'delivery')
        )`;
        // Add filter_by parameter 4 times for the 4 conditions
        queryParams.push(filter_by, filter_by, filter_by, filter_by);
      }

      let sql = `SELECT
                     -- Modified product name to show generic_name when available
                     CASE 
                         WHEN p.is_generic = '1' AND oi.generic_name IS NOT NULL AND oi.generic_name != '' 
                         THEN oi.generic_name
                         ELSE p.prod_name 
                     END as prod_name,
                     p.id as product_id,
                     -- Add generic_name field to response
                     oi.generic_name,
                     GROUP_CONCAT(DISTINCT oh.id ORDER BY oh.id) as order_ids,
                     CASE 
                         WHEN p.is_generic = '1' THEN 'Manual'
                         WHEN oi.is_combo <> 0 THEN 'Combo Items'
                         ELSE cat.name 
                     END as main_cat_name,
                     COUNT(oi.id) as order_count,
                     -- Total quantity excluding prepared items
                     SUM(oi.quantity - COALESCE(oi.prepared_count, 0)) as total_quantity,
                     -- Takeaway count based on take_away_qty field  
                     SUM(CASE 
                         WHEN oi.take_away_qty > 0 OR oh.is_takeaway = '1' 
                         THEN (oi.quantity-COALESCE(oi.prepared_count, 0))
                         ELSE 0 
                     END) as takeaway_count,
                     -- Dine-in count (non-takeaway items in orders with table_id)
                     SUM(
                         CASE 
                             WHEN oh.table_id <> 0 AND (oi.take_away_qty = 0 OR oi.take_away_qty IS NULL) 
                             THEN (oi.quantity - COALESCE(oi.prepared_count, 0))
                             ELSE 0 
                         END
                     ) as dinein_count,
                     -- Online orders count
                     SUM(
                         CASE 
                             WHEN oh.order_from = '1' THEN (oi.quantity - COALESCE(oi.prepared_count, 0))
                             ELSE 0 
                         END
                     ) as online_order_count,
                     SUM(CASE 
                             WHEN oh.order_from = '1' AND oh.order_deliver_type = 'delivery' 
                             THEN (oi.quantity-COALESCE(oi.prepared_count, 0))
                             ELSE 0 
                         END) as online_delivery_count,
                         -- Online pickup count
                         SUM(CASE 
                             WHEN oh.order_from = '1' AND oh.order_deliver_type = 'pickup' 
                             THEN (oi.quantity-COALESCE(oi.prepared_count, 0))
                             ELSE 0 
                         END) as online_pickup_count
                FROM ps_m_order_hdr oh
                INNER JOIN ps_m_order_item oi ON oh.id = oi.o_hdr_id
                INNER JOIN ps_m_product_hdr p ON oi.prod_id = p.id
                LEFT JOIN ps_m_main_category cat ON p.main_cat_id = cat.id
                WHERE ${baseConditions}
                ${filterCondition}
                GROUP BY 
                    p.id,
                    p.prod_name,
                    -- Group by generic_name for generic items to separate them
                    CASE 
                        WHEN p.is_generic = '1' THEN oi.generic_name
                        ELSE NULL 
                    END
                ORDER BY 
                    total_quantity DESC`;

      var result = await entityManager.query(sql, queryParams);
      var data = {
        successful: 1,
        data: result,
        message: context.contextReq.__("Success"),
      };
      return data;
    }
  },
};

export const GET_KOT_ORDERS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    search: { type: GraphQLString },
    order_no: { type: GraphQLString },
    today: { type: GraphQLString },
    start_date: { type: GraphQLString },
    end_date: { type: GraphQLString },
    business_id: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    is_machine: { type: GraphQLID },
    terminal_id: { type: GraphQLID },
    offset: { type: GraphQLID },
    limit: { type: GraphQLID },
    kot_display_type: { type: GraphQLString },
    order_by: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    try {
      const entityManager = getManager();
      return await getKOTOrders(entityManager, args, context);
    } catch (error) {
      console.error("Error in GET_KOT_ORDERS:", error);
      throw error;
    }
  },
};

async function getKOTOrders(entityManager: any, args: any, context: any) {
  const { business_id, outlet_id } = args;

  // Build query components
  const { whereClause, queryParams } = buildWhereClause(args);
  const pagination = buildPaginationString(args);

  // Execute all queries concurrently
  const [orders, counts, totalCount] = await Promise.all([
    getOrders(
      entityManager,
      whereClause,
      queryParams,
      args.is_machine,
      args.order_by,
      pagination
    ),
    getOrderCounts(entityManager, business_id, outlet_id),
    getTotalCount(entityManager, whereClause, queryParams),
  ]);

  if (orders.length === 0) {
    return buildResponse(
      {
        result: [],
        total_orders_count: counts,
        totalRecords: 0,
      },
      context
    );
  }

  // Get all order IDs for batch processing
  const orderIds = orders.map((order: any) => order.id);
  const tableIds = orders
    .filter((order: any) => order.table_id !== 0)
    .map((order: any) => order.table_id);

  // Batch fetch related data
  const [orderItems, tableDetails] = await Promise.all([
    batchGetOrderItems(entityManager, orderIds, args),
    batchGetTableDetails(entityManager, tableIds),
  ]);

  // Create lookup maps for faster access
  const tableDetailsMap: any = new Map(
    tableDetails.map((table: any) => [table.id, table])
  );
  // Enrich orders with fetched data
  const enrichedOrders = enrichOrdersWithDetails(
    orders,
    orderItems,
    tableDetailsMap
  );

  return buildResponse(
    {
      result: enrichedOrders,
      total_orders_count: counts,
      totalRecords: totalCount[0].total_records,
    },
    context
  );
}

function buildWhereClause(filters: any) {
  const conditions: string[] = [
    "a.is_active = ?",
    "a.business_id = ?",
    "a.outlet_id = ?",
  ];
  const params: any[] = ["1", filters.business_id, filters.outlet_id];

  if (filters.today === "yes") {
    conditions.push("DATE(a.c_ts) = CURDATE()");
  } else if (filters.order_no) {
    conditions.push("a.order_no = ?");
    params.push(filters.order_no);
  } else if (filters.search) {
    conditions.push("(b.first_name LIKE ? OR b.mobile LIKE ?)");
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  } else if (filters.start_date && filters.end_date) {
    conditions.push(`DATE_FORMAT(a.c_ts, '%Y-%m-%d') BETWEEN ? AND ?`);
    params.push(filters.start_date, filters.end_date);
  }

  // Add KOT display type conditions
  if (filters.kot_display_type) {
    const kotConditions = {
      active: "a.kotstatus in (2,3) and a.order_status = 2",
      completed: "a.kotstatus = 4 and a.order_status = 3",
      take_away:
        "a.kotstatus in (2,3) and a.order_status = 2 AND a.is_takeaway = '1'",
      dinein: "a.kotstatus in (2,3) and a.order_status = 2 AND a.table_id <> 0",
      online_orders:
        "a.kotstatus in (2,3) and a.order_status = 2 AND a.order_from = '1'",
      online_orders_pickup:
        "a.kotstatus in (2,3) and a.order_status = 2 AND a.order_from = '1' AND a.order_deliver_type = 'pickup'",
      online_orders_delivery:
        "a.kotstatus in (2,3) and a.order_status = 2 AND a.order_from = '1' AND a.order_deliver_type = 'delivery'",
    };
    if (kotConditions[filters.kot_display_type as keyof typeof kotConditions]) {
      conditions.push(
        kotConditions[filters.kot_display_type as keyof typeof kotConditions]
      );
    }
  } else {
    conditions.push(
      ` a.order_status in (2,3) AND ((a.order_from = '1' AND a.status IN ('Settled', 'Draft')) OR (a.status in ('Settled', 'kot')))`
    );
  }

  return {
    whereClause: conditions.join(" AND "),
    queryParams: params,
  };
}

async function getOrders(
  entityManager: any,
  whereClause: string,
  params: any[],
  isMachine: string,
  order_by: string,
  pagination: string
) {
  order_by = order_by == "asc" ? " ORDER BY a.id ASC " : " ORDER BY a.id DESC ";

  const sql = `
    SELECT 
      a.id,a.additional_payment_due,a.is_order_in_billing,a.service_charge_amt,concat(COALESCE(bu.first_name, ''), ' ', COALESCE(bu.last_name, '')) as order_process_by, a.service_charge_pct,a.is_recall_order, a.mgnt_disc_amt,
      a.person_email,a.person_mobile,a.person_firstname,a.person_lastname,a.person_address,a.person_streetname,a.person_city,
      a.mgnt_disc_pct, a.order_no, a.total, a.c_ts, a.status, a.order_from, 
      a.order_status, a.order_notes, a.service_person, a.p_type, a.kotstatus,
      b.first_name, b.mobile, b.email, b.profile_img,b.mobile2,b.address3,b.area,b.address2,b.address1, 
      c.name as pay_type,
      CONCAT(COALESCE(d.first_name, ''), ' ', COALESCE(d.last_name, '')) as biller_name,
      CONCAT(COALESCE(cd.first_name, ''), ' ', COALESCE(cd.last_name, '')) as last_update_biller_name,
      a.table_id, a.is_takeaway, a.mgnt_disc_reason, a.other_payment,
      a.kot_ready_time, a.cooking_start_time, a.cooking_end_time, 
      a.cooking_btn_status,a.split_table_id,a.split_table_name, a.order_bill_no,a.customer_type,a.order_deliver_type,a.postcode,a.order_arrival_time,a.deliveroo_order_id,a.deliveroo_display_id,a.deliveroo_status,a.platform,a.fulfillment_type,a.is_remake_order,a.is_asap_order,a.parent_order_id
    FROM ps_m_order_hdr a
    LEFT JOIN ps_m_customers b ON a.customer_id = b.id
    LEFT JOIN ps_m_paytype c ON a.p_type = c.id
    LEFT JOIN ps_m_users d ON d.id = a.biller_id
    LEFT JOIN ps_m_users cd ON cd.id = a.last_update_biller_id
    LEFT JOIN ps_m_users bu on bu.id = a.is_order_in_billing 
    WHERE ${whereClause}
    ${isMachine === "1" ? pagination : order_by}`;

  return entityManager.query(sql, params);
}

async function batchGetOrderItems(
  entityManager: any,
  orderIds: string[],
  args: any
) {
  if (!orderIds.length) return new Map();

  const sql = `
    SELECT 
      oi.o_hdr_id,
      oi.is_combo as combo_id,
      p.cooking_time,
      oi.is_combo,
      c.combo_name,
      oi.is_take_away_item,
      oi.take_away_qty,
      oi.id as item_id,
      oi.prod_id,
      oi.quantity,
      oi.return_quantity,
      oi.generic_name,
      CASE 
        WHEN p.is_generic = '1' THEN 'Manual'
        WHEN oi.is_combo <> 0 THEN 'Combo Items'
        ELSE cat.name 
      END as main_cat_name,
      cat.order_by as main_cat_order_no,
      cat.id as main_cat_id,
      oi.price,
      oi.total_price,
      CASE  
        WHEN p.is_generic = '1' OR oi.prod_id = 0 THEN
          COALESCE(oi.generic_name, 'manual')
        ELSE p.prod_name 
      END AS prod_name,
      p.product_img,
      p.variation_list,
      p.spl_notes,
      oi.sale_unit ,
      oi.sale_unit_value,
      oi.status,
      oi.addon as addOnArray,
      oi.variation,
      oi.kotstatus,
      oi.prepared_count,
      oi.addonTotal,
      oi.comment,
      oi.addonGroupData,oi.item_order_by_no,
      oi.item_modifiers
    FROM ps_m_order_item oi 
    LEFT JOIN ps_m_product_hdr p ON oi.prod_id = p.id 
    LEFT JOIN ps_m_main_category cat ON p.main_cat_id = cat.id 
    LEFT JOIN ps_m_meal_combo c ON c.id = oi.is_combo 
    WHERE oi.is_active = '1' 
    AND oi.business_id = ?
    AND oi.outlet_id = ?
    AND oi.o_hdr_id IN (?)`;

  const items = await entityManager.query(sql, [
    args.business_id,
    args.outlet_id,
    orderIds,
  ]);

  // Group items by order ID
  return await items.reduce(async (accPromise: Promise<any>, item: any) => {
    // Wait for the previous operations to complete
    const acc = await accPromise;

    // Initialize the array for this o_hdr_id if it doesn't exist
    if (!acc[item.o_hdr_id]) {
      acc[item.o_hdr_id] = [];
    }

    // Check if the item has a combo_id
    if (item.combo_id != 0 && item.combo_id != null) {
      let comboorderItemSql =
        "select pc.id,pc.prod_name,pc.price,c.combo_name from ps_m_meal_combo_prod_mapping pm inner join ps_m_product_hdr pc on pc.id=pm.product_id left join ps_m_meal_combo c on c.id=? where pm.combo_id = ?";

      var combo_orderitem_data = await entityManager.query(comboorderItemSql, [
        item.combo_id,
        item.combo_id,
      ]);

      // Assign the result to item.product
      item.combo_products = combo_orderitem_data;
      item.products = combo_orderitem_data;
    }
    // Check if the item has a combo_id
    // if (args.platform == "deliveroo") {
    item.prod_name = item.prod_id == 0 ? item.generic_name : item.prod_name;
    // }

    // Add the item to the appropriate array
    acc[item.o_hdr_id].push(item);

    // Return the updated accumulator
    return acc;
  }, Promise.resolve({}));
}

async function batchGetTableDetails(entityManager: any, tableIds: string[]) {
  if (!tableIds.length) return [];

  const sql = `
    SELECT td.id, td.table_name, td.waiter_name, ta.area_name, 
           tf.floor_name, td.seating_capacity 
    FROM ps_m_table_configuration td 
    JOIN ps_m_table_config_area ta ON td.area = ta.id 
    JOIN ps_m_table_config_floor tf ON ta.floor = tf.id 
    WHERE td.id IN (?)`;

  return entityManager.query(sql, [tableIds]);
}

function enrichOrdersWithDetails(
  orders: any[],
  orderItemsMap: any,
  tableDetailsMap: any
) {
  return orders.map((order) => {
    const enrichedOrder = { ...order };

    // Add table details if applicable
    if (order.table_id !== 0) {
      enrichedOrder.tbl_details = [tableDetailsMap.get(order.table_id) || null];
    }

    // Add product items
    const items = orderItemsMap[order.id] || [];
    enrichedOrder.product_item = items;
    enrichedOrder.enable_timer = items.some(
      (item: any) => item.cooking_time && item.cooking_time !== "00:00:00"
    )
      ? "1"
      : "0";

    // Categorize items
    enrichedOrder.courses = Object.values(
      items.reduce((acc: any, item: any) => {
        const category = item.main_cat_name || "Others";
        if (!acc[category]) {
          acc[category] = {
            header: category,
            main_cat_order_no: item.main_cat_order_no,
            order_item: [],
          };
        }
        acc[category].order_item.push(item);
        return acc;
      }, {})
    ).sort(
      (a: any, b: any) =>
        (a.main_cat_order_no || Infinity) - (b.main_cat_order_no || Infinity)
    );

    return enrichedOrder;
  });
}

async function getOrderCounts(
  entityManager: any,
  business_id: string,
  outlet_id: string
) {
  const sql = `
                SELECT 
              -- Order Level Counts
              COALESCE(SUM(CASE WHEN h.kotstatus = 2 AND h.order_status = 2 THEN 1 ELSE 0 END), 0) AS queue,
              COALESCE(SUM(CASE WHEN h.kotstatus = 3 AND h.order_status = 2 THEN 1 ELSE 0 END), 0) AS preparing,
              COALESCE(SUM(CASE WHEN h.kotstatus = 4 AND h.order_status = 3 THEN 1 ELSE 0 END), 0) AS ready,
              COALESCE(SUM(CASE WHEN h.is_takeaway = 1 AND h.kotStatus IN (2,3) AND h.order_status = 2 THEN 1 ELSE 0 END), 0) AS take_away,
              COALESCE(SUM(CASE WHEN h.table_id != 0 AND h.kotStatus IN (2,3) AND h.order_status = 2 THEN 1 ELSE 0 END), 0) AS dinein,
              COALESCE(SUM(CASE WHEN h.order_from = '1' AND h.kotStatus IN (2,3) AND h.order_status = 2 THEN 1 ELSE 0 END), 0) AS online_order,
              COALESCE(SUM(CASE WHEN h.kotstatus IN (2,3) AND h.order_status = 2 THEN 1 ELSE 0 END), 0) AS active,
              COALESCE(SUM(CASE WHEN h.kotstatus = 4 AND h.order_status = 3 THEN 1 ELSE 0 END), 0) AS completed,
              COALESCE(SUM(CASE WHEN h.order_from = '1' AND h.order_deliver_type = 'pickup' AND h.kotStatus IN (2,3) AND h.order_status = 2 THEN 1 ELSE 0 END), 0) AS online_pickup,
              COALESCE(SUM(CASE WHEN h.order_from = '1' AND h.order_deliver_type = 'delivery' AND h.kotStatus IN (2,3) AND h.order_status = 2 THEN 1 ELSE 0 END), 0) AS online_delivery,
                  -- Online delivery orders ready for dispatch
              COALESCE(SUM(CASE WHEN h.order_from = '1' AND h.order_deliver_type = 'delivery' AND h.kotstatus = 4 AND h.order_status = 3 THEN 1 ELSE 0 END), 0) AS delivery_ready,
                  -- Online pickup orders ready for collection
              COALESCE(SUM(CASE WHEN h.order_from = '1' AND h.order_deliver_type = 'pickup' AND h.kotstatus = 4 AND h.order_status = 3 THEN 1 ELSE 0 END), 0) AS pickup_ready 
            FROM ps_m_order_hdr h
            WHERE h.is_active = '1' 
              AND h.business_id = ?
              AND h.outlet_id = ?
              AND DATE(h.c_ts) = CURDATE()`;

  return entityManager.query(sql, [business_id, outlet_id]);
}

async function getTotalCount(
  entityManager: any,
  whereClause: string,
  params: any[]
) {
  const sql = `
    SELECT COUNT(a.id) as total_records 
    FROM ps_m_order_hdr a 
    WHERE ${whereClause}`;
  return entityManager.query(sql, params);
}

function buildPaginationString(args: any) {
  const offset = Number(args.offset) || 0;
  const limit = Number(args.limit) || 10;
  return `LIMIT ${limit} OFFSET ${offset}`;
}

function buildResponse(data: any, context: any) {
  return {
    successful: 1,
    data,
    message: context.contextReq.__("Success"),
  };
}
