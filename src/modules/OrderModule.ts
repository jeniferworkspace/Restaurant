import { getManager } from "typeorm";
import { result } from "underscore";
import { WebSocketModule } from "../modules/WebSocketModel";
import { platform } from "os";

export class Order {
  // insert order
  insert = (params: any, log_session_id: any, terminal_id: any) => {
    const entityManager = getManager();
    let order_hdr = {
      order_no: params.order_no == undefined ? 0 : params.order_no,
      customer_id: params.customer_id,
      biller_id: params.biller_id,
      p_type: params.p_type,
      transaction_no: params.transaction_no,
      card_machine: params.card_machine,
      tax: params.tax,
      discount: params.discount,
      sub_total: params.sub_total,
      actual_amount: params.actual_amount,
      total: params.total,
      given_amount: params.given_amount,
      balance: params.balance,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
      status: params.status,
      log_session_id:
        params.log_session_id == undefined ? 0 : params.log_session_id,
      terminal_id: params.terminal_id == undefined ? 0 : params.terminal_id,
      table_id: params.table_id,
      is_takeaway: params.is_takeaway,
      split_bill_count: params.split_bill_count,
      miscellaneous: params.miscellaneous,
      miscellaneous_items: params.miscellaneous_items,
      ac_charge: params.ac_charge,
      order_date: params.order_date,
      order_time: params.order_time,
      order_notes: params.order_notes,
      delivery_charge: params.delivery_charge,
      postcode: params.postcode,
      customer_type: params.customer_type,
      order_deliver_type: params.order_deliver_type,
      person_email: params.person_email,
      person_mobile: params.person_mobile,
      person_firstname: params.person_firstname,
      person_lastname: params.person_lastname,
      person_address: params.person_address,
      person_streetname: params.person_streetname,
      person_city: params.person_city,
      // service_person: params.service_person,
      order_from: params.order_from,
      split_table_id: params.split_table_id,
      split_table_name: params.split_table_name,
      service_charge_pct:
        params.service_charge_pct == undefined
          ? 0.0
          : params.service_charge_pct,
      service_charge_amt:
        params.service_charge_amt == undefined
          ? 0.0
          : params.service_charge_amt,
      kotstatus: params.status == "kot" ? 2 : 0,
      order_status: params.status == "kot" ? 2 : 1,
      tip_percentage: params.tip_percentage,
      tip_amount: params.tip_amount,
      order_arrival_time: params.order_arrival_time,
      qr_order_cus_status: params.qr_order_cus_status, //is_finished_order
      last_update_biller_id: params.biller_id,
      session_id: params.session_id,
      is_order_in_billing: 0,
      delivery_pay_type: params.delivery_pay_type,
      transaction_id: params.transaction_id,
      card_terminal_id: params.card_terminal_id,
      card_payment_type: params.card_payment_type,
      deliveroo_order_id: params.deliveroo_order_id,
      deliveroo_display_id: params.deliveroo_display_id,
      platform: params.platform,
      deliveroo_status: params.deliveroo_status,
      mgnt_disc_amt:
        params.mgnt_disc_amt == undefined ? 0.0 : params.mgnt_disc_amt,
      mgnt_disc_pct:
        params.mgnt_disc_pct == undefined ? 0.0 : params.mgnt_disc_pct,
      is_asap_order: params.is_asap_order,
      order_prepare_time: params.order_prepare_time,
      fulfillment_type: params.fulfillment_type,
    };
    let sql = "insert into ps_m_order_hdr set?";
    return entityManager.query(sql, [order_hdr]);
  };
  //insert items
  insertItem = async (paramsObj: any, insertId: any) => {
    var params = paramsObj.order_item;
    const entityManager = getManager();
    try {
      let sql =
        "insert into ps_m_order_item(quantity, price, prod_id,total_price,prepared_count,addon,variation,outlet_id,business_id,addOnTotal,comment,is_combo,variPrice,o_hdr_id,generic_name,is_take_away_item,take_away_qty,biller_id,last_update_biller_id,addonGroupData,status,item_order_by_no,sale_unit,sale_unit_value,item_modifiers,item_prod_id) VALUES ?";
      await entityManager
        .query(sql, [
          params.map((item: any) => {
            // Parse the addOnArray JSON string, add prepared_count to each item, and convert it back to a string
            let modifiedAddOnArray =
              item.addon == "" || item.addon == null || item.addOnArray == null
                ? item.addOnArray
                : JSON.stringify(
                    JSON.parse(item.addOnArray).map((addon: any) => ({
                      ...addon,
                      prepared_count: 0,
                    }))
                  );
            return [
              item.quantity,
              item.price,
              item.prod_id == undefined
                ? item.id
                : typeof item.prod_id === "string"
                ? item.prod_id.match(/\d+/)
                  ? parseInt(item.prod_id.match(/\d+/)[0], 10)
                  : item.prod_id
                : item.prod_id,
              item.total_price == undefined
                ? item.totalPrice
                : item.total_price,
              item.prepared_count,
              modifiedAddOnArray, // Use the modified addOnArray here
              item.variation, // Use the modified addOnArray here
              paramsObj.outlet_id,
              paramsObj.business_id,
              item.addOnTotal,
              item.comment,
              item.is_combo == undefined ? item.combo_id : item.is_combo,
              item.variPrice,
              insertId,
              item.generic_name,
              item.is_take_away_item,
              item.take_away_qty,
              item.biller_id,
              item.last_update_biller_id,
              item.addonGroupData,
              item.status ? item.status : "Draft",
              item.item_order_by_no,
              item.sale_unit,
              item.sale_unit_value,
              item.item_modifiers,
              item.item_prod_id,
            ];
          }),
        ])
        .then((result) => {
          let selectsql = "select * from ps_m_order_hdr where id=?";
          return entityManager.query(selectsql, [insertId]);
        })
        .catch((error) => {
          console.log(error);
          return 0;
        });
    } catch (error) {
      console.log(error);
      return 0;
    }
  };
  updateOrderNo = async (params: any, terminal_id: any, insertId: any) => {
    try {
      const entityManager = getManager();
      let maxno = params.max_order_no;
      let result: any;
      const currentDate = new Date();
      const year = currentDate.getFullYear().toString().slice(-2);
      const month = (currentDate.getMonth() + 1).toString();
      const day = currentDate.getDate().toString();

      const formattedMonth =
        month.length === 1 ? month : month.padStart(2, "0");
      const formattedDay = day.length === 1 ? day : day.padStart(2, "0");

      const formattedDate = `${year}${formattedMonth}${formattedDay}`;
      let odr_no_sql = "select * from ps_m_settings where outlet_id=?";
      try {
        result = await entityManager.query(odr_no_sql, [params.outlet_id]);
        maxno = result[0].max_order_no + 1;
      } catch (error) {
        console.log(error);
        return 0;
      }
      let updateOrderNo = {
        order_no:
          params.order_from == "1"
            ? "EZYODR" + `${maxno}`
            : `${params.business_id}${params.outlet_id}-${formattedDate}-${
                result[0].order_bill_no + 1
              }`,
        order_bill_no: maxno,
      };

      let update_order_sql = "update ps_m_order_hdr set? where id=?";
      let order_res = await entityManager.query(update_order_sql, [
        updateOrderNo,
        insertId,
      ]);
      let updateMaxOrderNo = {
        max_order_no: maxno,
        order_bill_no: result[0].order_bill_no + 1,
      };
      let update_terminal_sql = "update ps_m_settings set ? where outlet_id=?";
      let terminal_res = await entityManager.query(update_terminal_sql, [
        updateMaxOrderNo,
        params.outlet_id,
      ]);
      if (params.is_takeaway == "0" && params.table_id != 0) {
        let tbl_orders = await entityManager.query(
          "select * from ps_m_table_orders where table_id = ?",
          [params.table_id]
        );
        tbl_orders.length > 0
          ? await entityManager.query(
              "update ps_m_table_orders set order_id=? where id=?",
              [insertId, params.split_table_id]
            )
          : "";
      }
      params.order_from == "2"
        ? await entityManager.query(
            "update ps_m_cart_product set order_insert_id = ? where table_id=? and customer_id=?",
            [insertId, params.table_id, params.customer_id]
          )
        : "";

      // return order_res;
      return updateOrderNo;
    } catch (error) {
      console.log(error);
      return 0;
    }
  };
  // insert tax
  insertTax = async (paramsObj: any, insertId: any) => {
    var params = paramsObj.order_tax;
    const entityManager = getManager();
    if (params.length > 0) {
      let sql =
        "insert into ps_m_order_tax(tax_name,tax_pct,tax_amount,return_tax_amount,tax_id,o_hdr_id,outlet_id,business_id) values ?";
      var res = await entityManager
        .query(sql, [
          params.map((item: any) => [
            item.tax_name,
            item.tax_pct,
            item.tax_amount,
            item.return_tax_amount,
            item.id == undefined ? item.tax_id : item.id,
            insertId,
            paramsObj.outlet_id,
            paramsObj.business_id,
          ]),
        ])
        .then((result) => {
          return result;
        })
        .catch((error) => {
          console.log(error);
          return 0;
        });
    } else {
      console.log("Empty tax array");
      return 0;
    }
  };
  //insert splitbill  order
  insertsplitbill = async (
    params: any,
    log_session_id: any,
    terminal_id: any
  ) => {
    const entityManager = getManager();
    let order_splitbill = {
      order_id: params.order_id,
      p_type: params.p_type,
      transaction_no: params.transaction_no,
      card_machine: params.card_machine,
      given_amount: params.given_amount,
      other_payment: params.is_other_pay == 0 ? null : params.other_payment,
      amount: params.amount,
      tip: params.tip,
      balance: params.balance,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
      status: params.status,
      log_session_id: log_session_id,
      terminal_id: terminal_id,
      split_items: params.split_items,
    };
    // update order count
    let updatecount = {
      split_bill_count: params.split_bill_count,
      split_b_type: params.split_bill_type,
    };
    let updatesql = "update ps_m_order_hdr set? where id=?";
    entityManager.query(updatesql, [updatecount, params.order_id]);
    //update amount in order table
    let sql = "insert into ps_m_order_split_bill set?";
    return entityManager.query(sql, [order_splitbill]);
  };

  orderUpdate = async (params: any, log_session_id: any) => {
    const entityManager = getManager();
    const order_hdr = {
      tax: params.tax,
      customer_id: params.customer_id,
      discount: params.discount,
      sub_total: params.sub_total,
      actual_amount: params.actual_amount,
      total: params.total,
      given_amount: params.given_amount,
      balance: params.balance,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
      status: params.status,
      log_session_id: log_session_id,
      table_id: params.table_id,
      is_takeaway: params.is_takeaway,
      kotstatus: params.kotstatus,
      miscellaneous: params.miscellaneous,
      tip_percentage: params.tip_percentage,
      tip_amount: params.tip_amount,
      miscellaneous_items: params.miscellaneous_items,
      ac_charge: params.ac_charge,
      delivery_charge: params.delivery_charge,
      postcode: params.postcode,
      customer_type: params.customer_type,
      order_deliver_type: params.order_deliver_type,
      order_arrival_time: params.order_arrival_time,
      person_email: params.person_email,
      person_mobile: params.person_mobile,
      person_firstname: params.person_firstname,
      person_lastname: params.person_lastname,
      person_address: params.person_address,
      person_streetname: params.person_streetname,
      person_city: params.person_city,
      p_type: params.p_type,
      other_payment: params.is_other_pay == 0 ? null : params.other_payment,
      order_status:
        params.order_from == "1" || params.order_from == "2"
          ? params.order_status == undefined
            ? 1
            : params.order_status
          : params.status == "kot"
          ? params.kotstatus == 4
            ? 3
            : 2
          : params.status == "Draft" && params.kotstatus == 4
          ? 3
          : (params.status == "Settled" && params.order_status == 4) ||
            (params.status == "Settled" && params.is_takeaway == "0")
          ? 4
          : 1,
      service_charge_pct: params.service_charge_pct || 0.0,
      mgnt_disc_amt:
        params.mgnt_disc_amt == undefined ? 0.0 : params.mgnt_disc_amt,
      mgnt_disc_pct:
        params.mgnt_disc_pct == undefined ? 0.0 : params.mgnt_disc_pct,
      service_charge_amt: params.service_charge_amt || 0.0,
      qr_order_cus_status: params.qr_order_cus_status,
      last_update_biller_id: params.last_update_biller_id,
      order_notes: params.order_notes,
      split_table_id: params.split_table_id,
      split_table_name: params.split_table_name,
      delivery_pay_type: params.delivery_pay_type,
      additional_payment_due: params.additional_payment_due,
      is_order_in_billing:
        params.billing_navigation == "payment" ? params.biller_id : 0,
    };
    let sql = "update ps_m_order_hdr set ? where id=?";
    await entityManager.query(sql, [order_hdr, params.id]);
    if (params.table_id != 0) {
      let tbl_orders = await entityManager.query(
        "select * from ps_m_table_orders where order_id=? and table_id=?",
        [params.id, params.table_id]
      );
      tbl_orders.length > 0 &&
      params.split_table_id != 0 &&
      params.split_table_id != undefined
        ? await entityManager.query(
            "update ps_m_table_orders set order_id=? where id=?",
            [params.id, params.split_table_id]
          )
        : params.split_table_id != 0 &&
          params.split_table_id != undefined &&
          params.order_from == "2"
        ? await entityManager.query(
            "update ps_m_table_orders set order_id=? where id=?",
            [params.id, params.split_table_id]
          )
        : "";
    } else if (params.is_takeaway == "1") {
      let tbl_orders = await entityManager.query(
        "select * from ps_m_table_orders where order_id=?",
        [params.id, params.table_id]
      );
      tbl_orders.length > 0
        ? await entityManager.query(
            "update ps_m_table_orders set split_order_status = '1', order_id = 0 where order_id = ?",
            [params.id]
          )
        : "";
    }
    params.order_from == "2"
      ? entityManager.query(
          "update ps_m_cart_product set order_insert_id = ? where table_id=? and customer_id=?",
          [params.id, params.table_id, params.customer_id]
        )
      : "";
    return order_hdr;
  };
  orderUpdateItem = async (paramsObj: any, insertId: any) => {
    const params = paramsObj.order_item;
    let website_order_update =
      paramsObj.order_insert_id == undefined ? "1" : "0";
    const entityManager = getManager();
    try {
      // Get existing items for this order with more details
      const existingItems = await entityManager.query(
        "SELECT id, prod_id, addon, variation, addonGroupData, is_take_away_item, take_away_qty, status, sale_unit, sale_unit_value FROM ps_m_order_item WHERE o_hdr_id = ?",
        [insertId]
      );
      // Helper function to normalize JSON fields - FIXED VERSION
      const normalizeJsonField = (field: any, defaultValue: any) => {
        // Handle null/undefined first
        if (field === null || field === undefined) {
          // Default to empty array for null/undefined
          return JSON.stringify([]);
        }
        if (typeof field === "string") {
          try {
            const parsed = JSON.parse(field);
            return JSON.stringify(parsed);
          } catch (_a) {
            return field;
          }
        }
        return JSON.stringify(field || []);
      };
      const normalizeSaleUnitValue = (value: any) => {
        return value === null || value === undefined ? "NULL" : String(value);
      };
      // Create a function to generate unique item identifier
      const getItemIdentifier = (item: any, isExistingItem = false) => {
        const prodId =
          typeof item.prod_id === "string" && item.prod_id.match(/\d+/)
            ? parseInt(item.prod_id.match(/\d+/)[0], 10)
            : item.prod_id;
        const addon = normalizeJsonField(item.addon || item.addOnArray, []);
        const variation = normalizeJsonField(item.variation, []);
        const addonGroupData = normalizeJsonField(item.addonGroupData, []);
        // Handle takeaway identification based on whether it's existing or new item
        let isTakeAwayItem = 0;
        if (isExistingItem) {
          // For existing items, determine takeaway status based on stored data
          if (
            item.take_away_qty &&
            item.take_away_qty > 0 &&
            !item.is_take_away_item
          ) {
            isTakeAwayItem = 1;
          } else if (item.is_take_away_item) {
            isTakeAwayItem = 1;
          } else {
            isTakeAwayItem = 0;
          }
        } else {
          // For new/payload items, use the provided logic
          if (item.seperate_takeaway === "1" || item.seperate_takeaway === 1) {
            isTakeAwayItem =
              item.is_take_away_item === 1 || item.is_take_away_item === "1"
                ? 1
                : 0;
          } else {
            isTakeAwayItem =
              item.take_away_qty && item.take_away_qty > 0 ? 1 : 0;
          }
        }
        const saleUnit = normalizeSaleUnitValue(item.sale_unit);
        const saleUnitValue = normalizeSaleUnitValue(item.sale_unit_value);
        return `${prodId}_${addon}_${variation}_${addonGroupData}_${isTakeAwayItem}_${saleUnit}_${saleUnitValue}`;
      };
      // Create a map of existing items with their identifiers
      const existingItemsMap = new Map();
      existingItems.forEach((existingItem: any) => {
        const identifier = getItemIdentifier(
          {
            prod_id: existingItem.prod_id,
            addon: existingItem.addon,
            variation: existingItem.variation,
            addonGroupData: existingItem.addonGroupData,
            is_take_away_item: existingItem.is_take_away_item,
            take_away_qty: existingItem.take_away_qty,
            sale_unit: existingItem.sale_unit,
            sale_unit_value: existingItem.sale_unit_value,
          },
          true
        );
        existingItemsMap.set(identifier, existingItem);
      });
      // Create identifiers for payload items to track what should exist
      const payloadItemIdentifiers = new Set();
      params.forEach((item: any) => {
        const identifier = getItemIdentifier(
          paramsObj.order_from == "2"
            ? {
                prod_id: item.prod_id,
                addOnArray: item.addOnArray,
                variation: item.variation,
                addonGroupData: item.addonGroupData,
                is_take_away_item: item.is_take_away_item,
                take_away_qty: item.take_away_qty,
                seperate_takeaway: item.seperate_takeaway || "1",
                sale_unit: item.sale_unit,
                sale_unit_value: item.sale_unit_value,
                item_exists: item.item_exists,
              }
            : {
                prod_id: item.prod_id,
                addOnArray: item.addOnArray,
                variation: item.variation,
                addonGroupData: item.addonGroupData,
                is_take_away_item: item.is_take_away_item,
                take_away_qty: item.take_away_qty,
                seperate_takeaway: item.seperate_takeaway || "1",
                sale_unit: item.sale_unit,
                sale_unit_value: item.sale_unit_value,
              },
          false
        );
        payloadItemIdentifiers.add(identifier);
      });
      // Step 1: Mark items for deletion that are not in the payload
      const itemsToDelete = [];
      for (const [identifier, existingItem] of existingItemsMap) {
        if (!payloadItemIdentifiers.has(identifier)) {
          itemsToDelete.push(existingItem.id);
        }
      }

      console.log(
        itemsToDelete,
        paramsObj.order_from,
        paramsObj.qr_order_update_in_pos,
        "itemsToDeleteitemsToDeleteitemsToDeleteitemsToDeleteitemsToDeleteitemsToDelete"
      );
      // Delete items that are no longer needed
      if (itemsToDelete.length > 0) {
        if (paramsObj.order_from != "2") {
          if (paramsObj.order_insert_id == undefined) {
            await entityManager.query(
              `update ps_m_order_item set status = 'Cancelled' WHERE id IN (${itemsToDelete
                .map(() => "?")
                .join(",")})`,
              itemsToDelete
            );
          } else {
            await entityManager.query(
              `delete from ps_m_order_item  WHERE id IN (${itemsToDelete
                .map(() => "?")
                .join(",")})`,
              itemsToDelete
            );
          }
        } else if (paramsObj.order_from == "2") {
          if (paramsObj.qr_order_update_in_pos == "1") {
            await entityManager.query(
              `update ps_m_order_item set status = 'Cancelled' WHERE id IN (${itemsToDelete
                .map(() => "?")
                .join(",")})`,
              itemsToDelete
            );
          } else if (paramsObj.order_from != "2") {
            await entityManager.query(
              `delete from ps_m_order_item WHERE id IN (${itemsToDelete
                .map(() => "?")
                .join(",")})`,
              itemsToDelete
            );
          }
        }
      }
      // Step 2: Process payload items (update existing or insert new)
      for (const item of params) {
        const prodId =
          typeof item.prod_id === "string" && item.prod_id.match(/\d+/)
            ? parseInt(item.prod_id.match(/\d+/)[0], 10)
            : item.prod_id;
        // Create unique identifier for this payload item
        const itemIdentifier = getItemIdentifier({
          prod_id: item.prod_id,
          addOnArray: item.addOnArray,
          variation: item.variation,
          addonGroupData: item.addonGroupData,
          is_take_away_item: item.is_take_away_item,
          take_away_qty: item.take_away_qty,
          seperate_takeaway: item.seperate_takeaway || "1",
          sale_unit: item.sale_unit,
          sale_unit_value: item.sale_unit_value,
        });
        // Check if this exact item already exists
        const existingItem = existingItemsMap.get(itemIdentifier);
        console.log(
          paramsObj.order_from,
          "orderUpdateItemorderUpdateItemorderUpdateItem"
        );
        // if (
        //   (existingItem && paramsObj.order_from != "2") ||
        //   (existingItem &&
        //     paramsObj.order_from == "2" &&
        //     paramsObj.qr_order_update_in_pos == "1")
        // ) {
        if (existingItem && paramsObj.order_from == "2") {
          console.log(
            item.item_exists,
            "iffffffffffffffffffffffffcccccccccccccccccccccfffffffffffffffffffffffffffffff"
          );
          if (
            existingItem &&
            paramsObj.qr_order_update_in_pos == "1" &&
            item.item_exists == "1"
          ) {
            // Update existing item with new data
            await entityManager.query(
              `UPDATE ps_m_order_item SET 
                  quantity = ?, 
                  price = ?, 
                  total_price = ?, 
                  addon = ?, 
                  kotstatus = ?, 
                  prepared_count = ?, 
                  addOnTotal = ?, 
                  comment = ?, 
                  is_combo = ?, 
                  variPrice = ?, 
                  generic_name = ?, 
                  status = ?,
                  is_take_away_item = ?, 
                  take_away_qty = ?, 
                  variation = ?, 
                  biller_id = ?, 
                  last_update_biller_id = ?, 
                  addonGroupData = ?,
                  item_order_by_no = ?,
                  sale_unit = ?,
                  sale_unit_value = ?
                WHERE id = ?`,
              [
                item.quantity,
                item.price,
                item.total_price || item.totalPrice,
                normalizeJsonField(item.addOnArray, []),
                item.kotstatus,
                item.prepared_count,
                item.addOnTotal,
                item.comment,
                item.is_combo == undefined ? item.combo_id : item.is_combo,
                item.variPrice,
                item.generic_name,
                item.status || "Draft",
                item.is_take_away_item,
                item.take_away_qty,
                normalizeJsonField(item.variation, []) == "null"
                  ? null
                  : normalizeJsonField(item.variation, []),
                item.biller_id,
                item.last_update_biller_id,
                normalizeJsonField(item.addonGroupData, []),
                item.item_order_by_no,
                item.sale_unit,
                item.sale_unit_value,
                existingItem.id,
              ]
            );
          } else {
            console.log(
              paramsObj.order_from,
              "esessesesssssssssssssssssssssssssssssssssssssfffff"
            );
            // Insert new item
            await entityManager.query(
              `INSERT INTO ps_m_order_item(
                  quantity, price, total_price, prod_id, addon, kotstatus, 
                  prepared_count, o_hdr_id, outlet_id, business_id, addOnTotal, 
                  comment, is_combo, variPrice, generic_name, status,
                  is_take_away_item, take_away_qty, variation, biller_id, 
                  last_update_biller_id, addonGroupData, item_order_by_no, sale_unit, sale_unit_value
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                item.quantity,
                item.price,
                item.total_price || item.totalPrice,
                prodId,
                normalizeJsonField(item.addOnArray, []),
                item.kotstatus,
                item.prepared_count,
                insertId,
                paramsObj.outlet_id,
                paramsObj.business_id,
                item.addOnTotal,
                item.comment,
                item.is_combo == undefined ? item.combo_id : item.is_combo,
                item.variPrice,
                item.generic_name,
                item.status || "Draft",
                item.is_take_away_item,
                item.take_away_qty,
                normalizeJsonField(item.variation, []) == "null"
                  ? null
                  : normalizeJsonField(item.variation, []),
                item.biller_id,
                item.last_update_biller_id,
                normalizeJsonField(item.addonGroupData, []),
                item.item_order_by_no,
                item.sale_unit,
                item.sale_unit_value,
              ]
            );
          }
        } else {
          if (existingItem) {
            console.log(
              paramsObj.order_from,
              "ifffffffffffffffffffffffffffffffffffffffffffffffffffffff"
            );
            // Update existing item with new data
            await entityManager.query(
              `UPDATE ps_m_order_item SET 
                  quantity = ?, 
                  price = ?, 
                  total_price = ?, 
                  addon = ?, 
                  kotstatus = ?, 
                  prepared_count = ?, 
                  addOnTotal = ?, 
                  comment = ?, 
                  is_combo = ?, 
                  variPrice = ?, 
                  generic_name = ?, 
                  status = ?,
                  is_take_away_item = ?, 
                  take_away_qty = ?, 
                  variation = ?, 
                  biller_id = ?, 
                  last_update_biller_id = ?, 
                  addonGroupData = ?,
                  item_order_by_no = ?,
                  sale_unit = ?,
                  sale_unit_value = ?
                WHERE id = ?`,
              [
                item.quantity,
                item.price,
                item.total_price || item.totalPrice,
                normalizeJsonField(item.addOnArray, []),
                item.kotstatus,
                item.prepared_count,
                item.addOnTotal,
                item.comment,
                item.is_combo == undefined ? item.combo_id : item.is_combo,
                item.variPrice,
                item.generic_name,
                item.status || "Draft",
                item.is_take_away_item,
                item.take_away_qty,
                normalizeJsonField(item.variation, []) == "null"
                  ? null
                  : normalizeJsonField(item.variation, []),
                item.biller_id,
                item.last_update_biller_id,
                normalizeJsonField(item.addonGroupData, []),
                item.item_order_by_no,
                item.sale_unit,
                item.sale_unit_value,
                existingItem.id,
              ]
            );
          } else {
            console.log(
              paramsObj.order_from,
              "esessesesssssssssssssssssssssssssssssssssssssfffff"
            );
            // Insert new item
            await entityManager.query(
              `INSERT INTO ps_m_order_item(
                  quantity, price, total_price, prod_id, addon, kotstatus, 
                  prepared_count, o_hdr_id, outlet_id, business_id, addOnTotal, 
                  comment, is_combo, variPrice, generic_name, status,
                  is_take_away_item, take_away_qty, variation, biller_id, 
                  last_update_biller_id, addonGroupData, item_order_by_no, sale_unit, sale_unit_value
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                item.quantity,
                item.price,
                item.total_price || item.totalPrice,
                prodId,
                normalizeJsonField(item.addOnArray, []),
                item.kotstatus,
                item.prepared_count,
                insertId,
                paramsObj.outlet_id,
                paramsObj.business_id,
                item.addOnTotal,
                item.comment,
                item.is_combo == undefined ? item.combo_id : item.is_combo,
                item.variPrice,
                item.generic_name,
                item.status || "Draft",
                item.is_take_away_item,
                item.take_away_qty,
                normalizeJsonField(item.variation, []) == "null"
                  ? null
                  : normalizeJsonField(item.variation, []),
                item.biller_id,
                item.last_update_biller_id,
                normalizeJsonField(item.addonGroupData, []),
                item.item_order_by_no,
                item.sale_unit,
                item.sale_unit_value,
              ]
            );
          }
        }
      }
      return 1; // return success status
    } catch (error) {
      console.error("Error in orderUpdateItem:", error);
      return 0; // return failure status
    }
  };
  //waiter Modify Item
  UpdateOrderItem = async (param: any) => {
    const params = param;
    const entityManager = getManager();
    try {
      // Get existing items for this order with more details
      const existingItems = await entityManager.query(
        "SELECT id, prod_id, addon, variation, addonGroupData, is_take_away_item, take_away_qty, status, sale_unit, sale_unit_value FROM ps_m_order_item WHERE o_hdr_id = ?",
        [param.order_id]
      );
      // Helper function to normalize JSON fields - FIXED VERSION
      const normalizeJsonField = (field: any, defaultValue: any) => {
        // Handle null/undefined first
        if (field === null || field === undefined) {
          // Default to empty array for null/undefined
          return JSON.stringify([]);
        }
        if (typeof field === "string") {
          try {
            const parsed = JSON.parse(field);
            return JSON.stringify(parsed);
          } catch (_a) {
            return field;
          }
        }
        return JSON.stringify(field || []);
      };
      const normalizeSaleUnitValue = (value: any) => {
        return value === null || value === undefined ? "NULL" : String(value);
      };
      // Create a function to generate unique item identifier
      const getItemIdentifier = (item: any, isExistingItem = false) => {
        const prodId =
          typeof item.prod_id === "string" && item.prod_id.match(/\d+/)
            ? parseInt(item.prod_id.match(/\d+/)[0], 10)
            : item.prod_id;
        const addon = normalizeJsonField(item.addon || item.addOnArray, []);
        const variation = normalizeJsonField(item.variation, []);
        const addonGroupData = normalizeJsonField(item.addonGroupData, []);
        // Handle takeaway identification based on whether it's existing or new item
        let isTakeAwayItem = 0;
        if (isExistingItem) {
          // For existing items, determine takeaway status based on stored data
          if (
            item.take_away_qty &&
            item.take_away_qty > 0 &&
            !item.is_take_away_item
          ) {
            isTakeAwayItem = 1;
          } else if (item.is_take_away_item) {
            isTakeAwayItem = 1;
          } else {
            isTakeAwayItem = 0;
          }
        } else {
          // For new/payload items, use the provided logic
          if (item.seperate_takeaway === "1" || item.seperate_takeaway === 1) {
            isTakeAwayItem =
              item.is_take_away_item === 1 || item.is_take_away_item === "1"
                ? 1
                : 0;
          } else {
            isTakeAwayItem =
              item.take_away_qty && item.take_away_qty > 0 ? 1 : 0;
          }
        }
        const saleUnit = normalizeSaleUnitValue(item.sale_unit);
        const saleUnitValue = normalizeSaleUnitValue(item.sale_unit_value);
        return `${prodId}_${addon}_${variation}_${addonGroupData}_${isTakeAwayItem}_${saleUnit}_${saleUnitValue}`;
      };
      // Create a map of existing items with their identifiers
      const existingItemsMap = new Map();
      existingItems.forEach((existingItem: any) => {
        const identifier = getItemIdentifier(
          {
            prod_id: existingItem.prod_id,
            addon: existingItem.addon,
            variation: existingItem.variation,
            addonGroupData: existingItem.addonGroupData,
            is_take_away_item: existingItem.is_take_away_item,
            take_away_qty: existingItem.take_away_qty,
            sale_unit: existingItem.sale_unit,
            sale_unit_value: existingItem.sale_unit_value,
          },
          true
        );
        existingItemsMap.set(identifier, existingItem);
      });
      // Create identifiers for payload items to track what should exist
      const payloadItemIdentifiers = new Set();
      // params.forEach((item) => {
      const identifier = getItemIdentifier(
        {
          prod_id: params.prod_id,
          addOnArray: params.addOnArray,
          variation: params.variation,
          addonGroupData: params.addonGroupData,
          is_take_away_item: params.is_take_away_item,
          take_away_qty: params.take_away_qty,
          seperate_takeaway: params.seperate_takeaway || "1",
          sale_unit: params.sale_unit,
          sale_unit_value: params.sale_unit_value,
        },
        false
      );
      payloadItemIdentifiers.add(identifier);
      // });
      // Step 1: Mark items for deletion that are not in the payload
      const itemsToDelete = [];
      for (const [identifier, existingItem] of existingItemsMap) {
        if (!payloadItemIdentifiers.has(identifier)) {
          itemsToDelete.push(existingItem.id);
        }
      }
      // Delete items that are no longer needed
      if (itemsToDelete.length > 0) {
        // if (param.order_insert_id == undefined) {
        //     await entityManager.query(`update ps_m_order_item set status = 'Cancelled' WHERE id IN (${itemsToDelete
        //         .map(() => "?")
        //         .join(",")})`, itemsToDelete);
        // }
        // else {
        //     await entityManager.query(`delete from ps_m_order_item  WHERE id IN (${itemsToDelete
        //         .map(() => "?")
        //         .join(",")})`, itemsToDelete);
        // }
      }
      // Step 2: Process payload items (update existing or insert new)
      // for (const item of params) { //////////////////
      const prodId =
        typeof param.prod_id === "string" && param.prod_id.match(/\d+/)
          ? parseInt(param.prod_id.match(/\d+/)[0], 10)
          : param.prod_id;
      // Create unique identifier for this payload item
      const itemIdentifier = getItemIdentifier({
        prod_id: param.prod_id,
        addOnArray: param.addOnArray,
        variation: param.variation,
        addonGroupData: param.addonGroupData,
        is_take_away_item: param.is_take_away_item,
        take_away_qty: param.take_away_qty,
        seperate_takeaway: param.seperate_takeaway || "1",
        sale_unit: param.sale_unit,
        sale_unit_value: param.sale_unit_value,
      });
      // Check if this exact item already exists
      const existingItem = existingItemsMap.get(itemIdentifier);
      // if (existingItem) {
      // Update existing item with new data
      await entityManager.query(
        `UPDATE ps_m_order_item SET 
                         quantity = ?, 
                         price = ?, 
                         total_price = ?, 
                         addon = ?, 
                         kotstatus = ?, 
                         prepared_count = ?, 
                         addOnTotal = ?, 
                         comment = ?, 
                         is_combo = ?, 
                         variPrice = ?, 
                         generic_name = ?, 
                         status = ?,
                         is_take_away_item = ?, 
                         take_away_qty = ?, 
                         variation = ?, 
                         biller_id = ?, 
                         last_update_biller_id = ?, 
                         addonGroupData = ?,
                         item_order_by_no = ?,
                         sale_unit = ?,
                         sale_unit_value = ?
                       WHERE id = ?`,
        [
          params.quantity,
          params.price,
          params.total_price || params.totalPrice,
          normalizeJsonField(params.addOnArray, []),
          params.kotstatus,
          params.prepared_count,
          params.addOnTotal,
          params.comment,
          params.is_combo == undefined ? params.combo_id : params.is_combo,
          params.variPrice,
          params.generic_name,
          params.status || "Draft",
          params.is_take_away_item,
          params.take_away_qty,
          normalizeJsonField(params.variation, []) == "null"
            ? null
            : normalizeJsonField(params.variation, []),
          params.biller_id,
          params.last_update_biller_id,
          normalizeJsonField(params.addonGroupData, []),
          params.item_order_by_no,
          params.sale_unit,
          params.sale_unit_value,
          params.item_id,
        ]
      );

      // } else {
      //   // Insert new item
      //   await entityManager.query(
      //     `INSERT INTO ps_m_order_item(
      //                 quantity, price, total_price, prod_id, addon, kotstatus,
      //                 prepared_count, o_hdr_id, outlet_id, business_id, addOnTotal,
      //                 comment, is_combo, variPrice, generic_name, status,
      //                 is_take_away_item, take_away_qty, variation, biller_id,
      //                 last_update_biller_id, addonGroupData, item_order_by_no, sale_unit, sale_unit_value
      //               ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      //     [
      //       param.quantity,
      //       param.price,
      //       param.total_price || param.totalPrice,
      //       prodId,
      //       normalizeJsonField(param.addOnArray, []),
      //       param.kotstatus,
      //       param.prepared_count,
      //       param.order_id,
      //       param.outlet_id,
      //       param.business_id,
      //       param.addOnTotal,
      //       param.comment,
      //       param.is_combo == undefined ? param.combo_id : param.is_combo,
      //       param.variPrice,
      //       param.generic_name,
      //       param.status || "Draft",
      //       param.is_take_away_item,
      //       param.take_away_qty,
      //       normalizeJsonField(param.variation, []) == "null"
      //         ? null
      //         : normalizeJsonField(param.variation, []),
      //       param.biller_id,
      //       param.last_update_biller_id,
      //       normalizeJsonField(param.addonGroupData, []),
      //       param.item_order_by_no,
      //       param.sale_unit,
      //       param.sale_unit_value,
      //     ]
      //   );
      // }
      // }
      return 1; // return success status
    } catch (error) {
      console.error("Error in orderUpdateItem:", error);
      return 0; // return failure status
    }
  };
  //update tax
  orderUpdateTax = async (paramsObj: any, insertId: any) => {
    const params = paramsObj.order_tax;
    const entityManager = getManager();
    if (params.length === 0) return 0; // If no taxes, return early
    try {
      await entityManager.query("delete from ps_m_order_tax where o_hdr_id=?", [
        insertId,
      ]);
      const taxValues = params.map((item: any) => [
        item.tax_name,
        item.tax_pct,
        item.tax_amount,
        item.return_tax_amount,
        item.id == undefined ? item.tax_id : item.id,
        insertId,
        paramsObj.outlet_id,
        paramsObj.business_id,
      ]);
      const sql = `insert into ps_m_order_tax(tax_name, tax_pct, tax_amount, return_tax_amount, tax_id, o_hdr_id, outlet_id, business_id) values ?`;
      await entityManager.query(sql, [taxValues]);
      return 1;
    } catch (error) {
      console.error(error);
      return 0;
    }
  };
  // if id undefined get all order list else get order by id
  get = async (req: any) => {
    const entityManager = getManager();
    try {
      if (req.params.id == undefined) {
        let offset =
          req.query.offset == undefined ||
          req.query.offset == "" ||
          req.query.offset == 0
            ? 0
            : Number(req.query.offset);
        let limit =
          req.query.limit == undefined || req.query.limit == ""
            ? 10
            : Number(req.query.limit);
        let search = req.query.search;
        let order_no = req.query.order_no;
        let order_type = req.query.order_type;
        let status = req.query.status;
        let pay_type = req.query.pay_type;
        let start_date = req.query.start_date;
        let end_date = req.query.end_date;
        let request_from = req.query.request_from;
        let business_id = req.query.business_id;
        let outlet_id = req.query.outlet_id;
        // Build filter conditions
        let filter_order = "";
        let search_case = "";
        if (search == undefined || search == "") {
          filter_order =
            request_from == "1"
              ? "and customer_id=" +
                req.query.customer_id +
                " and order_from='1' "
              : order_type == "kot"
              ? "and a.order_status in (2,3)"
              : order_type == "online_order"
              ? "and a.order_from = '1' "
              : "and a.order_status not in (2,3) and (a.order_from IS NULL or a.order_from='1')";
        } else {
          filter_order =
            order_type == "kot"
              ? "and a.order_status = 2"
              : order_type == "online_order"
              ? "and a.order_from = '1' "
              : "";
          search_case =
            search == "order_no"
              ? "AND a.order_no = '" + order_no + "'"
              : search == "status"
              ? order_type == "all"
                ? `AND a.status = '${status}'`
                : order_type == "kot"
                ? status == 2
                  ? `AND a.kotstatus in (0, ${status})`
                  : `AND a.kotstatus in (${status})`
                : order_type == "online_order"
                ? `AND a.order_status = ${status}`
                : ""
              : search == "pay_type"
              ? "AND c.name = '" + pay_type + "'"
              : search == "date"
              ? `AND DATE_FORMAT(a.c_ts, '%Y-%m-%d') BETWEEN '${start_date}' AND '${end_date}'`
              : "";
        }
        // OPTIMIZATION 1: Single optimized query with all JOINs and subqueries
        var order_sql = `
             SELECT 
                 -- Count query as subquery (only executed once)
                 (SELECT count(*) 
                  FROM ps_m_order_hdr a 
                  LEFT JOIN ps_m_customers b ON a.customer_id = b.id 
                  LEFT JOIN ps_m_paytype c ON c.id = a.p_type 
                  LEFT JOIN ps_m_users d ON d.id = a.biller_id 
                  WHERE a.is_active='1' AND a.business_id=? AND a.outlet_id=? ${filter_order} ${search_case}
                 ) as total_count,
                 
                 -- Main order data
                 a.card_payment_type, a.due_amount, a.biller_id, a.order_from,
                 a.person_email, a.person_mobile, a.person_firstname, a.person_lastname,
                 a.order_status, a.customer_type, a.order_deliver_type,
                 a.rtn_sub_total as retTotBil, a.delivery_charge, a.refund_type,
                 a.return_total, a.id, a.order_no, a.total, a.status, a.tax,
                 a.discount, a.sub_total, a.actual_amount, a.given_amount,
                 a.balance, a.p_type, a.kotstatus, a.is_takeaway, a.table_id,
                 a.tip_amount, a.order_date as date, a.order_time as time,
                 a.other_payment, a.delivery_pay_type, a.person_streetname,
                 a.person_city, a.person_address,a.deliveroo_order_id,a.deliveroo_display_id,a.deliveroo_status,a.platform,a.fulfillment_type,a.is_remake_order,a.order_prepare_time,a.is_asap_order,a.parent_order_id,
                 
                 -- Customer data
                 b.first_name, b.last_name, b.mobile,
                 
                 -- Payment type
                 c.name as pay_type,
                 
                 -- Biller name
                -- CONCAT(COALESCE(d.first_name, ''), ' ', COALESCE(d.last_name, '')) as biller_name,
                 CONCAT_WS(' ', NULLIF(TRIM(d.first_name), ''), NULLIF(TRIM(d.last_name), '')) as biller_name,
                 -- Formatted dates
                 DATE_FORMAT(a.c_ts, '%d-%m-%Y') as created_date,
                 TIME_FORMAT(a.c_ts, '%H:%i:%s') as created_time,
                 
                 -- OPTIMIZATION 2: Get table details in main query
                 td.table_name, td.waiter_name, td.area as table_area_id,
                 td.seating_capacity, td.is_ac, td.status as table_status,
                 ta.area_name, ta.floor as floor_id,
                 tf.floor_name,
                 
                 -- OPTIMIZATION 3: Get order items count in main query
                 COALESCE(oi_count.order_items, 0) as order_items
                 
             FROM ps_m_order_hdr a 
             LEFT JOIN ps_m_customers b ON a.customer_id = b.id 
             LEFT JOIN ps_m_paytype c ON c.id = a.p_type 
             LEFT JOIN ps_m_users d ON d.id = a.biller_id 
             LEFT JOIN ps_m_users cd ON cd.id = a.last_update_biller_id 
             LEFT JOIN ps_m_users bu ON bu.id = a.is_order_in_billing
             
             -- Table details JOIN (only when table_id > 0)
             LEFT JOIN ps_m_table_configuration td ON a.table_id = td.id AND a.table_id > 0
             LEFT JOIN ps_m_table_config_area ta ON td.area = ta.id
             LEFT JOIN ps_m_table_config_floor tf ON ta.floor = tf.id
             
             -- Order items count subquery
             LEFT JOIN (
                 SELECT o_hdr_id, COUNT(id) as order_items
                 FROM ps_m_order_item 
                 WHERE is_active='1' AND business_id=? AND outlet_id=?
                 GROUP BY o_hdr_id
             ) oi_count ON a.id = oi_count.o_hdr_id
             
             WHERE a.is_active=? AND a.business_id=? AND a.outlet_id=? 
             ${filter_order} ${search_case}
             ORDER BY a.id DESC 
             LIMIT ${limit} OFFSET ${offset}
         `;
        try {
          // OPTIMIZATION 4: Single database call instead of N+2 calls
          var result = await entityManager.query(order_sql, [
            business_id,
            outlet_id, // for count subquery
            business_id,
            outlet_id, // for order items subquery
            "1",
            business_id,
            outlet_id, // for main query
          ]);
          if (result.length > 0) {
            // OPTIMIZATION 5: Process table details without additional queries
            result.forEach((row: any) => {
              if (row.table_id && row.table_id > 0) {
                row.tbl_details = [
                  {
                    id: row.table_id,
                    table_name: row.table_name,
                    waiter_name: row.waiter_name,
                    area: row.table_area_id,
                    area_name: row.area_name,
                    floor: row.floor_id,
                    floor_name: row.floor_name,
                    status: row.table_status,
                    order_id: row.id,
                    seating_capacity: row.seating_capacity,
                    is_ac: row.is_ac,
                  },
                ];
              } else {
                row.tbl_details = [];
              }
              // Clean up the extra fields we don't need in final response
              delete row.table_name;
              delete row.waiter_name;
              delete row.table_area_id;
              delete row.area_name;
              delete row.floor_id;
              delete row.floor_name;
              delete row.table_status;
              delete row.seating_capacity;
              delete row.is_ac;
            });
          }
          return {
            successful: 1,
            data: result || [],
            message: "Success",
          };
        } catch (error) {
          console.error("Database query error:", error);
          return {
            successful: 0,
            data: [],
            message: "Database error occurred",
          };
        }
      } else {
        var sql = `select a.customer_id,a.card_payment_type,a.card_terminal_id,a.additional_payment_due,a.delivery_pay_type,a.transaction_id,a.is_order_in_billing,b.mobile2,b.address3,b.area,concat(COALESCE(bu.first_name, ''), ' ', COALESCE(bu.last_name, '')) as order_process_by,a.person_email,a.split_table_id,a.split_table_name,a.person_mobile,a.person_firstname,a.person_lastname,a.person_streetname,a.person_city,a.person_address,a.customer_type,a.order_deliver_type,b.zipcode,a.postcode,a.order_arrival_time,a.reason,a.biller_id,a.transaction_no,a.order_from,a.order_notes,a.service_person,a.delivery_charge,a.order_status,a.card_machine,a.due_amount,a.refund_type,a.return_total,a.id,a.order_no,a.total,a.status,a.tax,a.discount,a.mgnt_disc_amt,a.mgnt_disc_pct,a.mgnt_disc_pct,a.mgnt_disc_amt,a.service_charge_pct,a.service_charge_amt,a.return_service_charge,a.platform,a.sub_total,a.actual_amount,a.given_amount,a.balance,a.p_type,a.kotstatus,a.deliveroo_order_id,a.deliveroo_display_id,a.deliveroo_status,a.platform,a.fulfillment_type,a.is_remake_order,a.order_prepare_time,a.is_asap_order,a.parent_order_id,a.is_takeaway,a.table_id,if(a.p_type = 0 and a.status ='Settled' and a.status ='Returned',a.other_payment,c.name) as pay_type,b.first_name,a.cooking_btn_status,a.cooking_end_time,a.cooking_start_time,b.last_name,b.email,b.address1,b.address2,b.state,b.area,b.mobile,b.profile_img,CONCAT_WS(' ', NULLIF(TRIM(d.first_name), ''), NULLIF(TRIM(d.last_name), '')) as biller_name,CONCAT_WS(' ', NULLIF(TRIM(cd.first_name), ''), NULLIF(TRIM(cd.last_name), '')) as last_update_biller_name,CONCAT_WS(' ', NULLIF(TRIM(rd.first_name), ''), NULLIF(TRIM(rd.last_name), '')) as rtn_cancel_biller_name,a.discount,a.coupon_code,a.coupon_discount,a.redeem_points,a.redeem_value,a.loyalty_points,a.rtn_sub_total as retTotBil,b.loyalty_points as cust_loyalty_points,DATE_FORMAT(a.c_ts, '%d-%m-%Y') as created_date,TIME_FORMAT(a.c_ts, '%H:%i:%s') as created_time,a.order_date as date,a.qr_order_cus_status,a.order_time as time, f.disc_name, e.disc_value,a.miscellaneous,a.miscellaneous_items,a.tip_amount,a.tip_percentage,a.qr_order_cus_status,a.other_payment,a.ac_charge,a.order_bill_no,a.mgnt_disc_reason,  COALESCE(oi_count.order_items, 0) as order_items, COALESCE(oi_cancel_count.cancel_order_items, 0) as cancel_order_items from ps_m_order_hdr a left join ps_m_customers b on a.customer_id= b.id left join ps_m_paytype c on c.id = a.p_type left join ps_m_users d on d.id = a.biller_id left join ps_m_users cd on cd.id = a.last_update_biller_id left join ps_m_users bu on bu.id = a.is_order_in_billing left join ps_m_coupons e on e.coupon_code = a.coupon_code left join ps_m_disctype f on f.id = e.disc_type_id LEFT JOIN ps_m_users rd ON rd.id = a.rtn_cancel_biller_id  LEFT JOIN (SELECT o_hdr_id, COUNT(id) as order_items FROM ps_m_order_item WHERE is_active='1' and o_hdr_id=? GROUP BY o_hdr_id) oi_count ON a.id = oi_count.o_hdr_id  LEFT JOIN (SELECT o_hdr_id, COUNT(id) as cancel_order_items FROM ps_m_order_item WHERE is_active='1' AND o_hdr_id=? AND status='Cancelled' GROUP BY o_hdr_id ) oi_cancel_count ON a.id = oi_cancel_count.o_hdr_id where a.id=?`;
        var orderhdr_data = await entityManager.query(sql, [
          req.params.id,
          req.params.id,
          req.params.id,
        ]);
        let orderItemSql =
          "SELECT b.prod_id as id,cart_p.id as cart_prod_id,cart_p.session_id as session_id,cart_p.customer_id as customer_id,cart_p.order_insert_id,d.price as product_unit_price,b.sale_unit,b.sale_unit_value,d.enable_metric_mass,d.unit,d.unit_value,b.is_take_away_item,b.item_order_by_no,b.take_away_qty,b.return_totalPrice,b.is_combo as combo_id,b.id as item_id,b.is_combo,b.prod_id,b.quantity,b.return_quantity,b.price,b.total_price,d.cooking_time,b.addOnTotal,d.is_generic,(CASE  WHEN d.is_generic = '1' THEN  CASE  WHEN b.generic_name IS NULL THEN 'manual' ELSE b.generic_name END ELSE d.prod_name END) AS prod_name,b.generic_name,b.status,b.addon as addOnArray,b.addonGroupData,b.comment,(CASE WHEN d.is_generic = '1' THEN 'Manual' WHEN b.is_combo <> 0 THEN 'Combo Items' ELSE cat.name END) as main_cat_name,cat.order_by as main_cat_order_no,cat.id as main_cat_id,d.addon as addon_list,d.variation_list,d.is_addon_group_enabled,d.addonGroup,b.addon,b.variation,b.kotstatus,d.cat_id,c.cat_name,b.prepared_count,d.spl_notes,d.type,b.variPrice,d.disc_amount,disc.disc_name,d.item_type,IF(d.disc_amount = 0, 0, GREATEST(0, (d.price - (CASE WHEN disc.disc_name = 'Percentage' AND d.disc_amount != 0 THEN (d.price * d.disc_amount / 100) WHEN disc.disc_name = 'Fixed Amount' AND d.disc_amount != 0 THEN d.disc_amount ELSE 0 END)))) as discount_price,CONCAT_WS(' ', NULLIF(TRIM(u.first_name), ''), NULLIF(TRIM(u.last_name), '')) as biller_name,CONCAT_WS(' ', NULLIF(TRIM(bu.first_name), ''), NULLIF(TRIM(bu.last_name), '')) as last_update_biller_name,b.biller_id,b.last_update_biller_id,b.item_modifiers,b.item_prod_id FROM ps_m_order_item b left join ps_m_product_hdr d on b.prod_id = d.id left join ps_m_cart_product cart_p on cart_p.prod_id = b.prod_id and cart_p.order_insert_id = " +
          orderhdr_data[0].id +
          " and cart_p.id = (SELECT MIN(id) FROM ps_m_cart_product WHERE prod_id = b.prod_id AND order_insert_id = " +
          orderhdr_data[0].id +
          ") left join ps_m_main_category cat on d.main_cat_id=cat.id left join ps_m_category c on d.cat_id = c.id left join ps_m_disctype disc on d.disc_type_id = disc.id left join ps_m_users u on u.id = b.biller_id left join ps_m_users bu on bu.id = b.last_update_biller_id where b.is_active=? and b.o_hdr_id=?";
        var orderitem_data = await entityManager.query(orderItemSql, [
          "1",
          orderhdr_data[0].id,
        ]);
        let item_return_count = 0;
        console.log(
          orderhdr_data[0].platform,
          "orderhdr_data[0].platformorderhdr_data[0].platform"
        );
        for (let i = 0; i < orderitem_data.length; i++) {
          if (
            orderitem_data[i].combo_id != 0 &&
            orderitem_data[i].combo_id != null
          ) {
            let comboorderItemSql =
              " select pc.id,pc.prod_name,pc.price,c.combo_name,c.item_type from ps_m_meal_combo_prod_mapping pm inner join ps_m_product_hdr pc on pc.id=pm.product_id left join ps_m_meal_combo c on c.id=? where pm.combo_id = ?";
            var combo_orderitem_data = await entityManager.query(
              comboorderItemSql,
              [orderitem_data[i].combo_id, orderitem_data[i].combo_id]
            );
            orderitem_data[i]["prod_name"] = combo_orderitem_data[0].combo_name;
            orderitem_data[i]["combo_name"] =
              combo_orderitem_data[0].combo_name;
            orderitem_data[i]["id"] = `c_${orderitem_data[i].id}`;
            orderitem_data[i].disc_amount = "0";
            orderitem_data[i].disc_name = null;
            orderitem_data[i]["product"] = combo_orderitem_data;
            orderitem_data[i]["item_type"] = combo_orderitem_data[0].item_type;
            orderhdr_data[0]["combo_order_item"] = combo_orderitem_data;
            orderhdr_data[0]["discount_price"] = 0.0;
          } else if (
            orderitem_data[i].is_generic == "1" ||
            orderhdr_data[0].platform == "deliveroo"
          ) {
            orderitem_data[i]["prod_name"] = orderitem_data[i].generic_name;
          } else {
            orderitem_data[i]["product"] = [];
            orderhdr_data[0]["combo_order_item"] = [];
          }
          item_return_count =
            orderitem_data[i].status == "Returned"
              ? item_return_count + 1
              : item_return_count;
        }
        let ordertaxSql = "select * from ps_m_order_tax where o_hdr_id=?";
        var ordertax_data = await entityManager.query(ordertaxSql, [
          req.params.id,
        ]);
        if (orderhdr_data.table_id != 0) {
          let sql =
            "select td.id,td.table_name,td.waiter_name,td.is_ac,td.area,ta.area_name,ta.floor,tf.floor_name,td.status,td.order_id,td.seating_capacity from ps_m_table_configuration td inner join ps_m_table_config_area ta on td.area=ta.id inner join ps_m_table_config_floor tf on ta.floor = tf.id where td.id = ?";
          var tbl_details = await entityManager.query(sql, [
            orderhdr_data[0].table_id,
          ]);
          orderhdr_data[0]["tbl_details"] = tbl_details;
        } else {
          orderhdr_data[0]["tbl_details"] = [];
        }
        function categoriesSeparate(items: any) {
          // Arrange the data based on main categories
          let is_drinks_item = "0";
          let categoriWiseSort = items.reduce((acc: any, item: any) => {
            const category = item.main_cat_name || "Others";
            is_drinks_item =
              item.type == "Alcohol" || is_drinks_item == "1" ? "1" : "0";
            if (!acc[category]) {
              acc[category] = {
                header: category,
                is_drinks_item: is_drinks_item,
                main_cat_order_no: item.main_cat_order_no,
                order_item: [],
              };
            }
            acc[category].is_drinks_item = is_drinks_item;
            acc[category].order_item.push(item);
            return acc;
          }, {});
          let maxOrderNo = findMaxMainCatOrderNo(categoriWiseSort);
          // Below code snippet sets main_cat_order_no where it is null
          for (let category in categoriWiseSort) {
            if (categoriWiseSort.hasOwnProperty(category)) {
              if (categoriWiseSort[category].main_cat_order_no === null) {
                categoriWiseSort[category].main_cat_order_no = ++maxOrderNo;
              }
            }
          }
          const revampObjectFlatList = Object.entries(categoriWiseSort).map(
            (c) => c[1]
          );
          // Arrange the data based on main_cat_order_no
          const flatListDataMap = revampObjectFlatList.sort(
            (a: any, b: any) => a.main_cat_order_no - b.main_cat_order_no
          );
          return flatListDataMap;
        }
        // Assuming findMaxMainCatOrderNo is defined somewhere
        function findMaxMainCatOrderNo(categoriWiseSort: any) {
          let maxOrderNo = -1;
          for (let category in categoriWiseSort) {
            if (categoriWiseSort.hasOwnProperty(category)) {
              const orderNo = categoriWiseSort[category].main_cat_order_no;
              if (orderNo !== null && orderNo > maxOrderNo) {
                maxOrderNo = orderNo;
              }
            }
          }
          return maxOrderNo;
        }
        function prodcutBycategory(items: any) {
          // Find max order number
          function findMaxMainCatOrderNo(categories: any) {
            let maxOrderNo = -1;
            for (let category in categories) {
              const orderNo = categories[category].main_cat_order_no;
              if (orderNo !== null && orderNo > maxOrderNo) {
                maxOrderNo = orderNo;
              }
            }
            return maxOrderNo;
          }
          // Group items by main category and subcategory
          let is_drinks_item = "0";
          let categoriesGroup = items.reduce((acc: any, item: any) => {
            const category = item.main_cat_name || "Others";
            is_drinks_item =
              item.type === "Alcohol" || is_drinks_item === "1" ? "1" : "0";
            // Create main category if it doesn't exist
            if (!acc[category]) {
              acc[category] = {
                header: category,
                is_drinks_item: is_drinks_item,
                main_cat_order_no: item.main_cat_order_no,
                order_item: [],
              };
            }
            // Find existing subcategory or create new one
            let subCategory = acc[category].order_item.find(
              (sub: any) => sub.cat_id === item.cat_id
            );
            if (!subCategory) {
              subCategory = {
                cat_id: item.cat_id,
                cat_name: item.cat_name,
                items: [],
              };
              acc[category].order_item.push(subCategory);
            }
            // Add item to subcategory
            subCategory.items.push(item);
            acc[category].is_drinks_item = is_drinks_item;
            return acc;
          }, {});
          // Handle null main_cat_order_no
          let maxOrderNo = findMaxMainCatOrderNo(categoriesGroup);
          for (let category in categoriesGroup) {
            if (categoriesGroup[category].main_cat_order_no === null) {
              categoriesGroup[category].main_cat_order_no = ++maxOrderNo;
            }
          }
          // Convert to array and sort by main_cat_order_no
          return Object.values(categoriesGroup).sort(
            (a: any, b: any) => a.main_cat_order_no - b.main_cat_order_no
          );
        }
        const sortedItems = categoriesSeparate(orderitem_data);
        orderhdr_data[0]["order_item"] = orderitem_data;
        orderhdr_data[0]["courses"] = sortedItems;
        orderhdr_data[0]["item_by_category"] =
          prodcutBycategory(orderitem_data);
        orderhdr_data[0]["all_item_returned"] =
          item_return_count == orderitem_data.length ? "true" : "false";
        orderhdr_data[0]["order_tax"] = ordertax_data;
        orderhdr_data[0]["combo_order_item"] = combo_orderitem_data;
        return orderhdr_data;
      }
    } catch (error) {
      console.log(error);
      return 0;
    }
  };
  // Fetch orders for waiter applicaton
  waiter_order_get = async (req: any) => {
    const entityManager = getManager();
    try {
      let offset =
        req.query.offset == undefined ||
        req.query.offset == "" ||
        req.query.offset == 0
          ? 0
          : Number(req.query.offset);
      let limit =
        req.query.limit == undefined || req.query.limit == ""
          ? 10
          : Number(req.query.limit);
      /* const page = req.query.page || 1;
                 const limit = req.query.limit || 10;
                 const offset = (page - 1) * limit; */
      let search = req.query.search;
      let order_type = req.query.order_type;
      let order_no = req.query.order_no;
      let table_id = req.query.table_id;
      let business_id = req.query.business_id;
      let outlet_id = req.query.outlet_id;
      let floor_id = req.query.floor_id;
      // Build search conditions
      let search_case =
        order_type == "Dinein"
          ? " AND a.is_takeaway = '0' "
          : order_type == "take_away"
          ? " AND a.is_takeaway = '1' "
          : "";
      if (search !== undefined && search !== "") {
        if (search === "order_no" && order_no) {
          search_case = "AND a.order_no = '" + order_no + "'";
        }
        if (search === "floor_id" && floor_id) {
          search_case = "AND tf.id = " + floor_id;
        }
        if (search === "table_id" && table_id) {
          search_case = "AND a.table_id = " + table_id;
        }
      }
      // Single optimized query with all JOINs and subqueries
      var order_sql = `
             SELECT 
                 -- Count query as subquery (only executed once)
                 (SELECT count(*) 
                  FROM ps_m_order_hdr a 
                  LEFT JOIN ps_m_customers b ON a.customer_id = b.id 
                  LEFT JOIN ps_m_paytype c ON c.id = a.p_type 
                  LEFT JOIN ps_m_users d ON d.id = a.biller_id 
                  WHERE a.is_active='1' AND DATE(a.c_ts) = CURDATE() AND a.business_id=? AND a.outlet_id=? AND a.order_status in (2,3) ${search_case}
                 ) as total_count,
                 
                 -- Main order data
                 a.biller_id, a.order_from,
                 a.order_status, a.rtn_sub_total as retTotBil, 
                 a.return_total, a.id, a.order_no, a.total, a.status, a.tax,
                 a.discount, a.sub_total, a.actual_amount, a.kotstatus, a.is_takeaway, a.table_id,
                 a.tip_amount, a.order_date as date, a.order_time as time,a.platform,a.split_table_name,a.split_table_id,
                 
                 -- Customer data
                 b.first_name, b.last_name, b.mobile,
                 
                 -- Biller name
                 CONCAT_WS(' ', NULLIF(TRIM(d.first_name), ''), NULLIF(TRIM(d.last_name), '')) as biller_name,
                 
                 -- Formatted dates
                 DATE_FORMAT(a.c_ts, '%d-%m-%Y') as created_date,
                 TIME_FORMAT(a.c_ts, '%H:%i:%s') as created_time,
                 
                 -- Get table details in main query
                 td.table_name, td.waiter_name, td.area as table_area_id,
                 td.seating_capacity, td.is_ac, td.status as table_status,
                 ta.area_name, ta.floor as floor_id,
                 tf.floor_name,
                 
                 -- Get order items count in main query
                 COALESCE(oi_count.order_items, 0) as order_items,
                 COALESCE(oi_cancel_count.cancel_order_items, 0) as cancel_order_items
             FROM ps_m_order_hdr a 
             LEFT JOIN ps_m_customers b ON a.customer_id = b.id 
             LEFT JOIN ps_m_users d ON d.id = a.biller_id 
             LEFT JOIN ps_m_users cd ON cd.id = a.last_update_biller_id 
             LEFT JOIN ps_m_users bu ON bu.id = a.is_order_in_billing
             
             -- Table details JOIN (only when table_id > 0)
             LEFT JOIN ps_m_table_configuration td ON a.table_id = td.id AND a.table_id > 0
             LEFT JOIN ps_m_table_config_area ta ON td.area = ta.id
             LEFT JOIN ps_m_table_config_floor tf ON ta.floor = tf.id
             
             -- Order items count subquery
             LEFT JOIN (
                 SELECT o_hdr_id, COUNT(id) as order_items
                 FROM ps_m_order_item 
                 WHERE is_active='1' AND business_id=? AND outlet_id=?
                 GROUP BY o_hdr_id
             ) oi_count ON a.id = oi_count.o_hdr_id 
              LEFT JOIN (
                SELECT o_hdr_id, COUNT(id) as cancel_order_items
                FROM ps_m_order_item 
                WHERE is_active='1' AND business_id=? AND outlet_id=? AND status='Cancelled' 
                GROUP BY o_hdr_id
            ) oi_cancel_count ON a.id = oi_cancel_count.o_hdr_id
             WHERE a.is_active=? AND a.business_id=? AND a.outlet_id=? AND a.order_status in (2,3) AND DATE(a.c_ts) = CURDATE()
             ${search_case}
             ORDER BY a.id DESC 
             LIMIT ${limit} OFFSET ${offset}
         `;
      try {
        // Single database call instead of N+2 calls
        var result = await entityManager.query(order_sql, [
          business_id,
          outlet_id, // for count subquery
          business_id,
          outlet_id, // for order items subquery
          "1",
          business_id,
          outlet_id, // for main query
        ]);
        if (result.length > 0) {
          // Process table details without additional queries
          result.forEach((row: any) => {
            if (row.table_id && row.table_id > 0) {
              row.tbl_details = [
                {
                  id: row.table_id,
                  table_name: row.table_name,
                  waiter_name: row.waiter_name,
                  area: row.table_area_id,
                  area_name: row.area_name,
                  floor: row.floor_id,
                  floor_name: row.floor_name,
                  status: row.table_status,
                  order_id: row.id,
                  seating_capacity: row.seating_capacity,
                  is_ac: row.is_ac,
                },
              ];
            } else {
              row.tbl_details = [];
            }
            // Clean up the extra fields we don't need in final response
            delete row.table_name;
            delete row.waiter_name;
            delete row.table_area_id;
            delete row.area_name;
            delete row.floor_id;
            delete row.floor_name;
            delete row.table_status;
            delete row.seating_capacity;
            delete row.is_ac;
          });
        }
        return {
          successful: 1,
          data: result || [],
          message: "Success",
        };
      } catch (error) {
        console.error("Database query error:", error);
        return {
          successful: 0,
          data: [],
          message: "Database error occurred",
        };
      }
    } catch (error) {
      console.log(error);
      return 0;
    }
  };
  // Fetch kot ready orders and items for waiter applicaton
  kot_ready_orders1 = async (req: any) => {
    const entityManager = getManager();
    try {
      const limit = req.query.limit || 10;
      const offset = req.query.offset || 0;
      let business_id = req.query.business_id;
      let outlet_id = req.query.outlet_id;
      // Query to get all ready items and orders in one result
      var ready_sql = `
             SELECT 
                 -- Count query as subquery (only executed once)
                 (SELECT 
                     (SELECT COUNT(*) FROM ps_m_order_hdr WHERE is_active='1' AND business_id=? AND outlet_id=? AND order_status=3 AND kotstatus=4) +
                     (SELECT COUNT(DISTINCT CONCAT(oi.o_hdr_id, '-', oi.id)) FROM ps_m_order_item oi 
                      LEFT JOIN ps_m_order_hdr oh ON oi.o_hdr_id = oh.id 
                      WHERE oi.is_active='1' AND oi.business_id=? AND oi.outlet_id=? AND oi.kotstatus=4 
                      AND oh.order_status IN (2,3) AND oh.kotstatus != 4)
                 ) as total_count,
                 
                 'order' as type,
                 a.c_ts,
                 
                 -- Order data
                 a.biller_id, a.order_from, a.order_status, a.rtn_sub_total as retTotBil, 
                 a.return_total, a.id, a.order_no, a.total, a.status, a.tax,
                 a.discount, a.sub_total, a.actual_amount, a.kotstatus, a.is_takeaway, a.table_id,
                 a.tip_amount, a.order_date as date, a.order_time as time, a.platform,
                 
                 -- Customer data
                 b.first_name, b.last_name, b.mobile,
                 
                 -- Biller name
                 CONCAT_WS(' ', NULLIF(TRIM(d.first_name), ''), NULLIF(TRIM(d.last_name), '')) as biller_name,
                 
                 -- Formatted dates
                 DATE_FORMAT(a.c_ts, '%d-%m-%Y') as created_date,
                 TIME_FORMAT(a.c_ts, '%H:%i:%s') as created_time,
                 
                 -- Table details
                 COALESCE(td.table_name, '') as table_name, 
                 COALESCE(td.waiter_name, '') as waiter_name, 
                 COALESCE(td.area, 0) as table_area_id,
                 COALESCE(td.seating_capacity, 0) as seating_capacity, 
                 COALESCE(td.is_ac, 0) as is_ac, 
                 COALESCE(td.status, '') as table_status,
                 COALESCE(ta.area_name, '') as area_name, 
                 COALESCE(ta.floor, 0) as floor_id,
                 COALESCE(tf.floor_name, '') as floor_name,
                 
                 -- Order items count
                 COALESCE(oi_count.order_items, 0) as order_items,
                 
                 -- Item specific fields (null for orders)
                 NULL as item_id,
                 NULL as item_name,
                 NULL as item_price,
                 NULL as item_quantity,
                 NULL as item_kotstatus,
                 NULL as prod_id,
                 NULL as generic_name,
                 NULL as is_combo
                 
             FROM ps_m_order_hdr a 
             LEFT JOIN ps_m_customers b ON a.customer_id = b.id 
             LEFT JOIN ps_m_users d ON d.id = a.biller_id 
             LEFT JOIN ps_m_table_configuration td ON a.table_id = td.id AND a.table_id > 0
             LEFT JOIN ps_m_table_config_area ta ON td.area = ta.id
             LEFT JOIN ps_m_table_config_floor tf ON ta.floor = tf.id
             LEFT JOIN (
                 SELECT o_hdr_id, COUNT(id) as order_items
                 FROM ps_m_order_item 
                 WHERE is_active='1' AND business_id=? AND outlet_id=?
                 GROUP BY o_hdr_id
             ) oi_count ON a.id = oi_count.o_hdr_id
             
             WHERE a.is_active='1' AND a.business_id=? AND a.outlet_id=? 
             AND a.order_status=3 AND a.kotstatus=4
             
             UNION ALL
             
             SELECT 
                 NULL as total_count,
                 'item' as type,
                 oh.c_ts,
                 
                 -- Order data from parent order
                 oh.biller_id, oh.order_from, oh.order_status, oh.rtn_sub_total as retTotBil, 
                 oh.return_total, oh.id, oh.order_no, oh.total, oh.status, oh.tax,
                 oh.discount, oh.sub_total, oh.actual_amount, oh.kotstatus, oh.is_takeaway, oh.table_id,
                 oh.tip_amount, oh.order_date as date, oh.order_time as time, oh.platform,
                 
                 -- Customer data
                 cb.first_name, cb.last_name, cb.mobile,
                 
                 -- Biller name
                 CONCAT_WS(' ', NULLIF(TRIM(db.first_name), ''), NULLIF(TRIM(db.last_name), '')) as biller_name,
                 
                 -- Formatted dates
                 DATE_FORMAT(oh.c_ts, '%d-%m-%Y') as created_date,
                 TIME_FORMAT(oh.c_ts, '%H:%i:%s') as created_time,
                 
                 -- Table details
                 COALESCE(tdb.table_name, '') as table_name, 
                 COALESCE(tdb.waiter_name, '') as waiter_name, 
                 COALESCE(tdb.area, 0) as table_area_id,
                 COALESCE(tdb.seating_capacity, 0) as seating_capacity, 
                 COALESCE(tdb.is_ac, 0) as is_ac, 
                 COALESCE(tdb.status, '') as table_status,
                 COALESCE(tab.area_name, '') as area_name, 
                 COALESCE(tab.floor, 0) as floor_id,
                 COALESCE(tfb.floor_name, '') as floor_name,
                 
                 -- Order items count
                 0 as order_items,
                 
                 -- Item specific fields
                 oi.id as item_id,
                 CASE 
                     WHEN pd.is_generic = '1' THEN COALESCE(oi.generic_name, 'Manual Item')
                     WHEN oi.is_combo != 0 AND oi.is_combo IS NOT NULL THEN 'Combo Item'
                     ELSE COALESCE(pd.prod_name, oi.item_name)
                 END as item_name,
                 oi.price as item_price,
                 oi.qty as item_quantity,
                 oi.kotstatus as item_kotstatus,
                 oi.prod_id,
                 oi.generic_name,
                 oi.is_combo
                 
             FROM ps_m_order_item oi
             LEFT JOIN ps_m_order_hdr oh ON oi.o_hdr_id = oh.id
             LEFT JOIN ps_m_customers cb ON oh.customer_id = cb.id 
             LEFT JOIN ps_m_users db ON db.id = oh.biller_id 
             LEFT JOIN ps_m_table_configuration tdb ON oh.table_id = tdb.id AND oh.table_id > 0
             LEFT JOIN ps_m_table_config_area tab ON tdb.area = tab.id
             LEFT JOIN ps_m_table_config_floor tfb ON tab.floor = tfb.id
             LEFT JOIN ps_m_product_hdr pd ON oi.prod_id = pd.id
             
             WHERE oi.is_active='1' AND oi.business_id=? AND oi.outlet_id=? 
             AND oi.kotstatus=4 AND oh.order_status IN (2,3) AND oh.kotstatus != 4
             
             ORDER BY c_ts DESC 
             LIMIT ${limit} OFFSET ${offset}
         `;
      try {
        var result = await entityManager.query(ready_sql, [
          business_id,
          outlet_id, // for count subquery - orders
          business_id,
          outlet_id, // for count subquery - items
          business_id,
          outlet_id, // for order items subquery
          business_id,
          outlet_id, // for main ready orders query
          business_id,
          outlet_id, // for ready items query
        ]);
        if (result.length > 0) {
          // Process table details and structure data
          result.forEach((row: any) => {
            if (row.table_id && row.table_id > 0) {
              row.tbl_details = [
                {
                  id: row.table_id,
                  table_name: row.table_name,
                  waiter_name: row.waiter_name,
                  area: row.table_area_id,
                  area_name: row.area_name,
                  floor: row.floor_id,
                  floor_name: row.floor_name,
                  status: row.table_status,
                  order_id: row.id,
                  seating_capacity: row.seating_capacity,
                  is_ac: row.is_ac,
                },
              ];
            } else {
              row.tbl_details = [];
            }
            // For items, add item specific data
            if (row.type === "item") {
              row.item_details = {
                item_id: row.item_id,
                item_name: row.item_name,
                item_price: row.item_price,
                item_quantity: row.item_quantity,
                item_kotstatus: row.item_kotstatus,
              };
              // Clean up item fields from main object
              delete row.item_id;
              delete row.item_name;
              delete row.item_price;
              delete row.item_quantity;
              delete row.item_kotstatus;
            }
            // Clean up table fields and c_ts
            delete row.c_ts;
            delete row.table_name;
            delete row.waiter_name;
            delete row.table_area_id;
            delete row.area_name;
            delete row.floor_id;
            delete row.floor_name;
            delete row.table_status;
            delete row.seating_capacity;
            delete row.is_ac;
          });
        }
        return {
          successful: 1,
          data: result || [],
          message: "Success",
        };
      } catch (error) {
        console.error("Database query error:", error);
        return {
          successful: 0,
          data: [],
          message: "Database error occurred",
        };
      }
    } catch (error) {
      console.log(error);
      return 0;
    }
  };
  kot_ready_orders = async (req: any) => {
    const entityManager = getManager();
    try {
      const limit = parseInt(req.query.limit) || 10;
      const offset = parseInt(req.query.offset) || 0;
      let business_id = req.query.business_id;
      let outlet_id = req.query.outlet_id;
      if (!business_id || !outlet_id) {
        return {
          successful: 0,
          data: [],
          message: "business_id and outlet_id are required",
        };
      }
      // Get total count first
      const totalCount = await this.getTotalReadyCount(
        entityManager,
        business_id,
        outlet_id
      );
      // Get ready orders and ready items separately for better performance
      const [readyOrders, readyItems] = await Promise.all([
        this.getReadyOrders(entityManager, business_id, outlet_id),
        this.getReadyItems(entityManager, business_id, outlet_id),
      ]);
      // Combine results and sort by timestamp (most recent first)
      const combinedResults = [...readyOrders, ...readyItems].sort(
        (a, b) => new Date(b.c_ts).getTime() - new Date(a.c_ts).getTime()
      );
      // Apply pagination after sorting
      const paginatedResults = combinedResults.slice(offset, offset + limit);
      // Process table details for results that need them
      const processedResults = await this.processResultsWithTableDetails(
        entityManager,
        paginatedResults
      );
      // Add total_count to first result for backward compatibility
      if (processedResults.length > 0) {
        processedResults[0].total_count = totalCount;
      }
      return {
        successful: 1,
        data: processedResults,
        message: "Success",
      };
    } catch (error) {
      console.error("Error in kot_ready_orders:", error);
      return {
        successful: 0,
        data: [],
        message: "Database error occurred",
      };
    }
  };
  // if get split order list by order id
  getsplitorderinfo = async (req: any) => {
    const entityManager = getManager();
    var sql =
      "select a.id,a.order_id,a.tip,a.other_payment,a.transaction_no,a.card_machine,a.status,a.given_amount,a.balance,a.amount,a.outlet_id,a.business_id,a.is_active,a.log_session_id,a.terminal_id,a.split_items,a.p_type,c.name as pay_type from ps_m_order_split_bill a left join ps_m_paytype c on c.id = a.p_type where a.order_id = ? and a.is_active='1'";
    var result = await entityManager.query(sql, [req.params.id]);
    var items_sql =
      "SELECT b.is_combo as combo_id,b.is_take_away_item,b.sale_unit,b.sale_unit_value,b.take_away_qty,b.return_totalPrice,b.id as item_id,b.prod_id,b.quantity,b.return_quantity,b.price,b.total_price,(CASE  WHEN d.is_generic = '1' THEN  CASE  WHEN b.generic_name IS NULL THEN 'manual' ELSE b.generic_name END ELSE d.prod_name END) AS prod_name,b.status,b.addon as addOnArray,b.variation,b.comment,b.addonTotal FROM ps_m_order_item b join ps_m_product_hdr d on b.id = d.id where b.is_active='1' and b.o_hdr_id=?";
    var order_item = await entityManager.query(items_sql, [req.params.id]);
    var data = {
      successful: 1,
      data: result,
      order_item: order_item,
      message: "Success",
    };
    return data;
  };
  //update order
  update = async (params: any) => {
    const entityManager = getManager();
    if (params.id != undefined) {
      try {
        let order_status = 1;
        if (params.order_from == "1" || params.order_from == "2") {
          console.log(
            "fdddddddddddddddddddddddddddd************ddddddd",
            params.card_payment_type,
            params.order_from
          );
          order_status =
            params.order_from == "2" && params.card_payment_type == null
              ? 4
              : params.additional_payment_due != undefined
              ? params.order_status
              : 1;
        } else {
          order_status =
            params.is_takeaway == 1 &&
            params.status == "Settled" &&
            params.kotstatus == 4
              ? 4
              : params.is_takeaway == 1 && params.enable_kot == "1"
              ? 2
              : 4;
        }
        let order_hdr = {
          p_type: params.p_type,
          card_machine: params.card_machine,
          other_payment: params.is_other_pay == 0 ? null : params.other_payment,
          customer_id: params.customer_id,
          transaction_no: params.transaction_no,
          given_amount: params.given_amount,
          balance: params.balance,
          status: params.status,
          order_status: order_status,
          kotstatus: params.kotstatus,
          sub_total: params.sub_total,
          actual_amount: params.actual_amount,
          total: params.total,
          mgnt_disc_pct:
            params.mgnt_disc_pct == undefined ? 0.0 : params.mgnt_disc_pct,
          mgnt_disc_amt:
            params.mgnt_disc_amt == undefined ? 0.0 : params.mgnt_disc_amt,
          mgnt_disc_reason: params.mgnt_disc_reason,
          service_charge_pct:
            params.service_charge_pct == undefined
              ? 0.0
              : params.service_charge_pct,
          service_charge_amt:
            params.service_charge_amt == undefined
              ? 0.0
              : params.service_charge_amt,
          tip_amount: params.tip_amount == undefined ? 0.0 : params.tip_amount,
          tax: params.tax,
          discount: params.discount,
          qr_order_cus_status: params.qr_order_cus_status,
          last_update_biller_id: params.last_update_biller_id,
          due_amount: params.due_amount,
          transaction_id: params.transaction_id,
          order_notes: params.order_notes,
          delivery_charge: params.delivery_charge,
          order_deliver_type: params.order_deliver_type,
          order_arrival_time: params.order_arrival_time,
          delivery_pay_type: params.delivery_pay_type,
          additional_payment_due: params.additional_payment_due,
          is_order_in_billing:
            params.billing_navigation == "payment" ? params.biller_id : 0,
          card_payment_type: params.card_payment_type,
          card_terminal_id: params.card_terminal_id,
        };
        console.log(
          params.order_deliver_type,
          params.order_deliver_type,
          params.item_payment_complete,
          params.status,
          "sddddddddddkiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii"
        );
        let order_item = {
          status:
            params.order_deliver_type == "delivery" ||
            params.order_deliver_type == "collection" ||
            params.item_payment_complete == "1"
              ? "Settled"
              : params.status,
        };
        let itemsql =
          "update ps_m_order_item set ? where o_hdr_id=? and status ='Draft'";
        console.log(
          params.status,
          params.item_payment_complete,
          itemsql,
          order_item,
          params.id
        );
        entityManager.query(itemsql, [order_item, params.id]);
        let sql = "update ps_m_order_hdr set ? where id=?";
        return entityManager.query(sql, [order_hdr, params.id]);
      } catch (error) {
        console.log(error);
        return 0;
      }
    } else {
      return 0;
    }
  };
  update_payment_status = async (params: any) => {
    const entityManager = getManager();
    if (params.id != undefined) {
      try {
        let status =
          params.update_order_intent_id == "1"
            ? { transaction_id: params.transaction_id }
            : params.card_payment_type == "stripe"
            ? {
                status: params.status,
                transaction_id: params.transaction_id,
              }
            : params.order_payment_in == "AIOder"
            ? {
                status: params.status,
                p_type: 2,
              }
            : { status: params.status };
        let sql = "update ps_m_order_hdr set ? where id=?";
        return entityManager.query(sql, [status, params.id]);
      } catch (error) {
        console.log(error);
        return 0;
      }
    } else {
      return 0;
    }
  };
  update_feedback = async (params: any) => {
    const entityManager = getManager();
    let order_hdr = {
      rating_points: params.rating_points,
      feedback: params.feedback,
    };
    let sql = "update ps_m_order_hdr set? where id=?";
    return entityManager.query(sql, [order_hdr, params.id]);
  };
  //update split bill orders
  updatesplitbill = async (params: any, insertId: any) => {
    const entityManager = getManager();
    let updateamt =
      "UPDATE ps_m_order_hdr SET split_amount = split_amount + ? WHERE id = ?";
    return entityManager.query(updateamt, [
      parseFloat(params.amount),
      params.order_id,
    ]);
  };
  //update loyalty for settled order
  calculateLoyalty = async (params: any) => {
    const entityManager = getManager();
    try {
      let sql =
        "SELECT * FROM ps_m_loyaltyrulessettings WHERE value <= ? and is_active = '1' and outlet_id=? ORDER BY value DESC LIMIT 1";
      var loyaltyPoints = entityManager
        .query(sql, [params.total, params.outlet_id])
        .then((result) => {
          var order_hdr = {};
          var points = 0;
          if (result.length > 0) {
            points = result[0].points;
          }
          if (params.id != undefined) {
            let type = params.type;
            if (type && type.toLowerCase() == "coupon") {
              order_hdr = {
                p_type: params.p_type,
                card_machine: params.card_machine,
                transaction_no: params.transaction_no,
                given_amount: params.given_amount,
                balance: params.balance,
                status: params.status,
                loyalty_points: points,
                discount: params.discount == undefined ? 0.0 : params.discount,
                coupon_code: params.coupon_code,
                coupon_discount: params.coupon_discount,
                sub_total: params.sub_total,
                actual_amount: params.actual_amount,
                total: params.total,
              };
              let is_active = {
                status: "1",
              };
              let upsql =
                "update ps_m_coupon_cust_mapping set? where coupon_id=? and customer_id=?";
              entityManager.query(upsql, [
                is_active,
                params.coupon_id,
                params.customer_id,
              ]);
            } else if (type && type.toLowerCase() == "loyalty") {
              order_hdr = {
                p_type: params.p_type,
                card_machine: params.card_machine,
                transaction_no: params.transaction_no,
                given_amount: params.given_amount,
                discount: params.discount == undefined ? 0.0 : params.discount,
                balance: params.balance,
                status: params.status,
                loyalty_points: points,
                redeem_points: params.redeem_points,
                redeem_value: params.redeem_value,
                sub_total: params.sub_total,
                actual_amount: params.actual_amount,
                total: params.total,
              };
              let redeemUpdateSql =
                "update ps_m_customers set loyalty_points = loyalty_points - " +
                params.redeem_points +
                " where id = ?";
              let redeemcustomerUpdate = entityManager.query(redeemUpdateSql, [
                params.customer_id,
              ]);
              // update customer map
            } else {
              order_hdr = {
                p_type: params.p_type,
                card_machine: params.card_machine,
                transaction_no: params.transaction_no,
                given_amount: params.given_amount,
                balance: params.balance,
                status: params.status,
                loyalty_points: points,
              };
            }
            if (params.customer_id != 0) {
              let pointUpdateSql =
                "update ps_m_customers set loyalty_points = loyalty_points + " +
                points +
                " where id = ?";
              let customerUpdate = entityManager.query(pointUpdateSql, [
                params.customer_id,
              ]);
            }
            let sql = "update ps_m_order_hdr set? where id=?";
            return entityManager.query(sql, [order_hdr, params.id]);
          }
        })
        .catch((error) => {
          console.log(error);
          return 0;
        });
    } catch (error) {
      return 0;
    }
  };
  delete = async (params: any) => {
    const entityManager = getManager();
    if (params.id == undefined) {
      var sql = "select * from ps_m_order_hdr where is_active=?";
      return await entityManager.query(sql, ["1"]);
    } else {
      var sql = "select * from ps_m_order_hdr where is_active=? and id=?";
      return await entityManager.query(sql, ["1", params.id]);
    }
  };
  // update return order
  returnOrder = async (params: any) => {
    if (params.id !== undefined) {
      const entityManager = getManager();
      const result = params.order_item;
      const tax = params.order_tax;
      let order_hdr = {};
      if (params.return_type === "all") {
        order_hdr = {
          tax: 0.0,
          discount: 0.0,
          sub_total: 0.0,
          actual_amount: 0.0,
          total: 0.0,
          miscellaneous: 0.0,
          mgnt_disc_pct: 0.0,
          mgnt_disc_amt: 0.0,
          service_charge_amt: params.service_charge_amt,
          service_charge_pct: params.service_charge_pct,
          return_service_charge: params.return_service_charge,
          miscellaneous_items: JSON.stringify([]),
          return_total: params.return_total,
          refund_type: params.refund_type,
          rtn_sub_total: params.retTotBil,
          transaction_no: params.transaction_no,
          card_machine: params.card_machine,
          status: "Returned",
          reason: params.reason,
          rtn_cancel_biller_id: params.biller_id,
        };
        let updateItemQuery = `UPDATE ps_m_order_item SET 
             status = CASE id ${result
               .map((item: any) => `WHEN ${item.item_id} THEN 'Returned'`)
               .join(" ")} END,
               return_totalPrice = CASE id ${result
                 .map(
                   (item: any) =>
                     `WHEN ${item.item_id} THEN ${item.return_totalPrice}`
                 )
                 .join(" ")} END,
               last_update_biller_id = CASE id ${result
                 .map(
                   (item: any) => `WHEN ${item.item_id} THEN ${item.biller_id}`
                 )
                 .join(" ")} END,
             return_quantity = CASE id ${result
               .map(
                 (item: any) =>
                   `WHEN ${item.item_id} THEN ${item.return_quantity}`
               )
               .join(" ")} END,
             quantity = CASE id ${result
               .map((item: any) => `WHEN ${item.item_id} THEN ${item.quantity}`)
               .join(" ")} END
             WHERE id IN (${result
               .map((item: any) => item.item_id)
               .join(", ")})`;
        await entityManager.query(updateItemQuery);
      } else {
        order_hdr = {
          tax: params.tax,
          miscellaneous: params.miscellaneous,
          miscellaneous_items: params.miscellaneous_items,
          discount: params.discount,
          sub_total: params.sub_total,
          actual_amount: params.actual_amount,
          rtn_sub_total: params.retTotBil,
          total: params.total,
          return_total: params.return_total,
          refund_type: params.refund_type,
          transaction_no: params.transaction_no,
          card_machine: params.card_machine,
          status: "Returned",
          reason: params.reason,
          mgnt_disc_pct: params.mgnt_disc_pct,
          mgnt_disc_amt: params.mgnt_disc_amt,
          service_charge_amt: params.service_charge_amt,
          return_service_charge: params.return_service_charge,
          service_charge_pct: params.service_charge_pct,
          rtn_cancel_biller_id: params.biller_id,
        };
        let itemUpdates = result
          .filter((item: any) => item.status === "Returned")
          .map((item: any) => ({
            item_id: item.item_id,
            return_quantity: item.return_quantity,
            status: "Returned",
            return_totalPrice: item.return_totalPrice,
            biller_id: item.biller_id,
          }));
        if (itemUpdates.length > 0) {
          let updateItemQuery = `UPDATE ps_m_order_item SET 
                 status = CASE id ${itemUpdates
                   .map(
                     (item: any) => `WHEN ${item.item_id} THEN '${item.status}'`
                   )
                   .join(" ")} END,
                    return_totalPrice = CASE id ${itemUpdates
                      .map(
                        (item: any) =>
                          `WHEN ${item.item_id} THEN '${item.return_totalPrice}'`
                      )
                      .join(" ")} END,
                 return_quantity = CASE id ${itemUpdates
                   .map(
                     (item: any) =>
                       `WHEN ${item.item_id} THEN ${item.return_quantity}`
                   )
                   .join(" ")} END,
                    last_update_biller_id = CASE id ${itemUpdates
                      .map(
                        (item: any) =>
                          `WHEN ${item.item_id} THEN ${item.biller_id}`
                      )
                      .join(" ")} END
                 WHERE id IN (${itemUpdates
                   .map((item: any) => item.item_id)
                   .join(", ")})`;
          await entityManager.query(updateItemQuery);
        }
      }
      let taxUpdates = tax.map((taxItem: any) => ({
        tax_id: taxItem.id,
        tax_amount: params.return_type === "all" ? 0.0 : taxItem.tax_amount,
        return_tax_amount: taxItem.return_tax_amount,
      }));
      if (taxUpdates.length > 0) {
        let updateTaxQuery = `UPDATE ps_m_order_tax SET 
                 tax_amount = CASE id ${taxUpdates
                   .map(
                     (taxItem: any) =>
                       `WHEN ${taxItem.tax_id} THEN ${taxItem.tax_amount}`
                   )
                   .join(" ")} END, return_tax_amount = CASE id ${taxUpdates
          .map(
            (taxItem: any) =>
              `WHEN ${taxItem.tax_id} THEN ${taxItem.return_tax_amount}`
          )
          .join(" ")} END
                 WHERE id IN (${taxUpdates
                   .map((taxItem: any) => taxItem.tax_id)
                   .join(", ")})`;
        await entityManager.query(updateTaxQuery);
      }
      const updateReturnQuery = "UPDATE ps_m_order_hdr SET ? WHERE id = ?";
      const updateResult = await entityManager.query(updateReturnQuery, [
        order_hdr,
        params.id,
      ]);
      return updateResult;
    } else {
      return 0;
    }
  };
  // get coupon_loyalty
  get_coupon_loyalty_values = async (params: any) => {
    const entityManager = getManager();
    if (params.customer_id != undefined || params.customer_id != "") {
      var sql =
        "select a.*,b.disc_name from ps_m_coupons a join ps_m_disctype b on b.id = a.disc_type_id  where a.is_active=? and a.coupon_code=? and a.valid_from <=? and a.valid_till >=? and a.business_id=? and a.outlet_id=?";
      return await entityManager.query(sql, [
        "1",
        params.value,
        params.date,
        params.date,
        params.business_id,
        params.outlet_id,
      ]);
    } else {
      return 0;
    }
  };
  //get coupon cutomer map
  checkCouponCustomerMap = async (params: any, coupon_id: any) => {
    const entityManager = getManager();
    let selectsql =
      "select * from ps_m_coupon_cust_mapping where coupon_id=? and customer_id=? and status=?";
    return entityManager.query(selectsql, [coupon_id, params.customer_id, "0"]);
  };
  //get customer by id
  findCustomer = async (params: any) => {
    const entityManager = getManager();
    if (params.customer_id != undefined || params.customer_id != "") {
      var sql = "select * from ps_m_customers where is_active=? and id=?";
      return await entityManager.query(sql, ["1", params.customer_id]);
    }
  };
  // get Loyalty
  getLoyaltyRedemtions = async (params: any, coupon_id: any) => {
    const entityManager = getManager();
    let selectsql =
      "select * from ps_m_loyaltysettings where business_id=? and outlet_id=?";
    return entityManager.query(selectsql, [
      params.business_id,
      params.outlet_id,
    ]);
  };
  //get restrarunt floors
  get_floor = async (params: any) => {
    const entityManager = getManager();
    let selectsql =
      "select id,floor_name,is_active from ps_m_table_config_floor where is_active='1'";
    return entityManager.query(selectsql);
  };
  //get areas based on floor
  get_area = async (params: any, id: any) => {
    const entityManager = getManager();
    let selectsql =
      "select id,area_name,floor from ps_m_table_config_area where floor=? and business_id=? and outlet_id=? and is_active='1' ";
    return entityManager.query(selectsql, [
      id,
      params.business_id,
      params.outlet_id,
    ]);
  };
  // get tables
  get_table = async (params: any, id: any) => {
    const entityManager = getManager();
    //query for table booking
    let selectsql =
      "select t.id,t.table_name,t.seating_capacity,t.waiter_name,t.is_ac,t.area,o.kotstatus,o.qr_order_cus_status,o.ac_charge,IF(t.status = '1' && date(o.c_ts) = curdate(), t.status , '0') AS status,t.order_id,o.kotstatus,c.first_name as customer_name,(select count(id) as item_count from ps_m_order_item where o_hdr_id=t.order_id and status in ('Draft','Settled'))) as item_count from ps_m_table_configuration t left join ps_m_order_hdr o on t.order_id=o.id left join ps_m_customers c on o.customer_id = c.id  where t.area = ? and t.is_active='1' and t.business_id=? and t.outlet_id=? ";
    return await entityManager.query(selectsql, [
      id,
      params.business_id,
      params.outlet_id,
    ]);
  };
  get_table_details = async (params: any) => {
    const entityManager = getManager();
    const query = `
       WITH RECURSIVE CurrentTime AS (
         SELECT CURRENT_TIMESTAMP + INTERVAL 5.5 HOUR as now
       )
       SELECT 
         f.id as floor_id,
         f.floor_name,
         f.is_active as floor_active,
         a.id as area_id,
         a.area_name,
         t.id as table_id,
         t.table_name,
         t.main_tbl_id,
         t.seating_capacity,
         t.waiter_name,
         t.is_ac,
         t.status,
         t.order_id, -- need ti remove unwanted
         o.kotstatus,  -- need ti remove unwanted
         o.qr_order_cus_status,  -- need ti remove unwanted
         o.ac_charge,  -- need ti remove unwanted
         tbl_ord.kotstatus as tbl_order_kot_status,
         c.first_name as customer_name,
         (
           SELECT COUNT(oi.id) 
           FROM ps_m_order_item oi 
           WHERE oi.o_hdr_id = t.order_id and oi.status in ('Draft','Settled')
         ) as item_count,
         r.id as reservation_id,
         r.date as reservation_date,
         r.time as reservation_time,
         to_order.id as tbl_order_id,
         to_order.split_table_name as split_table_name,
         tbl_ord.order_no as order_no,
           to_order.order_id as split_order_id,
         CASE 
           WHEN r.id IS NOT NULL AND 
                CONCAT(r.date, ' ', r.time) <= (SELECT DATE_FORMAT(now, '%Y-%m-%d %H:%i:%s') FROM CurrentTime) AND 
                CONCAT(r.date, ' ', DATE_ADD(r.time, INTERVAL 30 MINUTE)) >= (SELECT DATE_FORMAT(now, '%Y-%m-%d %H:%i:%s') FROM CurrentTime)
           THEN '1'
           ELSE '0'
         END as booking_status,
         CASE 
           WHEN r.id IS NOT NULL AND 
                CONCAT(r.date, ' ', DATE_SUB(r.time, INTERVAL 15 MINUTE)) <= (SELECT DATE_FORMAT(now, '%Y-%m-%d %H:%i:%s') FROM CurrentTime) AND 
                CONCAT(r.date, ' ', r.time) > (SELECT DATE_FORMAT(now, '%Y-%m-%d %H:%i:%s') FROM CurrentTime)
           THEN '1'
           ELSE '0'
         END as tbl_allocate_time
       FROM ps_m_table_config_floor f
       LEFT JOIN ps_m_table_config_area a ON a.floor = f.id AND a.is_active='1' AND f.is_active='1'
       LEFT JOIN ps_m_table_configuration t ON t.area = a.id AND t.is_active='1'
       LEFT JOIN ps_m_order_hdr o ON t.order_id = o.id
       LEFT JOIN ps_m_customers c ON o.customer_id = c.id
       LEFT JOIN ps_m_tbl_reservation r ON r.table_id = t.id and r.is_active='1' 
         AND r.date = CURDATE()
       LEFT JOIN ps_m_table_orders to_order ON to_order.table_id = t.id and to_order.is_active='1' 
       LEFT JOIN ps_m_order_hdr tbl_ord ON to_order.order_id = tbl_ord.id
       WHERE f.is_active = '1'
         AND (a.business_id = ? OR a.business_id IS NULL)
         AND (a.outlet_id = ? OR a.outlet_id IS NULL)
         AND (t.business_id = ? OR t.business_id IS NULL)
         AND (t.outlet_id = ? OR t.outlet_id IS NULL)
       ORDER BY f.id, a.id, t.id, to_order.id`;
    const results = await entityManager.query(query, [
      params.business_id,
      params.outlet_id,
      params.business_id,
      params.outlet_id,
    ]);
    const floors = results.reduce((acc: any, row: any) => {
      // Floor processing
      if (!acc[row.floor_id]) {
        acc[row.floor_id] = {
          id: row.floor_id,
          floor_name: row.floor_name,
          is_active: row.floor_active,
          area: {},
          area_count: 0,
          table_count: 0,
        };
      }
      // Area processing
      if (row.area_id && !acc[row.floor_id].area[row.area_id]) {
        acc[row.floor_id].area[row.area_id] = {
          id: row.area_id,
          area_name: row.area_name,
          floor: row.floor_id,
          table: [],
        };
        acc[row.floor_id].area_count++;
      }
      // Table processing
      if (row.table_id && row.area_id) {
        let tableIndex = acc[row.floor_id].area[row.area_id].table.findIndex(
          (t: any) => t.id === row.table_id
        );
        if (tableIndex === -1) {
          let tbl_booking_status = "0";
          let tbl_allocate_time = "0";
          if (
            row.reservation_id &&
            row.reservation_date &&
            row.reservation_time
          ) {
            let b_date = row.reservation_date.toISOString().split("T")[0];
            let b_time = row.reservation_time;
            let reservationDateTime = new Date(`${b_date}T${b_time}Z`);
            b_date = reservationDateTime.toISOString().split("T")[0];
            b_time = reservationDateTime
              .toISOString()
              .split("T")[1]
              .split("Z")[0];
            let dateTime = new Date();
            let currentDateTime = new Date(
              dateTime.getTime() + 5 * 60 * 60 * 1000 + 30 * 60 * 1000
            );
            let cur_date = currentDateTime.toISOString().split("T")[0];
            let cur_time = currentDateTime
              .toISOString()
              .split("T")[1]
              .split("Z")[0];
            if (b_date === cur_date) {
              let [hours, minutes, seconds] = b_time.split(":").map(Number);
              let bTimeDate = new Date();
              bTimeDate.setHours(hours, minutes, seconds, 0);
              let endTimeDate = new Date(bTimeDate.getTime() + 30 * 60 * 1000);
              let fifteenMinutesBefore = new Date(
                bTimeDate.getTime() - 15 * 60 * 1000
              );
              let [curHours, curMinutes, curSeconds] = cur_time
                .split(":")
                .map(Number);
              let curDateTime = new Date();
              curDateTime.setHours(curHours, curMinutes, curSeconds, 0);
              if (curDateTime >= bTimeDate && curDateTime <= endTimeDate) {
                tbl_booking_status = "1";
              }
              if (
                curDateTime >= fifteenMinutesBefore &&
                curDateTime < bTimeDate
              ) {
                tbl_allocate_time = "1";
              }
            }
          }
          const table = {
            id: row.table_id,
            table_name: row.table_name,
            seating_capacity: row.seating_capacity,
            waiter_name: row.waiter_name,
            is_ac: row.is_ac,
            status: row.status,
            order_id: row.order_id,
            kotstatus: row.kotstatus,
            qr_order_cus_status: row.qr_order_cus_status,
            ac_charge: row.ac_charge,
            customer_name: row.customer_name,
            item_count: row.item_count,
            booking_status: tbl_booking_status,
            tbl_allocate_time: tbl_allocate_time,
            main_tbl_id: row.main_tbl_id,
            split_tables: [],
            split_table_count: 0,
          };
          acc[row.floor_id].area[row.area_id].table.push(table);
          tableIndex = acc[row.floor_id].area[row.area_id].table.length - 1;
          acc[row.floor_id].table_count++;
        }
        // Add table order details if exists
        if (row.tbl_order_id) {
          const splitTableOrder = {
            id: row.tbl_order_id,
            order_id: row.split_order_id == null ? 0 : row.split_order_id,
            kotstatus: row.tbl_order_kot_status,
            order_no: row.order_no,
            split_table_name: row.split_table_name,
            is_split_table: "1",
          };
          acc[row.floor_id].area[row.area_id].table[
            tableIndex
          ].split_tables.push(splitTableOrder);
          // Increment the split table count for this specific table
          acc[row.floor_id].area[row.area_id].table[tableIndex]
            .split_table_count++;
        } else {
          const splitTableOrder = {
            id: row.tbl_order_id,
            order_id: row.order_id == null ? 0 : row.order_id,
            kotstatus: row.kotstatus,
            split_table_name: row.split_table_name,
            is_split_table: "0",
          };
          acc[row.floor_id].area[row.area_id].table[
            tableIndex
          ].split_tables.push(splitTableOrder);
          // For non-split tables, you might want to increment or not - depends on your business logic
          // acc[row.floor_id].area[row.area_id].table[tableIndex].split_table_count++;
        }
      }
      return acc;
    }, {});
    // Convert areas from object to array
    const response = Object.values(floors).map((floor: any) => ({
      ...floor,
      area: Object.values(floor.area),
    }));
    return response;
  };
  //update order status
  update_order_status = async (params: any) => {
    const entityManager = getManager();
    var result = await entityManager.query(
      "SELECT * FROM ps_m_order_hdr where order_status=? and id=?",
      [5, params.id] //order status=>1-orderplaced,2-kot,3-ready,4-complete,5-cancelled
    );
    if (result.length > 0) {
      let data = {
        successful: 0,
        message:
          "Apologies, but the order was cancelled due to unforeseen circumstances.",
      };
      return data;
    } else {
      let args;
      if (params.order_status == 4) {
        args = {
          order_status: params.order_status,
          kotstatus: params.kotstatus,
          service_person: params.service_person,
          status: params.status ?? "Settled",
          last_update_biller_id:
            params.last_update_biller_id == undefined ||
            params.last_update_biller_id == null
              ? 0
              : params.last_update_biller_id,
        };
        const socket = WebSocketModule.getInstance();
        if (params.order_from == "2") {
          socket.sendNotificationToOutlet(params.outlet_id, {
            title: `order competed`,
            body: params.id,
            type: "track_order",
          });
        } else {
          socket.sendNotificationToOutlet(params.outlet_id, {
            title: "An order completed.",
            body: params.order_no,
            type: "kot",
          });
        }
        // socket.sendNotificationToOutlet(params.outlet_id, {
        //   title: "An order completed.",
        //   body: params.order_no,
        //   type: "kot",
        // });
      } else {
        if (params.order_status == 2) {
          const socket = WebSocketModule.getInstance();
          socket.sendNotificationToOutlet(params.outlet_id, {
            title: "An online order moved to KOT display.",
            body: `${params.order_no}`,
            type: "kot",
          });
        }
        args = {
          order_status: params.order_status,
          kotstatus: params.kotstatus,
          service_person: params.service_person,
          status: params.status,
          biller_id:
            params.biller_id == undefined || params.biller_id == null
              ? 0
              : params.biller_id,
          last_update_biller_id:
            params.last_update_biller_id == undefined ||
            params.last_update_biller_id == null
              ? 0
              : params.last_update_biller_id,
        };
      }
      let sql = "update ps_m_order_hdr set ? where id=?";
      return entityManager.query(sql, [args, params.id]);
    }
  };
  //update  customer details
  update_customer = async (params: any) => {
    const entityManager = getManager();
    let args = {
      first_name: params.first_name,
      last_name: params.last_name,
      country: params.country,
      state: params.state,
      area: params.city,
      zipcode: params.zipcode,
      address1: params.address1,
      address2: params.address2,
    };
    let sql = "update ps_m_customers set ? where id=?";
    return entityManager.query(sql, [args, params.customer_id]);
  };
  // get unclear table orders
  unclear_tbl_orders = async (params: any) => {
    const entityManager = getManager();
    let selectsql =
      "select t.id,t.table_name,t.seating_capacity,o.qr_order_cus_status,t.waiter_name,t.is_ac,t.area,t.outlet_id,t.business_id,t.is_active,o.kotstatus,o.ac_charge,t.status as table_status,t.order_id,o.order_no,o.kotstatus,(select count(id) as item_count from ps_m_order_item where o_hdr_id=t.order_id and status in ('Draft','Settled')) as item_count from ps_m_table_configuration t  join ps_m_order_hdr o on t.order_id=o.id where t.is_active='1' and t.business_id=? and t.outlet_id=? and t.order_id <> 0 and date(o.c_ts) < curdate()";
    return entityManager.query(selectsql, [
      params.business_id,
      params.outlet_id,
    ]);
  };
  tbl_orders = async (params: any) => {
    const entityManager = getManager();
    let selectsql =
      "select t.id as table_id,t.table_name,tblodr.id,o.kotstatus,tblodr.split_table_name,'1' as is_split_table,o.status as order_status,tblodr.order_id,o.order_no,o.kotstatus,(select count(id) as item_count from ps_m_order_item where o_hdr_id=t.order_id and status in ('Draft','Settled')) as item_count from ps_m_table_configuration t left join ps_m_table_orders tblodr on t.id = tblodr.table_id left join ps_m_order_hdr o on tblodr.order_id=o.id where t.is_active='1' and t.business_id=?  and t.outlet_id=? and tblodr.table_id=? and tblodr.is_active='1' ";
    return entityManager.query(selectsql, [
      params.business_id,
      params.outlet_id,
      params.table_id,
    ]);
  };
  //update unclear orders
  update_unclear_orders = async (params: any) => {
    const ids = params.id.join(", ");
    const entityManager = getManager();
    let args = {
      status: "0",
      order_id: 0,
    };
    await entityManager.query(
      "update ps_m_table_orders set order_id=0 where date(c_ts) < curdate()",
      []
    );
    await entityManager.query(
      "update ps_m_table_configuration set main_tbl_id=0 where id in (" +
        ids +
        ")",
      []
    );
    let sql = "update ps_m_table_configuration set ? where id in (" + ids + ")";
    return entityManager.query(sql, [args, ids]);
  };
  // merge table with order place
  join_table = async (params: any) => {
    const entityManager = getManager();
    if (params.merge_tbl_id == undefined) {
      return entityManager.query(
        "update ps_m_table_configuration set main_tbl_id = 0 where main_tbl_id = ?",
        [params.table_id]
      );
    } else {
      const ids = params.merge_tbl_id.join(", ");
      let args = {
        main_tbl_id: params.main_tbl_id,
      };
      await entityManager.query(
        "update ps_m_table_configuration set main_tbl_id = 0 where main_tbl_id = ?",
        [params.main_tbl_id]
      );
      let sql =
        "update ps_m_table_configuration set ? where id in (" + ids + ")";
      return entityManager.query(sql, [args, ids]);
    }
  };
  split_table = async (params: any) => {
    const entityManager = getManager();
    const { table_id, split_group_count, order_id } = params;
    try {
      // Fetch existing table orders
      const existingSplitOrders = await entityManager.query(
        "SELECT * FROM ps_m_table_orders WHERE table_id = ? and is_active ='1'",
        [table_id]
      );
      const generateSplitName = (index: any) => {
        return String.fromCharCode(65 + index); // 65 is ASCII for 'A'
      };
      // Count occupied orders
      const occupiedSplitOrders = existingSplitOrders.filter(
        (order: any) => order.order_id != 0
      );
      // If no existing orders, create empty orders
      if (existingSplitOrders.length == 0) {
        for (let i = 0; i < split_group_count; i++) {
          let result = await entityManager.query(
            "INSERT INTO ps_m_table_orders (table_id, order_id,split_table_name) VALUES (?, ?, ?)",
            [table_id, i == 0 ? order_id : 0, generateSplitName(i)]
          );
          i == 0
            ? await entityManager.query(
                "UPDATE ps_m_order_hdr set split_table_id=?,split_table_name=? where id=?",
                [result.insertId, generateSplitName(i), order_id]
              )
            : "";
        }
        return 1;
      }
      // If existing orders count differs from required count
      if (existingSplitOrders.length != split_group_count) {
        // If more orders needed
        if (existingSplitOrders.length < split_group_count) {
          const additionalOrders =
            split_group_count - existingSplitOrders.length;
          const existingNames = existingSplitOrders.map(
            (order: any) => order.split_table_name
          );
          const usedNames = [...existingNames];
          for (let i = 0; i < additionalOrders; i++) {
            // Find the first available letter not in usedNames
            let nameIndex = 0;
            let split_tbl_name = generateSplitName(nameIndex);
            while (usedNames.includes(split_tbl_name)) {
              nameIndex++;
              split_tbl_name = generateSplitName(nameIndex);
            }
            // Add to our tracking array of used names
            usedNames.push(split_tbl_name);
            // Insert the new order with unique name
            await entityManager.query(
              "INSERT INTO ps_m_table_orders (table_id, order_id, split_table_name) VALUES (?, 0, ?)",
              [table_id, split_tbl_name]
            );
          }
        } else {
          const availableSplitOrders = existingSplitOrders.filter(
            (order: any) => order.order_id == 0
          );
          // Availability check condition
          const isAvailableForSplit =
            // If no orders are occupied, allow any split
            occupiedSplitOrders.length === 0 ||
            // If existing available splits are enough for requested split count
            availableSplitOrders.length >= split_group_count ||
            // If occupied orders count allows reduction
            occupiedSplitOrders.length <= split_group_count;
          // If not available for split, return 0
          if (!isAvailableForSplit || split_group_count == 0) {
            if (split_group_count == 0) {
              await entityManager.query(
                "update ps_m_table_orders set is_active = '0' WHERE table_id IN (?)",
                [table_id]
              );
              await entityManager.query(
                "update ps_m_table_configuration set order_id = ? WHERE id =?",
                [order_id, table_id]
              );
              await entityManager.query(
                "update ps_m_order_hdr set split_table_id = 0,split_table_name='' WHERE id =?",
                [order_id]
              );
              const ordersToRemove =
                existingSplitOrders.length - split_group_count;
              await entityManager.query(
                "DELETE FROM ps_m_table_orders WHERE id IN (SELECT id FROM (SELECT id FROM ps_m_table_orders WHERE table_id = ? AND order_id = 0 ORDER BY id DESC LIMIT ?) AS temp)",
                [table_id, ordersToRemove]
              );
            } else {
              return 0;
            }
          }
          // Remove excess empty orders
          const ordersToRemove = existingSplitOrders.length - split_group_count;
          await entityManager.query(
            "DELETE FROM ps_m_table_orders WHERE id IN (SELECT id FROM (SELECT id FROM ps_m_table_orders WHERE table_id = ? AND order_id = 0 ORDER BY id DESC LIMIT ?) AS temp)",
            [table_id, ordersToRemove]
          );
        }
      }
      return (
        await entityManager.query(
          "SELECT * FROM ps_m_table_orders WHERE table_id = ? and is_active ='1'",
          [table_id]
        )
      )[0]; // Success
    } catch (error) {
      console.error("Error in split_table:", error);
      return 0; // Failure
    }
  };
  is_order_in_billing = async (id: any, params: any) => {
    const entityManager = getManager();
    let sql =
      id == 0
        ? `update ps_m_order_hdr set is_order_in_billing = 0 where biller_id=${params.biller_id}`
        : `update ps_m_order_hdr set is_order_in_billing = ? where id =?`;
    return entityManager.query(sql, [params.biller_id, id]);
  };
  getOrdersCount = async (param: any) => {
    const entityManager = getManager();
    const sql = `SELECT 
     -- Order Level Counts (based on header status)
     COALESCE(SUM(CASE WHEN h.kotstatus = 2 AND h.order_status = 2 AND i.status not in ('Hold','Cancelled') THEN 1 ELSE 0 END), 0) AS queue,
     COALESCE(SUM(CASE WHEN h.kotstatus = 3 AND h.order_status = 2 AND i.status not in ('Hold','Cancelled') THEN 1 ELSE 0 END), 0) AS preparing,
     COALESCE(SUM(CASE WHEN h.kotstatus = 4 AND h.order_status = 3 AND i.status not in ('Hold','Cancelled') THEN 1 ELSE 0 END), 0) AS ready,
     
     -- CORRECTED: Item-based counts for takeaway/dinein
     COALESCE(SUM(CASE 
         WHEN h.kotStatus IN (2,3) AND h.order_status = 2 AND i.status not in ('Hold','Cancelled') 
         AND (i.take_away_qty > 0 OR h.is_takeaway = '1') 
         THEN (i.quantity - COALESCE(i.prepared_count, 0))
         ELSE 0 
     END), 0) AS take_away,
     
     COALESCE(SUM(CASE 
         WHEN h.table_id != 0 AND h.kotStatus IN (2,3) AND h.order_status = 2 AND i.status not in ('Hold','Cancelled')
         AND (i.take_away_qty = 0 OR i.take_away_qty IS NULL)
         THEN (i.quantity - COALESCE(i.prepared_count, 0))
         ELSE 0 
     END), 0) AS dinein,
     
     COALESCE(SUM(CASE WHEN h.order_from = '1' AND h.kotStatus IN (2,3) AND h.order_status = 2 THEN 1 ELSE 0 END), 0) AS online_order,
     
     -- Online delivery orders (active - queue + preparing)
     COALESCE(SUM(CASE WHEN h.order_from = '1' AND h.order_deliver_type = 'delivery' AND h.kotStatus IN (2,3) AND h.order_status = 2 AND i.status not in ('Hold','Cancelled') THEN 1 ELSE 0 END), 0) AS online_delivery,
     
     -- Online pickup orders (active - queue + preparing)
     COALESCE(SUM(CASE WHEN h.order_from = '1' AND h.order_deliver_type = 'pickup' AND h.kotStatus IN (2,3) AND h.order_status = 2 AND i.status  not in ('Hold','Cancelled') THEN 1 ELSE 0 END), 0) AS online_pickup,
     
     -- Online delivery orders ready for dispatch
     COALESCE(SUM(CASE WHEN h.order_from = '1' AND h.order_deliver_type = 'delivery' AND h.kotstatus = 4 AND h.order_status = 3 AND i.status not in ('Hold','Cancelled') THEN 1 ELSE 0 END), 0) AS delivery_ready,
     
     -- Online pickup orders ready for collection
     COALESCE(SUM(CASE WHEN h.order_from = '1' AND h.order_deliver_type = 'pickup' AND h.kotstatus = 4 AND h.order_status = 3 AND i.status not in ('Hold','Cancelled') THEN 1 ELSE 0 END), 0) AS pickup_ready,
     
     COALESCE(SUM(CASE WHEN h.kotstatus IN (2,3) AND h.order_status = 2  AND i.status not in ('Hold','Cancelled') THEN 1 ELSE 0 END), 0) AS active,
     COALESCE(SUM(CASE WHEN h.kotstatus = 4 AND h.order_status = 3 AND i.status not in ('Hold','Cancelled') THEN 1 ELSE 0 END), 0) AS completed,
              
     -- Item Level Counts
     COALESCE(COUNT(CASE WHEN i.status = 'Hold' THEN i.id END), 0) AS hold_items,
     COALESCE(COUNT(CASE WHEN i.status = 'Cancelled' THEN i.id END), 0) AS cancelled_items,
     
     -- Additional Item Status Counts
     COALESCE(COUNT(CASE WHEN i.status = 'Draft' THEN i.id END), 0) AS draft_items,
     COALESCE(COUNT(CASE WHEN i.kotstatus = 2 AND i.status not in ('Hold','Cancelled') THEN i.id END), 0) AS queue_items,
     COALESCE(COUNT(CASE WHEN i.kotstatus = 3 AND i.status not in ('Hold','Cancelled') THEN i.id END), 0) AS preparing_items,
     COALESCE(COUNT(CASE WHEN i.kotstatus = 4 AND i.status not in ('Hold','Cancelled') THEN i.id END), 0) AS ready_items,
     
     -- Total Items Count
     COALESCE(COUNT(i.id), 0) AS total_items
 
 FROM ps_m_order_hdr h
 LEFT JOIN ps_m_order_item i ON h.id = i.o_hdr_id 
 WHERE h.is_active = '1' 
   AND h.business_id = ?
   AND h.outlet_id = ?
   AND DATE(h.c_ts) = CURDATE()`;
    return entityManager.query(sql, [param.business_id, param.outlet_id]);
  };
  private async getTotalReadyCount(
    entityManager: any,
    business_id: string,
    outlet_id: string
  ): Promise<number> {
    const sql = `
      SELECT 
        (
          SELECT COUNT(*) 
          FROM ps_m_order_hdr 
          WHERE is_active = '1' 
          AND business_id = ? 
          AND outlet_id = ? 
          AND order_status = 3 
          AND kotstatus = 4
        ) +
        (
          SELECT COUNT(DISTINCT oi.id) 
          FROM ps_m_order_item oi 
          LEFT JOIN ps_m_order_hdr oh ON oi.o_hdr_id = oh.id 
          WHERE oi.is_active = '1' 
          AND oi.business_id = ? 
          AND oi.outlet_id = ? 
          AND oi.kotstatus = 4 
          AND oh.order_status IN (2, 3) 
          AND oh.kotstatus != 4
        ) as total_count`;

    const result = await entityManager.query(sql, [
      business_id,
      outlet_id,
      business_id,
      outlet_id,
    ]);
    return result[0]?.total_count || 0;
  }

  private async getReadyOrders(
    entityManager: any,
    business_id: string,
    outlet_id: string
  ): Promise<any[]> {
    const sql = `
      SELECT 
        'order' as type,
        a.c_ts,
        a.biller_id, 
        a.order_from, 
        a.order_status, 
        a.rtn_sub_total as retTotBil, 
        a.return_total, 
        a.id, 
        a.order_no, 
        a.total, 
        a.status, 
        a.tax,
        a.discount, 
        a.sub_total, 
        a.actual_amount, 
        a.kotstatus, 
        a.is_takeaway, 
        a.table_id,
        a.tip_amount, 
        a.order_date as date, 
        a.order_time as time, 
        a.platform,
        
        -- Customer data
        b.first_name, 
        b.last_name, 
        b.mobile,
        
        -- Biller name
        CONCAT_WS(' ', NULLIF(TRIM(d.first_name), ''), NULLIF(TRIM(d.last_name), '')) as biller_name,
        
        -- Formatted dates
        DATE_FORMAT(a.c_ts, '%d-%m-%Y') as created_date,
        TIME_FORMAT(a.c_ts, '%H:%i:%s') as created_time,
        
        -- Order items count
        COALESCE(oi_count.order_items, 0) as order_items,
        
        -- Item specific fields (null for orders)
        NULL as item_id,
        NULL as item_name,
        NULL as item_price,
        NULL as item_quantity,
        NULL as item_kotstatus,
        NULL as prod_id,
        NULL as generic_name,
        NULL as is_combo
        
      FROM ps_m_order_hdr a 
      LEFT JOIN ps_m_customers b ON a.customer_id = b.id 
      LEFT JOIN ps_m_users d ON d.id = a.biller_id 
      LEFT JOIN (
        SELECT o_hdr_id, COUNT(id) as order_items
        FROM ps_m_order_item 
        WHERE is_active = '1' AND business_id = ? AND outlet_id = ?
        GROUP BY o_hdr_id
      ) oi_count ON a.id = oi_count.o_hdr_id
      
      WHERE a.is_active = '1' 
      AND a.business_id = ? 
      AND a.outlet_id = ? 
      AND a.order_status = 3 
      AND a.kotstatus = 4
      AND DATE(a.c_ts) = CURDATE()`;

    return entityManager.query(sql, [
      business_id,
      outlet_id,
      business_id,
      outlet_id,
    ]);
  }

  private async getReadyItems(
    entityManager: any,
    business_id: string,
    outlet_id: string
  ): Promise<any[]> {
    const sql = `
      SELECT 
        'item' as type,
        oh.c_ts,
        oh.biller_id, 
        oh.order_from, 
        oh.order_status, 
        oh.rtn_sub_total as retTotBil, 
        oh.return_total, 
        oh.id, 
        oh.order_no, 
        oh.total, 
        oh.status, 
        oh.tax,
        oh.discount, 
        oh.sub_total, 
        oh.actual_amount, 
        oh.kotstatus, 
        oh.is_takeaway, 
        oh.table_id,
        oh.tip_amount, 
        oh.order_date as date, 
        oh.order_time as time, 
        oh.platform,
        
        -- Customer data
        cb.first_name, 
        cb.last_name, 
        cb.mobile,
        
        -- Biller name
        CONCAT_WS(' ', NULLIF(TRIM(db.first_name), ''), NULLIF(TRIM(db.last_name), '')) as biller_name,
        
        -- Formatted dates
        DATE_FORMAT(oh.c_ts, '%d-%m-%Y') as created_date,
        TIME_FORMAT(oh.c_ts, '%H:%i:%s') as created_time,
        
        -- Order items count (0 for individual items)
        0 as order_items,
        
        -- Item specific fields
        oi.id as item_id,
        CASE 
          WHEN pd.is_generic = '1' THEN COALESCE(oi.generic_name, 'Manual Item')
          WHEN oi.is_combo != 0 AND oi.is_combo IS NOT NULL THEN 'Combo Item'
          ELSE COALESCE(pd.prod_name, oi.generic_name, 'Unknown Item')
        END as item_name,
        oi.price as item_price,
        oi.quantity as item_quantity,
        oi.kotstatus as item_kotstatus,
        oi.prod_id,
        oi.generic_name,
        oi.is_combo
        
      FROM ps_m_order_item oi
      LEFT JOIN ps_m_order_hdr oh ON oi.o_hdr_id = oh.id
      LEFT JOIN ps_m_customers cb ON oh.customer_id = cb.id 
      LEFT JOIN ps_m_users db ON db.id = oh.biller_id 
      LEFT JOIN ps_m_product_hdr pd ON oi.prod_id = pd.id
      
      WHERE oi.is_active = '1' 
      AND oi.business_id = ? 
      AND oi.outlet_id = ? 
      AND oi.kotstatus = 4 
      AND oh.order_status IN (2, 3)
      AND DATE(oh.c_ts) = CURDATE()
      AND oh.kotstatus != 4`;

    return entityManager.query(sql, [business_id, outlet_id]);
  }

  private async getTableDetails(
    entityManager: any,
    tableIds: number[]
  ): Promise<Map<number, any>> {
    if (!tableIds.length) return new Map();

    const placeholders = tableIds.map(() => "?").join(",");
    const sql = `
      SELECT 
        td.id, 
        td.table_name, 
        td.waiter_name, 
        td.area as table_area_id,
        td.seating_capacity, 
        td.is_ac, 
        td.status as table_status,
        ta.area_name, 
        ta.floor as floor_id,
        tf.floor_name
      FROM ps_m_table_configuration td 
      LEFT JOIN ps_m_table_config_area ta ON td.area = ta.id
      LEFT JOIN ps_m_table_config_floor tf ON ta.floor = tf.id
      WHERE td.id IN (${placeholders})`;

    const tableDetails = await entityManager.query(sql, tableIds);

    return new Map(tableDetails.map((table: any) => [table.id, table]));
  }

  private async processResultsWithTableDetails(
    entityManager: any,
    results: any[]
  ): Promise<any[]> {
    // Get unique table IDs that need details
    const tableIds = [
      ...new Set(
        results
          .filter((row) => row.table_id && row.table_id > 0)
          .map((row) => row.table_id)
      ),
    ];

    // Fetch table details if needed
    const tableDetailsMap = await this.getTableDetails(entityManager, tableIds);

    // Process each result
    return results.map((row: any) => {
      // Add table details if applicable
      if (row.table_id && row.table_id > 0) {
        const tableDetail = tableDetailsMap.get(row.table_id);
        if (tableDetail) {
          row.tbl_details = [
            {
              id: row.table_id,
              table_name: tableDetail.table_name,
              waiter_name: tableDetail.waiter_name,
              area: tableDetail.table_area_id,
              area_name: tableDetail.area_name,
              floor: tableDetail.floor_id,
              floor_name: tableDetail.floor_name,
              status: tableDetail.table_status,
              order_id: row.id,
              seating_capacity: tableDetail.seating_capacity,
              is_ac: tableDetail.is_ac,
            },
          ];
        } else {
          row.tbl_details = [];
        }
      } else {
        row.tbl_details = [];
      }

      // For items, add item specific data and clean up
      if (row.type === "item") {
        row.item_details = {
          item_id: row.item_id,
          item_name: row.item_name,
          item_price: row.item_price,
          item_quantity: row.item_quantity,
          item_kotstatus: row.item_kotstatus,
          prod_id: row.prod_id,
          generic_name: row.generic_name,
          is_combo: row.is_combo,
        };

        // Clean up item fields from main object
        delete row.item_id;
        delete row.item_name;
        delete row.item_price;
        delete row.item_quantity;
        delete row.item_kotstatus;
        delete row.prod_id;
        delete row.generic_name;
        delete row.is_combo;
      }

      // Clean up timestamp - keep formatted dates
      delete row.c_ts;

      return row;
    });
  }
}
