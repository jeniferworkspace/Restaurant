import { getManager } from "typeorm";

import { Common } from "../modules/CommonModel";
import { Console } from "console";
export class Product {
  // insert
  insert = async (params: any) => {
    const entityManager = getManager();
    var product_image = "";
    if (params.product_img != "" || params.product_img != null) {
      let commonObj = new Common();
      var image_file = commonObj.base64ToBufferImg({
        type: "",
        img: params.product_img,
        outlet_id: params.outlet_id,
        business_id: params.business_id,
      });
      product_image = image_file;
    }
    var prod_hdr = {
      prod_name: params.prod_name,
      cat_id: params.cat_id,
      sub_cat_id: params.sub_cat_id,
      description: params.description,
      spl_notes: params.spl_notes,
      type: params.type,
      disc_type_id: params.disc_type_id,
      from_scale: params.from_scale,
      is_favorite: params.is_favorite,
      is_age_restricted: params.is_age_restricted,
      disc_amount: params.disc_amount,
      is_taxable: params.is_taxable,
      addon: params.addon,
      variation_list: params.variation_list,
      price: params.price,
      product_color_code: params.product_color_code,
      min_qty: params.min_qty,
      product_img:
        product_image == ""
          ? product_image
          : product_image == ".png"
          ? null
          : product_image + ".webp",
      available_qty: params.available_qty,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
      is_enable: params.is_enable,
      is_enable_online: params.is_enable_online,
      product_order_no: params.product_order_no,
      main_cat_id: params.main_cat_id,
      cooking_time: params.cooking_time,
      is_addon_group_enabled: params.is_addon_group_enabled,
      addonGroup: params.addonGroup,
      unit: params.unit,
      unit_value: params.unit_value,
      enable_metric_mass: params.enable_metric_mass,
    };
    let sql = "insert into ps_m_product_hdr set?";
    return entityManager.query(sql, [prod_hdr]);
  };
  //update product
  productUpdate = async (params: any) => {
    const entityManager = getManager();
    var product_image = "";
    if (~params.product_img.indexOf("base64")) {
      let commonObj = new Common();
      var image_file = commonObj.base64ToBufferImg({
        type: "",
        img: params.product_img,
        outlet_id: params.outlet_id,
        business_id: params.business_id,
      });
      product_image = image_file;
      product_image =
        product_image == "" ? product_image : product_image + ".webp";
    } else {
      product_image = params.product_img;
    }
    let prod_hdr = {
      prod_name: params.prod_name,
      cat_id: params.cat_id,
      sub_cat_id: params.sub_cat_id,
      product_color_code: params.product_color_code,
      description: params.description,
      spl_notes: params.spl_notes,
      type: params.type,
      disc_type_id: params.disc_type_id,
      from_scale: params.from_scale,
      is_favorite: params.is_favorite,
      is_age_restricted: params.is_age_restricted,
      disc_amount: params.disc_amount,
      is_taxable: params.is_taxable,
      is_enable: params.is_enable,
      price: params.price,
      addon: params.addon,
      variation_list: params.variation_list,
      min_qty: params.min_qty,
      available_qty: params.available_qty,
      product_img: product_image == ".png" ? null : product_image,
      is_enable_online: params.is_enable_online,
      product_order_no: params.product_order_no,
      main_cat_id: params.main_cat_id,
      cooking_time: params.cooking_time,
      is_addon_group_enabled: params.is_addon_group_enabled,
      addonGroup: params.addonGroup,
      unit: params.unit,
      unit_value: params.unit_value,
      enable_metric_mass: params.enable_metric_mass,
    };
    let sql = "update ps_m_product_hdr set? where id=?";
    return await entityManager.query(sql, [prod_hdr, params.id]);
  };
  // update product price
  updateProdPrice = async (params: any) => {
    const entityManager = getManager();
    await entityManager.query(
      "update ps_m_product_hdr set price=? where id=? and price >= 0",
      [params.price < 0 ? 0 : params.price, params.id]
    );
    let selectsql = "select * from ps_m_product_hdr where id=?";
    return entityManager.query(selectsql, [params.id]);
  };
  // update product order number
  updateProdOrderNo = async (params: any) => {
    const entityManager = getManager();
    return await entityManager.query(
      "update ps_m_product_hdr set product_order_no=? where id=? ",
      [params.price < 0 ? 0 : params.product_order_no, params.id]
    );
  };

  //get product list
  get = async (req: any) => {
    const entityManager = getManager();
    console.log(req, "kkkkkkkkkkllllllllllllllllll");

    let business_id = req.business_id;
    let outlet_id = req.outlet_id;
    //if id undefined get all product list else get product detail by id
    if (req.id == undefined) {
      let cat_id = req.cat_id == undefined || req.cat_id == "" ? 0 : req.cat_id;
      let offset =
        req.offset == undefined || req.offset == "" || req.offset == 0
          ? 0
          : Number(req.offset);
      let limit =
        req.limit == undefined || req.limit == "" ? 10 : Number(req.limit);
      let search = req.search;
      let prod_count: any;
      prod_count = await entityManager.query(
        "SELECT count(*) as products FROM ps_m_product_hdr a where a.is_generic !='1' and a.is_active=? and a.business_id=? and a.outlet_id=?",
        ["1", business_id, outlet_id]
      );
      if (cat_id == 0) {
        if (search == undefined || search == "") {
          var sql =
            "SELECT a.*,IF(a.disc_amount = 0, 0, GREATEST(0, (a.price - (CASE WHEN d.disc_name = 'Percentage' AND a.disc_amount != 0 THEN (a.price * a.disc_amount / 100) WHEN d.disc_name = 'Fixed Amount' AND a.disc_amount != 0 THEN a.disc_amount ELSE 0 END)))) as discount_price,d.disc_name,e.cat_name FROM ps_m_product_hdr a left join ps_m_disctype d on a.disc_type_id = d.id left join ps_m_category e on a.cat_id = e.id  where a.is_generic !='1'  and a.is_active=? and a.business_id=? and a.outlet_id=? order by a.id desc LIMIT ?  OFFSET " +
            offset +
            "";
          var res = await entityManager.query(sql, [
            "1",
            business_id,
            outlet_id,
            limit,
          ]);
          res["product_length"] = prod_count[0].products;
          return res;
        } else {
          prod_count = await entityManager.query(
            "SELECT count(*) as products FROM ps_m_product_hdr a left join ps_m_category e on a.cat_id = e.id where a.is_generic !='1' and a.is_active=? and a.business_id=? and a.outlet_id=? AND (a.type LIKE '%" +
              search +
              "%' OR a.prod_name LIKE '%" +
              search +
              "%') order by a.id desc ",
            ["1", business_id, outlet_id]
          );
          var sql =
            "SELECT a.*,IF(a.disc_amount = 0, 0, GREATEST(0, (a.price - (CASE WHEN d.disc_name = 'Percentage' AND a.disc_amount != 0 THEN (a.price * a.disc_amount / 100) WHEN d.disc_name = 'Fixed Amount' AND a.disc_amount != 0 THEN a.disc_amount ELSE 0 END)))) as discount_price,d.disc_name,e.cat_name FROM ps_m_product_hdr a left join ps_m_disctype d on a.disc_type_id = d.id left join ps_m_category e on a.cat_id = e.id  where a.is_generic !='1'  and a.is_active=? and a.business_id=? and a.outlet_id=? and a.is_active='1' AND (a.type LIKE '%" +
            search +
            "%' OR a.prod_name LIKE '%" +
            search +
            "%') order by a.id desc LIMIT ?  OFFSET " +
            offset +
            " ";
          var res = await entityManager.query(sql, [
            "1",
            business_id,
            outlet_id,
            limit,
          ]);
          res["product_length"] = prod_count[0].products;
          return res;
        }
      } else {
        prod_count = await entityManager.query(
          "SELECT count(*) as products FROM ps_m_product_hdr a left join ps_m_category e on a.cat_id = e.id where a.is_generic !='1' and a.is_active=? and a.business_id=? and a.outlet_id=? and a.cat_id in (" +
            cat_id +
            ") or a.sub_cat_id in (" +
            cat_id +
            ")",
          ["1", business_id, outlet_id]
        );
        if (search == undefined || search == "") {
          var sql =
            "SELECT a.*,IF(a.disc_amount = 0, 0, GREATEST(0, (a.price - (CASE WHEN d.disc_name = 'Percentage' AND a.disc_amount != 0 THEN (a.price * a.disc_amount / 100) WHEN d.disc_name = 'Fixed Amount' AND a.disc_amount != 0 THEN a.disc_amount ELSE 0 END)))) as discount_price,d.disc_name,e.cat_name FROM ps_m_product_hdr a left join ps_m_disctype d on a.disc_type_id = d.id left join ps_m_category e on a.cat_id = e.id  where a.is_generic !='1' and a.is_active=? and a.business_id=? and a.outlet_id=? AND a.cat_id in (" +
            cat_id +
            ") or a.sub_cat_id in (" +
            cat_id +
            ") order by a.id desc LIMIT ?  OFFSET " +
            offset +
            "";
          var res = await entityManager.query(sql, [
            "1",
            business_id,
            outlet_id,
            limit,
          ]);
          res["product_length"] = prod_count[0].products;
          return res;
        } else {
          prod_count = await entityManager.query(
            "SELECT count(*) as products FROM ps_m_product_hdr a left join ps_m_category e on a.cat_id = e.id where a.is_generic !='1' and a.is_active=? and a.business_id=? and a.outlet_id=? and (a.type LIKE '%" +
              search +
              "%' OR a.prod_name LIKE '%" +
              search +
              "%') AND a.cat_id in (" +
              cat_id +
              ") or a.sub_cat_id in (" +
              cat_id +
              ")",
            ["1", business_id, outlet_id]
          );
          var sql =
            "SELECT a.*,IF(a.disc_amount = 0, 0, GREATEST(0, (a.price - (CASE WHEN d.disc_name = 'Percentage' AND a.disc_amount != 0 THEN (a.price * a.disc_amount / 100) WHEN d.disc_name = 'Fixed Amount' AND a.disc_amount != 0 THEN a.disc_amount ELSE 0 END)))) as discount_price,d.disc_name,e.cat_name FROM ps_m_product_hdr a left join ps_m_disctype d on a.disc_type_id = d.id left join ps_m_category e on a.cat_id = e.id  where a.is_generic !='1' and a.is_active=? and a.business_id=? and a.outlet_id=? AND (a.type LIKE '%" +
            search +
            "%' OR a.prod_name LIKE '%" +
            search +
            "%') AND a.cat_id in (" +
            cat_id +
            ") or a.sub_cat_id in (" +
            cat_id +
            ") order by a.id desc LIMIT ?  OFFSET " +
            offset +
            "";
          var res = await entityManager.query(sql, [
            "1",
            business_id,
            outlet_id,
            limit,
          ]);
          res["product_length"] = prod_count[0].products;
          return res;
        }
      }
    } else {
      var sql =
        "SELECT a.*,IF(a.disc_amount = 0, 0, GREATEST(0, (a.price - (CASE WHEN d.disc_name = 'Percentage' AND a.disc_amount != 0 THEN (a.price * a.disc_amount / 100) WHEN d.disc_name = 'Fixed Amount' AND a.disc_amount != 0 THEN a.disc_amount ELSE 0 END)))) as discount_price,mc.name as main_cat_name,d.disc_name,e.cat_name,c.cat_name as sub_cat_name FROM ps_m_product_hdr a left join ps_m_disctype d on a.disc_type_id = d.id left join ps_m_category e on a.cat_id = e.id left join ps_m_category c on a.sub_cat_id =c.id left join ps_m_main_category mc on a.main_cat_id = mc.id where a.id=?";
      var prodhdr_data = await entityManager.query(sql, [req.id]);
      return prodhdr_data;
    }
  };
  // product list for AI validate
  list_all = async (req: any) => {
    const entityManager = getManager();
    let business_id = req.business_id;
    let outlet_id = req.outlet_id;
    //if id undefined get all product list else get product detail by id
    var sql =
      "SELECT a.*,IF(a.disc_amount = 0, 0, GREATEST(0, (a.price - (CASE WHEN d.disc_name = 'Percentage' AND a.disc_amount != 0 THEN (a.price * a.disc_amount / 100) WHEN d.disc_name = 'Fixed Amount' AND a.disc_amount != 0 THEN a.disc_amount ELSE 0 END)))) as discount_price,mc.name as main_cat_name,d.disc_name,e.cat_name,c.cat_name as sub_cat_name FROM ps_m_product_hdr a left join ps_m_disctype d on a.disc_type_id = d.id left join ps_m_category e on a.cat_id = e.id left join ps_m_category c on a.sub_cat_id =c.id left join ps_m_main_category mc on a.main_cat_id = mc.id where a.business_id=? and a.outlet_id=?";
    var prodhdr_data = await entityManager.query(sql, [business_id, outlet_id]);
    return prodhdr_data;
  };
  //update
  update = async (params: any, type: any) => {
    const entityManager = getManager();
    if (type.type == "quantity") {
      var updateqty = {
        available_qty: type.quantity,
      };
      let updateSql =
        "UPDATE ps_m_product_hdr SET available_qty = available_qty + " +
        type.quantity +
        " where id IN " +
        params +
        " and available_qty > 0";
      return await entityManager.query(updateSql, []);
    }
    if (type.type == "item") {
      if (params == "()") {
        return 0;
      } else {
        var onOff = {
          is_enable: type.on_off,
        };
        var sql = "update ps_m_product_hdr set? where id IN " + params + "";
        return await entityManager.query(sql, [onOff]);
      }
    }
    if (type.type == "discount") {
      if (params == "()") {
        return 0;
      } else {
        let updateqty = {
          disc_type_id: 1,
          disc_amount: type.discount,
        };
        var sql = "update ps_m_product_hdr set ? where id IN " + params + "";

        return await entityManager.query(sql, [updateqty]);
      }
    } else if (type.type == "subcategory") {
      var inesrt_or_update =
        "SELECT a.id,a.cat_name,a.cat_image,a.is_pos_on,a.tag,a.outlet_id,a.business_id,a.parent_id,a.repository_id,a.color_code FROM ps_m_category a WHERE a.parent_id =? and a.id in " +
        params +
        " ";
      const result: any = await entityManager
        .query(inesrt_or_update, [type.parent_id])
        .then(async (resultData) => {
          var res = resultData;
          const values = res.map((item: any) => [
            item.cat_name,
            item.cat_image,
            item.is_pos_on,
            item.tag,
            item.repository_id,
            item.parent_id,
            item.color_code,
            type.outlet_id,
            type.business_id,
          ]);

          // Construct the SQL query
          let sql = `
        INSERT INTO ps_m_category 
        (cat_name, cat_image, is_pos_on, tag, repository_id, parent_id, color_code, outlet_id, business_id)
        VALUES ?
        ON DUPLICATE KEY UPDATE 
        cat_name = VALUES(cat_name),
        cat_image = VALUES(cat_image),
        is_pos_on = VALUES(is_pos_on),
        tag = VALUES(tag),
        repository_id = VALUES(repository_id),
        parent_id = VALUES(parent_id),
        color_code = VALUES(color_code),
        outlet_id = VALUES(outlet_id),
        business_id = VALUES(business_id)
    `;
          const result = await entityManager.query(sql, [values]);
          return result;
        })
        .catch((error) => {
          console.log(error);
        });
    } else {
      var updateTax = {
        is_taxable: type.on_off,
      };
      var sql = "update ps_m_product_hdr set? where id IN " + params + "";
      return await entityManager.query(sql, [updateTax]);
    }
  };
  //update available_qty
  updateQuantity = async (params: any) => {
    const entityManager = getManager();
    var sql =
      "UPDATE ps_m_product_hdr SET available_qty = available_qty - " +
      params.quantity +
      " WHERE id = ? and available_qty > 0";
    return await entityManager.query(sql, [params.p_h_id]);
  };
  //delete product
  deleteProd = async (params: any) => {
    const entityManager = getManager();

    var sql = "delete from ps_m_product_hdr WHERE id = ?";
    var res = await entityManager.query(sql, [params.id]);
    return res;
  };
  //insert
  product_review = async (params: any) => {
    const entityManager = getManager();
    var prod_hdr = {
      product_id: params.product_id,
      customer_id: params.customer_id,
      comment: params.comment,
      rating_point: params.rating_point,
    };
    let sql = "insert into ps_m_product_review set?";
    return entityManager.query(sql, [prod_hdr]);
  };
  kot_category_item_view = async (params: any, outlet_id: any) => {
    let categories: any = params.main_categories;
    const entityManager = getManager();
    let caseStatements = categories
      .map((item: any) =>
        item.id == null ? "" : `WHEN ${item.id} THEN ${item.priority_view}`
      )
      .join(" ");

    let ids = categories
      .map((item: any) => (item.id == null ? 0 : item.id))
      .join(", ");
    let sql = `UPDATE ps_m_main_category SET 
              priority_view = CASE id ${caseStatements} END 
            WHERE id IN (${ids})`;
    entityManager.query(
      `UPDATE ps_m_main_category SET priority_view = (SELECT max_priority FROM (SELECT MAX(priority_view) AS max_priority FROM ps_m_main_category WHERE outlet_id = ?) AS temp_table) WHERE id NOT IN (${ids})`,
      [outlet_id]
    );
    return entityManager.query(sql, []);
  };
  //update product review
  product_review_update = async (params: any) => {
    const entityManager = getManager();
    var data = {
      prod_id: params.prod_id,
      customer_id: params.customer_id,
      comment: params.Comment,
      rating_point: params.rating_point,
    };
    let sql = "update  ps_m_product_review set ? where id=?";

    return entityManager.query(sql, [data, params.id]);
  };
  // insert generic product
  insert_generic_hdr = async (params: any) => {
    const entityManager = getManager();
    var prod_hdr = {
      prod_name: params.prod_name,
      is_enable: "0",
      description: params.description,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
      is_generic: "1",
      item_type: "generic",
    };
    let addGenericsql = "insert into ps_m_product_hdr set?";
    return await entityManager.query(addGenericsql, [prod_hdr]);
  };
}
