import { getManager } from "typeorm";
import { Common } from "./CommonModel";

export class WebsiteSetup {
  // insert
  insert = (params: any) => {
    const entityManager = getManager();
    let commonObj = new Common();
    let login_img = "";
    if (
      params.contact_us_banner_image != "" ||
      params.contact_us_banner_image != undefined
    ) {
      let img_param = {
        type: "website_order",
        img: params.contact_us_banner_image,
        outlet_id: params.outlet_id,
        business_id: params.business_id,
      };
      var image_file = commonObj.base64ToBufferImg(img_param);
    }
    if (
      params.login_banner_image != "" ||
      params.login_banner_image != undefined
    ) {
      let img_param = {
        type: "website_order",
        img: params.login_banner_image,
        outlet_id: params.outlet_id,
        business_id: params.business_id,
      };
      login_img = commonObj.base64ToBufferImg(img_param);
    }

    let args = {
      domain_name: params.domain_name,
      color_style: JSON.stringify(params.color_style, null, 2),
      business_location: params.business_location,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
      contact_us_banner_image:
        params.contact_us_banner_image == "" ||
        params.contact_us_banner_image == undefined
          ? ""
          : image_file + ".png",
      login_banner_image:
        params.login_banner_image == "" ||
        params.login_banner_image == undefined
          ? ""
          : login_img + ".png",
      privacy_policy: params.privacy_policy,
      terms_conditions: params.terms_conditions,
    };
    let sql = "insert into ps_m_website_setup set ? ";
    return entityManager.query(sql, [args]);
  };
  // update
  update = (params: any) => {
    const entityManager = getManager();
    let login_img;
    let commonObj = new Common();
    if (
      params.contact_us_banner_image != "" ||
      params.contact_us_banner_image != undefined
    ) {
      let img_param = {
        type: "website_order",
        img: params.contact_us_banner_image,
        outlet_id: params.outlet_id,
        business_id: params.business_id,
      };
      var image_file = commonObj.base64ToBufferImg(img_param);
    }
    if (
      params.login_banner_image != "" ||
      params.login_banner_image != undefined
    ) {
      let img_param = {
        type: "website_order",
        img: params.login_banner_image,
        outlet_id: params.outlet_id,
        business_id: params.business_id,
      };
      login_img = commonObj.base64ToBufferImg(img_param);
    }
    let args = {
      domain_name: params.domain_name,
      color_style: JSON.stringify(params.color_style, null, 2),
      business_location: params.business_location,
      contact_us_banner_image:
        params.contact_us_banner_image == "" ? "" : image_file + ".png",
      login_banner_image:
        params.login_banner_image == "" ? "" : login_img + ".png",
      privacy_policy: params.privacy_policy,
      terms_conditions: params.terms_conditions,
    };
    let sql = "update ps_m_website_setup set ? where id=?";
    return entityManager.query(sql, [args, params.id]);
  };
  // get
  get = (params: any) => {
    const entityManager = getManager();
    let sql =
      "select * from ps_m_website_setup where business_id=? and outlet_id=? ";
    return entityManager.query(sql, [params.business_id, params.outlet_id]);
  };
}
