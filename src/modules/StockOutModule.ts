import { type } from "os";
import { getRepository } from "typeorm";
import { getManager } from "typeorm";

export class StockOut {
  //get inventroy report
  get = async (req: any) => {
    const entityManager = getManager();
    let business_id = req.query.business_id;
    let outlet_id = req.query.outlet_id;
    //if id undefined get all product list else get product detail by id
    if (req.params.id == undefined) {
      var sql =
        "select s.id,s.customer_name,s.product_id,s.quantity,s.return_qty_extra,s.return_qty_waste,s.type,p.prod_name,u.unit from ps_m_stock_sale s " +
        "left join ps_m_inventory_prod p on s.product_id = p.id " +
        "left join ps_m_unit u on u.id=p.unit " +
        "where s.is_active=? and s.business_id=? and s.outlet_id=? ";
      var res = await entityManager.query(sql, ["1", business_id, outlet_id]);
      return res;
    } else {
      var sql =
        "select s.id,s.customer_name,s.product_id,s.quantity,s.return_qty_extra,s.return_qty_waste,s.type,p.prod_name,u.unit from ps_m_stock_sale s " +
        "left join ps_m_inventory_prod p on s.product_id = p.id " +
        "left join ps_m_unit u on u.id=p.unit " +
        "where s.id=? ";
      var res = await entityManager.query(sql, [req.params.id]);
      return res;
    }
  };
  update = async (req: any) => {
    const entityManager = getManager();
    let params = req.body;
    //if id undefined get all product list else get product detail by id
    var prod_item = [];
    prod_item = params.prod_item;
    let sale = {
      customer_name: params.customer_name,
      product_id: params.product_id,
      quantity: params.quantity,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
      type: params.type,
      return_qty_waste: params.return_qty_waste,
      // return_for: params.return_qty,
      return_qty_extra: params.return_qty_extra,
    };
    entityManager.query(
      "update ps_m_inventory_prod set quantity = quantity + " +
        params.return_qty_extra +
        " where id = ?  ",
      [params.product_id]
    );
    entityManager.query("update ps_m_stock_sale set ? where id=?", [
      sale,
      params.id,
    ]);
  };
  //insert stock sale details
  insert_sale = async (params: any) => {
    const entityManager = getManager();
    let sale = {
      customer_name: params.customer_name,
      product_id: params.product_id,
      quantity: params.quantity,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
      type: params.type,
    };

    let sql = "insert into ps_m_stock_sale set ?";
    if (params.type == 0) {
      entityManager.query(
        "update ps_m_inventory_prod set quantity = quantity - " +
          params.quantity +
          " where id = ? and quantity > 0 ",
        [params.product_id]
      );
    }

    return entityManager.query(sql, [sale]);
  };
  delete = async (params: any) => {
    const entityManager = getManager();
    var is_active = {
      is_active: "0",
    };
    let sql = "UPDATE ps_m_stock_sale set ? WHERE id = ? ";
    return await entityManager.query(sql, [is_active, params.id]);
  };
}
