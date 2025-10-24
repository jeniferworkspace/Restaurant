import { getManager } from "typeorm";

export class InventoryPurchase {
  //get
  get = async (req: any) => {
    const entityManager = getManager();
    try {
      let business_id = req.query.business_id;
      let outlet_id = req.query.outlet_id;
      if (req.params.id == undefined) {
        var p_hdr_res = await entityManager.query(
          "SELECT * FROM ps_m_purchase_hdr WHERE business_id=? AND outlet_id=? AND is_active=?",
          [business_id, outlet_id, "1"]
        );
        for (let i = 0; i < p_hdr_res.length; i++) {
          let sql = `SELECT pi.* FROM ps_m_purchase_item pi LEFT JOIN ps_m_inventory_product p on pi.product_id = p.id LEFT JOIN ps_m_unit unit ON unit.id=p.unit_id LEFT JOIN ps_m_uom uom ON uom.id=p.uom_id WHERE pi.purchase_hdr_id=?`;
          var p_item_res = await entityManager.query(sql, [p_hdr_res[i].id]);
          console.log(p_item_res, "p_item_resp_item_res");
          p_hdr_res[i]["purchase_items"] = p_item_res;
        }
        return p_hdr_res;
      } else {
        var p_hdr_res = await entityManager.query(
          "SELECT * FROM ps_m_purchase_hdr WHERE id=?",
          [req.params.id]
        );
        let sql = `SELECT pi.* FROM ps_m_purchase_item pi LEFT JOIN ps_m_inventory_product p on pi.product_id = p.id LEFT JOIN ps_m_unit unit ON unit.id=p.unit_id LEFT JOIN ps_m_uom uom ON uom.id=p.uom_id WHERE pi.purchase_hdr_id=?`;
        var p_item_res = await entityManager.query(sql, [req.params.id]);
        p_hdr_res[0]["purchase_items"] = p_item_res;
        return p_hdr_res;
      }
    } catch (error) {
      let res = {
        status: 0,
        err: error,
      };
      return res;
    }
  };
  //insert purchase hdr
  insertPurchaseHdr = async (params: any) => {
    const entityManager = getManager();
    let purchase_hdr_sql = "";
    try {
      let purchase_hdr_data = {
        supplier_id: params.supplier_id,
        business_id: params.business_id,
        outlet_id: params.outlet_id,
      };
      purchase_hdr_sql = `INSERT INTO ps_m_purchase_hdr SET ? `;
      return await entityManager.query(purchase_hdr_sql, [purchase_hdr_data]);
    } catch (error) {
      let res = {
        status: 0,
        err: error,
      };
      return res;
    }
  };
  //insert purchase products
  insertPurchaseItem = async (params: any, insert_id: any) => {
    const entityManager = getManager();
    let purchase_products = params.purchase_items;
    let sql_string = "";
    let purchase_product_sql = "";
    try {
      // insert purchase products
      const purchase_product_sql = `
  INSERT INTO ps_m_purchase_item (
    purchase_hdr_id,
    product_id,
    unit_value,
    unit_price,
    price,
    quantity,
    available_qty
  ) VALUES ?`;
      const values = purchase_products.map((item: any) => [
        insert_id,
        item.product_id,
        item.unit_value,
        item.unit_price,
        item.unit_price * item.unit_qty,
        item.quantity,
        item.available_qty,
      ]);

      return entityManager.query(purchase_product_sql, [values]);
    } catch (error) {
      let res = {
        status: 0,
        err: error,
      };
      return res;
    }
  };
  //insert purchase hdr
  updatePurchaseHdr = async (params: any, id: any) => {
    const entityManager = getManager();
    let purchase_hdr_sql = "";
    try {
      let purchase_hdr_data = {
        supplier_id: params.supplier_id,
      };
      purchase_hdr_sql = `UPDATE ps_m_purchase_hdr SET ? `;
      return await entityManager.query(purchase_hdr_sql, [purchase_hdr_data]);
    } catch (error) {
      let res = {
        status: 0,
        err: error,
      };
      return res;
    }
  };
  //return purchase product
  return = async (params: any) => {
    const entityManager = getManager();
    try {
      let purchase_products = params.purchase_items;
      let price_update_sql = "";
      let reason_update_sql = "";
      let rtn_qty_update_sql = "";
      let p_return_insert_sql = "";
      let update_sql = "";
      let product_ids: any = []; //id check in where condition
      purchase_products.forEach((item: any) => {
        product_ids.push(item.id);
        rtn_qty_update_sql = `WHEN ${item.id} THEN available_qty - ${item.quantity} `;
        price_update_sql = `WHEN ${item.id} THEN price - (${
          item.unit_price * item.unit_qty
        }) `;
        // rtn_qty_update_sql = `WHEN ${item.id} THEN ${item.return_qty} `;
      });
      /* purchase_products.forEach((item: any) => {
        p_return_insert_sql = `WHEN ${item.id} THEN quantity - ${item.quantity} `;
        // reason_update_sql = `WHEN ${item.id} THEN ${item.return_reason} `;
        // rtn_qty_update_sql = `WHEN ${item.id} THEN ${item.return_qty} `;
      }); */
      //update qty in purchase item table
      update_sql = `UPDATE ps_m_purchase_item SET available_qty =
                                (CASE id ${rtn_qty_update_sql} 
                                  ELSE available_qty END),price =
                                  (CASE id ${price_update_sql} 
                                    ELSE price END)  WHERE id IN (${product_ids})
                                 `;
      /*      update_sql = `UPDATE ps_m_purchase_item SET quantity =
                                (CASE id ${qty_update_sql} 
                                  ELSE quantity END),return_reason =
                                  (CASE id ${reason_update_sql} 
                                    ELSE return_reason END) 
                                    WHERE id IN (${product_ids}), return_qty =
                                  (CASE id ${rtn_qty_update_sql} 
                                    ELSE return_qty END) 
                                    WHERE id IN (${product_ids})
                                 `; */
      //insert return items in purchase return table
      p_return_insert_sql = `INSERT INTO ps_m_purchase_return_item (purchase_item_id, product_id, unit_value, quantity, reason) VALUES ?`;
      //update return status and quantity in purchase item table
      entityManager
        .query(p_return_insert_sql, [
          purchase_products.map((rtn_item: any) => [
            rtn_item.id,
            rtn_item.product_id,
            rtn_item.unit_value,
            rtn_item.quantity,
            rtn_item.reason,
          ]),
        ])
        .then((prtn_item_res) => {
          // if (params.type == "all") {
          //update return status in purchase hdr table
          return entityManager.query(update_sql, [
            params.return_reason,
            params.id,
          ]);
          // .then((p_hdr_res) => {

          // })
          // .catch((error) => {
          //   console.log(error);
          //    let res = {
          //      status: 0,
          //      err: error,
          //    };
          //    return res;
          // });
          // }
        })
        .catch((error) => {
          console.log(error);
          let res = {
            status: 0,
            err: error,
          };
          return res;
        });
    } catch (error) {
      let res = {
        status: 0,
        err: error,
      };
      return res;
    }
  };
  //delete
  delete = async (params: any) => {
    const entityManager = getManager();
    try {
      if (
        params.purchase_items.length <= 0 ||
        params.purchase_items == undefined
      ) {
        //delete purchase data in all table
        entityManager
          .query(`DELETE FROM ps_m_purchase_item WHERE purchase_hdr_id = ? `, [
            params.id,
          ])
          .then((p_prod_item) => {
            return entityManager.query(
              "UPDATE ps_m_purchase_hdr SET is_active='0' WHERE id = ?",
              [params.id]
            );
          })
          .catch((error) => {
            let res = {
              status: 0,
              err: error,
            };
            return res;
          });
      } else {
        //delete purchase product items by purchase hdr id
        return entityManager.query(
          `DELETE FROM ps_m_purchase_item WHERE purchase_hdr_id = ? `,
          [params.id]
        );
      }
    } catch (error) {
      console.log(error);
      let res = {
        status: 0,
        err: error,
      };
      return res;
    }
  };
}
