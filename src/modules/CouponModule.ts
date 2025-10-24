import { getManager } from "typeorm";
export class Coupon {
  //insert
  insert = (params: any) => {
    const entityManager = getManager();
    let order_hdr = {
      coupon_name: params.coupon_name,
      coupon_code: params.coupon_code,
      valid_from: params.valid_from,
      valid_till: params.valid_till,
      disc_type_id: params.disc_type_id,
      disc_value: params.disc_value,
      apply_tax_after_disc: params.apply_tax_after_disc,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let sql = "insert into ps_m_coupons set?";
    return entityManager.query(sql, [order_hdr]);
  };

  //map coupon customer
  mapCouponCustomer = async (params: any, insertId: any, type: any) => {
    const entityManager = getManager();
    var ids = JSON.stringify(params.customers);
    ids = ids.replace("[", "(");
    ids = ids.replace("]", ")");
    var sql = "";
    if (type == "customer") {
      sql =
        "insert into ps_m_coupon_cust_mapping (coupon_id,customer_id) select " +
        insertId +
        " ,a.id from ps_m_customers a  where a.is_active='1' and a.id in (" +
        ids +
        ") and a.business_id=? and a.outlet_id=? ";
    } else {
      sql =
        "insert into ps_m_coupon_cust_mapping (coupon_id,customer_id) select " +
        insertId +
        " ,a.id from ps_m_customers a  where a.is_active='1' and a.business_id=? and a.outlet_id=?";
    }
    return await entityManager.query(sql, [
      params.business_id,
      params.outlet_id,
    ]);
  };

  //map coupon product
  mapCouponProduct = async (params: any, insertId: any, type: any) => {
    try {
      const entityManager = getManager();
      var ids = JSON.stringify(params.products);
      ids = ids.replace("[", "(");
      ids = ids.replace("]", ")");
      var sql = "";
      if (type == "product") {
        if (params.category.length > 0) {
          var cat_ids = JSON.stringify(params.category);
          cat_ids = cat_ids.replace("[", "(");
          cat_ids = cat_ids.replace("]", ")");
          sql =
            "insert into ps_m_coupon_prod_mapping (coupon_id,product_id) select " +
            insertId +
            " ,a.id from ps_m_product_hdr a  where a.is_active='1' and a.cat_id in " +
            cat_ids +
            " and a.business_id=? and a.outlet_id=? ";
        } else {
          sql =
            "insert into ps_m_coupon_prod_mapping (coupon_id,product_id) select " +
            insertId +
            " ,a.id from ps_m_product_hdr a  where a.is_active='1' and a.id in " +
            ids +
            " and a.business_id=? and a.outlet_id=? ";
        }
      } else {
        sql =
          "insert into ps_m_coupon_prod_mapping (coupon_id,product_id) select " +
          insertId +
          " ,a.id from ps_m_product_hdr a  where a.is_active='1' and a.business_id=? and a.outlet_id=?";
      }
      return await entityManager.query(sql, [
        params.business_id,
        params.outlet_id,
      ]);
    } catch (error) {
      console.log(error);
      return 0;
    }
  };
  //get
  get = async (req: any) => {
    const entityManager = getManager();
    if (req.params.id == undefined) {
      var sql =
        "select a.* from ps_m_coupons a where a.is_active=? and a.business_id=? and a.outlet_id=?";
      return await entityManager.query(sql, [
        "1",
        req.query.business_id,
        req.query.outlet_id,
      ]);
    } else {
      var sql =
        "select a.*,c.first_name,c.last_name,c.email,c.mobile,c.profile_img from ps_m_coupons a join ps_m_coupon_cust_mapping b on a.id = b.coupon_id join ps_m_customers c on c.id = b.customer_id  where a.is_active=? and a.business_id=? and a.outlet_id=?";
      return await entityManager.query(sql, [
        "1",
        req.body.business_id,
        req.body.outlet_id,
      ]);
    }
  };
  //delete
  delete = async (params: any) => {
    const entityManager = getManager();
    if (params.id == undefined) {
      var sql = "select * from ps_m_coupons where is_active=?";
      return await entityManager.query(sql, ["1"]);
    } else {
      var sql = "select * from ps_m_coupons where is_active=? and id=?";
      return await entityManager.query(sql, ["1", params.id]);
    }
  };
}
