import { getManager } from "typeorm";
import { Common } from "./CommonModel";

export class WebsiteHeaderFooter {
  // insert
  insert = (params: any) => {
    const entityManager = getManager();
    let commonObj = new Common();
    let gallery_images: any = [];
    params.gallery_images.map((item: any) => {
      let img_param = {
        type: "header_footer",
        img: item,
        outlet_id: params.outlet_id,
        business_id: params.business_id,
      };
      let image_file = commonObj.base64ToBufferImg(img_param);
      gallery_images.push(image_file + ".png");
    });
    let img_param = {
      type: "header_footer",
      img: params.website_logo,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let website_logo = commonObj.base64ToBufferImg(img_param);
    img_param = {
      type: "header_footer",
      img: params.fav_icon,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let fav_icon = commonObj.base64ToBufferImg(img_param);
    img_param = {
      type: "header_footer",
      img: params.website_logo_fav_icon,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let website_logo_fav_icon = commonObj.base64ToBufferImg(img_param);
    let args = {
      website_logo: website_logo + ".png",
      website_logo_fav_icon: website_logo_fav_icon + ".png",
      fav_icon: fav_icon + ".png",
      res_name: params.res_name,
      res_contact_number: params.res_contact_number,
      res_alt_number: params.res_alt_number,
      res_address: params.res_address,
      res_email: params.res_email,
      online_support_email: params.online_support_email,
      enable_send_res_email: params.enable_send_res_email,
      enable_send_online_support_email: params.enable_send_online_support_email,
      facebook: params.facebook,
      tiktok: params.tiktok,
      instagram: params.instagram,
      twitter: params.twitter,
      youtube: params.youtube,
      gallery_images: gallery_images.join(","),
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let sql = "insert into ps_m_website_header_footer set?";
    return entityManager.query(sql, [args]);
  };
  // update
  update = (params: any) => {
    const entityManager = getManager();
    let commonObj = new Common();
    let gallery_images: any = [];
    params.gallery_images.map((item: any) => {
      let img_param = {
        type: "header_footer",
        img: item,
        outlet_id: params.outlet_id,
        business_id: params.business_id,
      };
      let image_file = commonObj.base64ToBufferImg(img_param);
      gallery_images.push(image_file + ".png");
    });
    let img_param = {
      type: "header_footer",
      img: params.website_logo,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let website_logo = commonObj.base64ToBufferImg(img_param);
    img_param = {
      type: "header_footer",
      img: params.fav_icon,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let fav_icon = commonObj.base64ToBufferImg(img_param);
    img_param = {
      type: "header_footer",
      img: params.website_logo_fav_icon,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let website_logo_fav_icon = commonObj.base64ToBufferImg(img_param);
    let args = {
      website_logo: website_logo + ".png",
      fav_icon: fav_icon + ".png",
      website_logo_fav_icon: website_logo_fav_icon + ".png",
      res_name: params.res_name,
      res_contact_number: params.res_contact_number,
      res_alt_number: params.res_alt_number,
      res_address: params.res_address,
      res_email: params.res_email,
      online_support_email: params.online_support_email,
      enable_send_res_email: params.enable_send_res_email,
      enable_send_online_support_email: params.enable_send_online_support_email,
      facebook: params.facebook,
      tiktok: params.tiktok,
      instagram: params.instagram,
      twitter: params.twitter,
      youtube: params.youtube,
      gallery_images: gallery_images.join(","),
    };
    let sql = "update ps_m_website_header_footer set ? where id=?";
    return entityManager.query(sql, [args, params.id]);
  };
  // get
  get = (params: any) => {
    const entityManager = getManager();
    let sql = `select a.*,b.sec_six_label as home_section_six_label,sec_six_heading as home_section_six_heading,sec_six_description as home_section_six_description,sec_six_background_images_one as sec_six_background_images_one,sec_six_background_images_two as home_section_six_background_images_two from ps_m_website_header_footer a left join ps_m_website_homepage b on a.outlet_id=b.outlet_id where a.business_id=? and a.outlet_id=? and a.is_active='1'`;
    return entityManager.query(sql, [params.business_id, params.outlet_id]);
  };
  // get website setup data
  validate_website_setup = async (params: any) => {
    const entityManager = getManager();
    return entityManager.query(
      "select a.id as header_id,b.id as homepage_id,c.id as aboutus_id,d.id as order_id,e.id as contact_id from ps_m_website_header_footer a left join ps_m_website_homepage b on a.outlet_id=b.outlet_id left join ps_m_website_about_us c on b.outlet_id=c.outlet_id left join ps_m_website_order d on a.outlet_id=b.outlet_id left join ps_m_website_setup e on a.outlet_id=b.outlet_id where a.business_id=? and a.outlet_id=?",
      [params.business_id, params.outlet_id]
    );
  };
}
