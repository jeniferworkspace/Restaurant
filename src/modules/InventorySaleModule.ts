import { getManager } from "typeorm";

export class InventorySale {
  //get
  get = async (req: any) => {
    const entityManager = getManager();
    try {
      let business_id = req.query.business_id;
      let outlet_id = req.query.outlet_id;
      if (req.params.id == undefined) {
        var s_hdr_res = await entityManager.query(
          "SELECT * FROM ps_m_sales_hdr WHERE business_id=? AND outlet_id=? AND is_active=?",
          [business_id, outlet_id, "1"]
        );
        for (let i = 0; i < s_hdr_res.length; i++) {
          let sql = `SELECT pi.* FROM ps_m_sales_item pi LEFT JOIN ps_m_inventory_product p on pi.product_id = p.id LEFT JOIN ps_m_unit unit ON unit.id=p.unit_id LEFT JOIN ps_m_uom uom ON uom.id=p.uom_id WHERE pi.sales_hdr_id=?`;
          var s_item_res = await entityManager.query(sql, [s_hdr_res[i].id]);
          s_hdr_res[i]["sales_items"] = s_item_res;
        }
        return s_hdr_res;
      } else {
        var s_hdr_res = await entityManager.query(
          "SELECT * FROM ps_m_sales_hdr WHERE id=?",
          [req.params.id]
        );
        let sql = `SELECT pi.* FROM ps_m_sales_item pi LEFT JOIN ps_m_inventory_product p on pi.product_id = p.id LEFT JOIN ps_m_unit unit ON unit.id=p.unit_id LEFT JOIN ps_m_uom uom ON uom.id=p.uom_id WHERE pi.sales_hdr_id=?`;
        var p_item_res = await entityManager.query(sql, [req.params.id]);
        s_hdr_res[0]["sales_items"] = p_item_res;
        return s_hdr_res;
      }
    } catch (error) {
      let res = {
        status: 0,
        err: error,
      };
      return res;
    }
  };
  //insert sales hdr
  insertSalesHdr = async (params: any) => {
    const entityManager = getManager();
    let sales_hdr_sql = "";
    try {
      let sales_hdr_data = {
        business_id: params.business_id,
        outlet_id: params.outlet_id,
        name: params.name,
      };
      sales_hdr_sql = `INSERT INTO ps_m_sales_hdr SET ? `;
      return await entityManager.query(sales_hdr_sql, [sales_hdr_data]);
    } catch (error) {
      let res = {
        status: 0,
        err: error,
      };
      return res;
    }
  };
  //insert sales products
  insertSalesItem = async (params: any, insert_id: any) => {
    const entityManager = getManager();
    let sales_products = params.sales_items;
    let sales_product_sql = "";
    try {
      // insert sales products
      sales_product_sql = `INSERT INTO ps_m_sales_item (sales_hdr_id,product_id,purchase_item_id,unit_value,quantity) values ?`;
      await entityManager
        .query(sales_product_sql, [
          sales_products.map((item: any) => [
            insert_id,
            item.product_id,
            item.product_id, //purchase item id
            item.unit_value,
            item.unit_value * item.unit_qty,
          ]),
        ])
        .then(async (sales_item_res) => {
          // update quantity in purchase item table
          let product_ids: any = []; //id check in where condition
          let purchaseQty_sql;
          sales_products.forEach((item: any) => {
            product_ids.push(item.product_id);
            purchaseQty_sql = `WHEN ${item.product_id} THEN available_qty - ${item.quantity} `; // ${item.unit_value * item.unit_qty}
          });
          let purchaseQty_update_sql = `UPDATE ps_m_purchase_item SET available_qty =
                                (CASE id ${purchaseQty_sql} 
                                  ELSE available_qty END) WHERE id IN (${product_ids})
                                 `;
          await entityManager.query(purchaseQty_update_sql, []);
          return sales_item_res;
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
      console.log(error);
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
  //return sales product
  return = async (params: any) => {
    const entityManager = getManager();
    try {
      let sales_products = params.sales_items;
      let s_return_insert_sql = "";
      let product_ids: any = []; //id check in where condition
      sales_products.forEach((item: any) => {
        product_ids.push(item.id);
      });
      //insert return items in sales return table
      s_return_insert_sql = `INSERT INTO ps_m_sales_return_item (sales_item_id, product_id, unit_value, quantity, return_type) VALUES ?`;
      //update return status and quantity in purchase item table
      entityManager
        .query(s_return_insert_sql, [
          sales_products.map((rtn_item: any) => [
            rtn_item.id,
            rtn_item.product_id,
            rtn_item.unit_value,
            rtn_item.quantity,
            rtn_item.return_type,
          ]),
        ])
        .then((srtn_item_res) => {
          return srtn_item_res;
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
      if (params.sales_items.length <= 0 || params.sales_items == undefined) {
        //delete sales data in all table
        entityManager
          .query(`DELETE FROM ps_m_sales_item WHERE sales_hdr_id = ? `, [
            params.id,
          ])
          .then((p_prod_item) => {
            return entityManager.query(
              "UPDATE ps_m_sales_hdr SET is_active='0' WHERE id = ?",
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
        //delete sales product items by sales hdr id
        return entityManager.query(
          `DELETE FROM ps_m_sales_item WHERE sales_hdr_id = ? `,
          [params.id]
        );
      }
    } catch (error) {
      let res = {
        status: 0,
        err: error,
      };
      return res;
    }
  };
}
