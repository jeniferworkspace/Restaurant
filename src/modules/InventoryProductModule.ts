import { getRepository } from "typeorm";
import { getManager } from "typeorm";

export class InventoryProduct {
  //get
  get = async (req: any) => {
    const entityManager = getManager();
    try {
      let business_id = req.query.business_id;
      let outlet_id = req.query.outlet_id;
      if (req.params.id == undefined) {
        let sql = `SELECT p.id,p.prod_name,p.uom_id,p.unit_id,uom.name,uom.description as uom_descriptin,unit.unit,unit.description as unit_descriptin,p.quantity,p.minimum_qty FROM ps_m_inventory_product p LEFT JOIN ps_m_unit unit ON unit.id=p.unit_id LEFT JOIN ps_m_uom uom ON uom.id=p.uom_id WHERE p.business_id=? AND p.outlet_id=? AND p.is_active=?`;
        // LEFT JOIN ps_m_customers c ON c.id=p.id and c.is_supplier = '1'
        var res = await entityManager.query(sql, [business_id, outlet_id, "1"]);
        return res;
      } else {
        let sql = `SELECT p.id,p.prod_name,p.uom_id,p.unit_id,uom.name,uom.description as uom_descriptin,unit.unit,unit.description as unit_descriptin,p.quantity,p.minimum_qty FROM ps_m_inventory_product p LEFT JOIN ps_m_unit unit ON unit.id=p.unit_id LEFT JOIN ps_m_uom uom ON uom.id=p.uom_id WHERE p.id = ?`;
        var res = await entityManager.query(sql, [req.params.id]);
        return res;
      }
    } catch (error) {
      let res = {
        status: 0,
        err: error,
      };
      return res;
    }
  };
  //insert
  insert = async (params: any) => {
    const entityManager = getManager();
    try {
      //check product name with'
      var product = {
        prod_name: params.prod_name,
        uom_id: params.uom_id,
        unit_id: params.unit_id,
        quantity: 0,
        minimum_qty: params.minimum_qty,
        available_qty: 0,
        business_id: params.business_id,
        outlet_id: params.outlet_id,
        // stock_maintainance: params.stock_maintainance,
      };
      let sql = `INSERT INTO ps_m_inventory_product SET ? `;
      return await entityManager.query(sql, [product]);
    } catch (error) {
      let res = {
        status: 0,
        err: error,
      };
      return res;
    }
  };
  //update
  update = async (params: any, id: any) => {
    const entityManager = getManager();
    try {
      var product = {
        prod_name: params.prod_name,
        uom_id: params.uom_id,
        unit_id: params.unit_id,
        minimum_qty: params.minimum_qty,
        // minimum_qty: 0,
        // stock_maintainance: params.stock_maintainance, 10
      };
      let sql = `UPDATE ps_m_inventory_product SET ? where id = ?`;
      return await entityManager.query(sql, [product, id]);
    } catch (error) {
      let res = {
        status: 0,
        err: error,
      };
      return res;
    }
  };
  //update quantity
  updateProductQty = async (params: any, stock_type: string, type: string) => {
    //while insert purchase quantity value will be caluclate by (quantity * uom_value)
    // while update  purchase quantity value will be caluculate by (quantity * uom_value)=>here get quantity handle by condition as increase or decrease value, if increase (exists qty or count - new entered qty or count) else decrease ()
    const entityManager = getManager();
    let products =
      type == "purchase"
        ? params.purchase_items
        : type == "sales"
        ? params.sales_items
        : "";
    let sql_string = "";
    let update_qty_sql = "";
    let opening_stock_sql = "";
    let product_ids: any = []; //id check in where condition
    try {
      if (stock_type == "in") {
        //construct query multiple fields updation
        products.forEach((item: any) => {
          product_ids.push(item.product_id);
          sql_string = `WHEN ${item.product_id} THEN available_qty + ${item.quantity} `; //available_qty + ${item.unit_qty*item.quantity}
          opening_stock_sql = `WHEN ${item.product_id} AND quantity <=0 THEN quantity + ${item.quantity} `;
        });
        update_qty_sql = `UPDATE ps_m_inventory_product SET available_qty =
                                (CASE id ${sql_string} 
                                 ELSE available_qty END)
                                 ,quantity =
                                  (CASE id ${opening_stock_sql} 
                                    ELSE quantity END) WHERE id IN (${product_ids.join(
                                      ","
                                    )})`;
      } else if (stock_type == "out") {
        products.forEach((item: any) => {
          product_ids.push(item.product_id);
          sql_string = `WHEN ${item.product_id} THEN available_qty - ${item.quantity} `; //available_qty + ${item.unit_qty*item.quantity}`;
        });
        update_qty_sql = `UPDATE ps_m_inventory_product SET available_qty =
                                (CASE id ${sql_string} 
                                 ELSE available_qty END) WHERE id IN (${product_ids.join(
                                   ","
                                 )})`;
      }
      return entityManager.query(update_qty_sql, []);
    } catch (error) {
      console.log(error);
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
      var is_active = {
        is_active: "0",
      };
      let sql = "UPDATE ps_m_inventory_product SET ? WHERE id = ? ";
      return await entityManager.query(sql, [is_active, params.id]);
    } catch (error) {
      let res = {
        status: 0,
        err: error,
      };
      return res;
    }
  };
}
