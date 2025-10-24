import { getManager } from "typeorm";
import { Common } from "./CommonModel";

export class WebsiteOrder {
  //insert
  insert = (params: any) => {
    const entityManager = getManager();
    let commonObj = new Common();
    let img_param = {
      type: "website_order",
      img: params.order_now_section_one_banner_image,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    var image_file = commonObj.base64ToBufferImg(img_param);
    let args = {
      sec_one_banner_img: image_file + ".png",
      sec_one_title: params.order_now_section_one_title,
      sec_one_heading: params.order_now_section_one_heading,
      minimum_spend_bonus_config: params.minimum_spend_bonus_config,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let sql = "insert into ps_m_website_order set?";
    return entityManager.query(sql, [args]);
  };
  // update
  update = (params: any) => {
    const entityManager = getManager();
    let commonObj = new Common();
    let img_param = {
      type: "website_order",
      img: params.order_now_section_one_banner_image,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    var image_file = commonObj.base64ToBufferImg(img_param);
    let args = {
      sec_one_banner_img: image_file + ".png",
      sec_one_title: params.order_now_section_one_title,
      sec_one_heading: params.order_now_section_one_heading,
      minimum_spend_bonus_config: params.minimum_spend_bonus_config,
    };
    let sql = "update ps_m_website_order set? where id=?";
    return entityManager.query(sql, [args, params.id]);
  };
  // get
  get = async (params: any) => {
    const entityManager = getManager();
    let sql = `select id,sec_one_banner_img as order_now_section_one_banner_image,sec_one_title as order_now_section_one_title,sec_one_heading as order_now_section_one_heading,minimum_spend_bonus_config from ps_m_website_order where business_id=? and outlet_id=?`;
    let result = await entityManager.query(sql, [
      params.business_id,
      params.outlet_id,
    ]);
    if (result.length > 0) {
      let config =
        result[0].minimum_spend_bonus_config == null
          ? ""
          : JSON.parse(result[0].minimum_spend_bonus_config || "{}");
      const allProductIds = new Set<number>();
      if (Array.isArray(config.data)) {
        config.data.forEach((item: any) => {
          if (Array.isArray(item.minimum_spend_bonus_selected_product_items)) {
            item.minimum_spend_bonus_selected_product_items.forEach((id: any) =>
              allProductIds.add(id)
            );
          }
        });
      }
      if (allProductIds.size > 0) {
        const productIdList = Array.from(allProductIds).join(",");
        const productList = await entityManager.query(
          `SELECT p.*, c.cat_name FROM ps_m_product_hdr p LEFT JOIN ps_m_category c ON p.cat_id = c.id WHERE p.id IN (${productIdList})`
        );
        result[0]["product"] = productList;
        // Attach products back to each config.data item
        config.data = config.data.map((item: any) => {
          const productIds =
            item.minimum_spend_bonus_selected_product_items || [];
          const relatedProducts = productList.filter((prod: any) =>
            productIds.includes(prod.id)
          );
          return {
            ...item,
            products: relatedProducts,
          };
        });
      } else {
        result[0]["product"] = [];
      }
    }

    return result;
  };
}
