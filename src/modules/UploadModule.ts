import { error } from "console";
import { getManager } from "typeorm";

export class FileUpload {
  //insert products
  insert_product = (prod_hdr: any) => {
    const entityManager = getManager();
    let cat_name =
      prod_hdr.sub_cat_id == "" || prod_hdr.sub_cat_id == null
        ? prod_hdr.cat_id.trim().replace(/'/g, "\\'")
        : prod_hdr.sub_cat_id.trim().replace(/'/g, "\\'");
    let variation_list =
      prod_hdr.variation_list == "" || prod_hdr.variation_list == null
        ? null
        : `'${prod_hdr.variation_list}'`;
    let sql = `INSERT INTO ps_m_product_hdr (
                                    prod_name, price, available_qty, 
                                    min_qty, cat_id, sub_cat_id,main_cat_id, is_favorite, disc_type_id, 
                                    disc_amount, is_enable, spl_notes, is_age_restricted, type, business_id, outlet_id,product_order_no,variation_list,is_enable_online -- ,enable_metric_mass,unit,unit_value
                                ) 
                                SELECT 
                                    '${prod_hdr.prod_name}', 
                                    '${prod_hdr.price}', 
                                    '${prod_hdr.available_qty}', 
                                    '${prod_hdr.min_qty}', 
                                    IF(a.parent_id = 0, a.id, a.parent_id), IF(a.parent_id = 0, a.parent_id, a.id),
                                    (SELECT mc.id FROM ps_m_main_category mc 
                                        WHERE mc.business_id = '${prod_hdr.business_id}' 
                                        AND mc.outlet_id = '${prod_hdr.outlet_id}' 
                                        AND mc.name = '${prod_hdr.main_cat_id}'
                                    ),
                                    '${prod_hdr.is_favorite}',
                                    (SELECT d.id FROM ps_m_disctype d 
                                        WHERE d.business_id = '${prod_hdr.business_id}' 
                                        AND d.outlet_id = '${prod_hdr.outlet_id}' 
                                        AND d.disc_name = '${prod_hdr.disc_type_id}'
                                    ),
                                    '${prod_hdr.disc_amount}', 
                                    '${prod_hdr.is_enable}', 
                                    '${prod_hdr.spl_notes}', 
                                    '${prod_hdr.is_age_restricted}', 
                                    '${prod_hdr.type}', 
                                    '${prod_hdr.business_id}',
                                    '${prod_hdr.outlet_id}',
                                     ${prod_hdr.product_order_no},
                                    ${variation_list},
                                    '${prod_hdr.is_enable_online}'-- ,
                                   -- '${prod_hdr.enable_metric_mass}',
                                   -- '${prod_hdr.unit}',
                                   -- '${prod_hdr.unit_value}' 
                                FROM ps_m_category a 
                                WHERE a.cat_name = '${cat_name}' AND a.outlet_id = '${prod_hdr.outlet_id}' LIMIT 1`;
    return entityManager.query(sql, []);
  };
  // update products
  update_product = (prod_hdr: any) => {
    const entityManager = getManager();
    let cat_name =
      prod_hdr.sub_cat_id == "" || prod_hdr.sub_cat_id == null
        ? prod_hdr.cat_id.trim().replace(/'/g, "\\'")
        : prod_hdr.sub_cat_id.trim().replace(/'/g, "\\'");
    let variation_list =
      prod_hdr.variation_list == "" || prod_hdr.variation_list == null
        ? null
        : `'${prod_hdr.variation_list}'`;
    let sql = `UPDATE ps_m_product_hdr AS dest
                                JOIN (
                                    SELECT 
                                        IF(a.parent_id = 0, a.id, a.parent_id) AS cat_id, 
                                        IF(a.parent_id = 0, a.parent_id, a.id) AS sub_cat_id,
                                        (
                                            SELECT IFNULL((SELECT mc.id FROM ps_m_main_category mc WHERE mc.business_id = '${prod_hdr.business_id}' AND mc.outlet_id = '${prod_hdr.outlet_id}' AND mc.name = '${prod_hdr.main_cat_id}'), 0)
                                        ) AS main_cat_id,
                                        (
                                            SELECT IFNULL((SELECT d.id FROM ps_m_disctype d WHERE business_id = '${prod_hdr.business_id}' AND outlet_id = '${prod_hdr.outlet_id}' AND d.disc_name = '${prod_hdr.disc_type_id}'), 0)
                                        ) AS disc_type_id 
                                    FROM ps_m_category a 
                                    WHERE a.cat_name = '${cat_name}' AND a.outlet_id = '${prod_hdr.outlet_id}'  
                                    LIMIT 1
                                ) AS src ON 1=1
                                SET 
                                    dest.prod_name = '${prod_hdr.prod_name}', 
                                    dest.price = '${prod_hdr.price}', 
                                    dest.is_enable = '${prod_hdr.is_enable}', 
                                    dest.spl_notes = '${prod_hdr.spl_notes}', 
                                    dest.type = '${prod_hdr.type}', 
                                    dest.cat_id = src.cat_id, 
                                    dest.sub_cat_id = src.sub_cat_id, 
                                    dest.main_cat_id = src.main_cat_id, 
                                    dest.disc_type_id = src.disc_type_id, 
                                    dest.disc_amount = '${prod_hdr.disc_amount}', 
                                    dest.is_age_restricted = '${prod_hdr.is_age_restricted}', 
                                    dest.product_order_no = '${prod_hdr.product_order_no}', 
                                    dest.variation_list = ${variation_list},
                                    dest.is_enable_online ='${prod_hdr.is_enable_online}',  
                                  --  dest.enable_metric_mass ='${prod_hdr.enable_metric_mass}'-- ,  
                                  --  dest.unit ='${prod_hdr.unit}',  
                                  --  dest.unit_value ='${prod_hdr.unit_value}'  
                                WHERE dest.id = '${prod_hdr.id}'`;
    return entityManager.query(sql, []);
  };
  // get product details to download csv
  download_product = async (params: any) => {
    const entityManager = getManager();
    const catSql =
      'SELECT m1.cat_name AS main_category, GROUP_CONCAT(m2.cat_name SEPARATOR ", ") AS sub_category_list FROM ps_m_category AS m1 LEFT JOIN ps_m_category AS m2 ON m2.parent_id = m1.id WHERE m1.parent_id = 0 and m1.business_id=? and m1.outlet_id=? GROUP BY m1.id';
    const prodSql =
      "SELECT a.*,d.disc_name,e.cat_name,a.type,sc.cat_name as sub_cat_name,main_cat.name as main_cat_name FROM ps_m_product_hdr a left join ps_m_disctype d on a.disc_type_id = d.id left join ps_m_main_category main_cat ON a.main_cat_id = main_cat.id left join ps_m_category e on a.cat_id = e.id left join ps_m_category sc ON a.sub_cat_id = sc.id AND a.sub_cat_id <> 0 where a.is_generic !='1' and a.business_id=? and a.outlet_id=? and a.is_active=?";
    const discountSql =
      "SELECT disc_name FROM ps_m_disctype where business_id=? and outlet_id=? and is_active = ?";
    const maincatSql =
      "SELECT name FROM ps_m_main_category where business_id=? and outlet_id=? and is_active = ?";
    try {
      let cat_res = await entityManager.query(catSql, [
        params.business_id,
        params.outlet_id,
        "1",
      ]);
      let prod_res = await entityManager.query(prodSql, [
        params.business_id,
        params.outlet_id,
        "1",
      ]);
      let disc_res = await entityManager.query(discountSql, [
        params.business_id,
        params.outlet_id,
        "1",
      ]);
      let mainCat_res = await entityManager.query(maincatSql, [
        params.business_id,
        params.outlet_id,
        "1",
      ]);
      let data = {
        categories: cat_res,
        product: prod_res,
        discount: disc_res,
        mainCategory: mainCat_res,
      };
      return data;
    } catch (error) {
      console.log(error);
      return 0;
    }
  };
  // get order list to download csv
  download_orders = async (params: any) => {
    const entityManager = getManager();
    const order_sql = `SELECT a.id,a.mgnt_disc_amt,a.service_charge_pct,a.service_charge_amt,a.order_no AS order_id, DATE_FORMAT(a.c_ts, '%d-%m-%Y') AS date, a.status, a.total, a.sub_total AS amount, a.ac_charge, a.tax, a.discount, c.name AS pay_type, b.first_name AS customer_name, b.mobile, b.email, concat(d.first_name,' ',d.last_name) AS biller_name,concat(cd.first_name,' ',cd.last_name) AS last_update_biller_name, a.miscellaneous, a.tip_amount, a.other_payment, a.ac_charge, a.order_from, a.order_status, a.order_notes, a.service_person, a.delivery_charge, a.p_type, a.kotstatus, a.is_takeaway, a.coupon_discount, a.coupon_code, a.redeem_value, a.redeem_points FROM ps_m_order_hdr a LEFT JOIN ps_m_customers b ON a.customer_id= b.id LEFT JOIN ps_m_paytype c ON c.id = a.p_type LEFT JOIN ps_m_users d ON d.id = a.biller_id LEFT JOIN ps_m_users cd ON cd.id = a.last_update_biller_id WHERE a.is_active=? AND a.business_id=? AND a.outlet_id=? and a.status <> 'kot' and ${
      params.date == undefined
        ? `a.c_ts between '${params.start_date}' and '${params.end_date}'`
        : `DATE_FORMAT(a.c_ts, '%Y-%m-%d')  = '${params.date}'`
    } order by a.c_ts desc`;
    try {
      let order_res = await entityManager.query(order_sql, [
        "1",
        params.business_id,
        params.outlet_id,
      ]);
      return order_res;
    } catch (error) {
      console.log(error);
      return 0;
    }
  };
}
