import { getManager } from "typeorm";

export class UploadImage {
  //insert
  insert = (params: any) => {
    const entityManager = getManager();
    let sql = "insert into ps_m_images_icons set?";
    return entityManager.query(sql, [params]);
  };
  // update
  update = (params: any, id: any) => {
    const entityManager = getManager();
    let sql = "update ps_m_images_icons set? where id=?";
    return entityManager.query(sql, [params, id]);
  };
  // get
  get = (params: any) => {
    const entityManager = getManager();
    let sql = `select * from ps_m_images_icons where business_id=0 and outlet_id=0`;
    return entityManager.query(sql, []);
  };
  // get
  website_setup = (params: any) => {
    const entityManager = getManager();
    let sql = `select contact_us_banner_image as images,login_banner_image from  ps_m_website_setup where business_id=? and outlet_id=?`;
    return entityManager.query(sql, [params.business_id, params.outlet_id]);
  };
  // get
  website_order = (params: any) => {
    const entityManager = getManager();
    let sql = `select sec_one_banner_img as images from  ps_m_website_order where business_id=? and outlet_id=?`;
    return entityManager.query(sql, [params.business_id, params.outlet_id]);
  };
  // get
  header_footer = (params: any) => {
    const entityManager = getManager();
    let sql = `select CONCAT(website_logo,',',fav_icon,',',gallery_images,',',website_logo_fav_icon) as images from  ps_m_website_header_footer where business_id=? and outlet_id=?`;
    return entityManager.query(sql, [params.business_id, params.outlet_id]);
  };
  // get
  about_us = (params: any) => {
    const entityManager = getManager();
    let sql = `select CONCAT(sec_one_banner_img,',',sec_two_layout_img,',',sec_three_layout_img) as images from  ps_m_website_about_us where business_id=? and outlet_id=?`;
    return entityManager.query(sql, [params.business_id, params.outlet_id]);
  };
  // get
  home_page = (params: any) => {
    const entityManager = getManager();
    let sql = `select CONCAT(sec_one_banner_imgs,',',sec_three_background_img,',',sec_three_card_one_img,',',sec_three_card_two_img,sec_three_card_three_img,',',sec_four_card_one_img,',',sec_four_card_two_img,',',sec_four_card_three_img,sec_four_card_four_img,',',sec_two_layout_images_one,',',sec_two_layout_images_two,',',sec_two_layout_images_three,sec_two_layout_images_four,',',sec_six_background_images_one,',',sec_six_background_images_two) as images from  ps_m_website_homepage where business_id=? and outlet_id=?`;
    return entityManager.query(sql, [params.business_id, params.outlet_id]);
  };
}
