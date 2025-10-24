import { getManager } from "typeorm";

export class WebsiteHomePage {
  // insert
  insert = (params: any) => {
    const entityManager = getManager();
    let sql = "insert into ps_m_website_homepage set ? ";
    return entityManager.query(sql, [params]);
  };
  //update
  update = (params: any, id: any) => {
    const entityManager = getManager();
    let sql = "update ps_m_website_homepage set ? where id=?";
    return entityManager.query(sql, [params, id]);
  };
  // get
  get = (params: any) => {
    const entityManager = getManager();
    let sql = `SELECT a.id,
  i1.image_name AS home_section_five_point_one_icon,
  i2.image_name AS home_section_five_point_two_icon,
  i3.image_name AS home_section_five_point_three_icon,
  i4.image_name AS home_section_five_point_four_icon,
  sec_five_point_one_icon as home_section_five_point_one_icon_id,
  sec_five_point_two_icon as home_section_five_point_two_icon_id,
  sec_five_point_three_icon as home_section_five_point_three_icon_id,
  sec_five_point_four_icon as home_section_five_point_four_icon_id,
  sec_one_banner_type as home_section_one_banner_type,
  sec_one_banner_imgs as home_section_one_banner_images,
  sec_one_banner_img_slider as home_section_one_banner_img_slider,
  sec_one_banner_imgs_two as home_section_one_banner_images_two,
  sec_one_banner_imgs_three as home_section_one_banner_images_three,
  sec_one_label_title as home_section_one_label_title,
  sec_one_description as home_section_one_description ,
  sec_one_heading as home_section_one_heading,
  sec_two_layout as home_section_two_layout,
  sec_two_label_title as home_section_two_label_title,
  sec_two_heading as home_section_two_heading,
  sec_two_description as home_section_two_description,
  sec_three_layout as home_section_three_layout,
  sec_three_label_title as home_section_three_label_title,
  sec_three_heading as home_section_three_heading,
  sec_three_background_img as home_section_three_background_image,
  sec_three_card_one_title_name as home_section_three_card_one_title_name,
  sec_three_card_one_title_link as home_section_three_card_one_title_link,
  sec_three_card_one_img as home_section_three_card_one_image,
  sec_three_card_two_title_name as home_section_three_card_two_title_name,
  sec_three_card_two_title_link as home_section_three_card_two_title_link,
  sec_three_card_two_img as home_section_three_card_two_image,
  sec_three_card_three_title_name as home_section_three_card_three_title_name,
  sec_three_card_three_title_link as home_section_three_card_three_title_link,
  sec_three_card_three_img as home_section_three_card_three_image,
  sec_four_layout as home_section_four_layout,
  sec_four_card_one_label as home_section_four_card_one_label,
  sec_four_card_one_heading as home_section_four_card_one_heading,
  sec_four_card_one_offer_name as home_section_four_card_one_offer_name,
  i1.image_name AS home_section_five_point_one_icon,
  i2.image_name AS home_section_five_point_two_icon,
  i3.image_name AS home_section_five_point_three_icon,
  i4.image_name AS home_section_five_point_four_icon,
  sec_four_card_one_img as home_section_four_card_one_image,
  sec_four_card_two_label as home_section_four_card_two_label,
  sec_four_card_two_heading as home_section_four_card_two_heading,
  sec_four_card_two_offer_name as home_section_four_card_two_offer_name,
  sec_four_card_two_img as home_section_four_card_two_image,
  sec_four_card_three_label as home_section_four_card_three_label,
  sec_four_card_three_heading as home_section_four_card_three_heading,
  sec_four_card_three_offer_name as home_section_four_card_three_offer_name,
  sec_four_card_three_img as home_section_four_card_three_image,
  sec_four_card_four_label as home_section_four_card_four_label,
  sec_four_card_four_heading as home_section_four_card_four_heading,
  sec_four_card_four_offer_name as home_section_four_card_four_offer_name,
  sec_four_card_four_img as home_section_four_card_four_image,
  sec_five_layout as home_section_five_layout,
  sec_five_point_one_caption as home_section_five_point_one_caption,
  sec_five_point_one_description as home_section_five_point_one_description,
  sec_five_point_two_caption as home_section_five_point_two_caption,
  sec_five_point_two_description as home_section_five_point_two_description,
  sec_five_point_three_caption as home_section_five_point_three_caption,
  sec_five_point_three_description as home_section_five_point_three_description,
  sec_five_point_four_caption as home_section_five_point_four_caption,
  sec_five_point_four_description as home_section_five_point_four_description,
  sec_six_layout as home_section_six_layout,
  sec_six_label as home_section_six_label,
  sec_six_heading as home_section_six_heading,
  sec_six_description as home_section_six_description,
  sec_two_layout_images_one as home_section_two_layout_images_one,
  sec_two_layout_images_two as home_section_two_layout_images_two,
  sec_two_layout_images_three as home_section_two_layout_images_three,
  sec_two_layout_images_four as home_section_two_layout_images_four,
  sec_six_background_images_one as home_section_six_background_images_one,
  sec_six_background_images_two as home_section_six_background_images_two
  FROM ps_m_website_homepage a
  LEFT JOIN ps_m_images_icons i1 ON a.sec_five_point_one_icon = i1.id
  LEFT JOIN ps_m_images_icons i2 ON a.sec_five_point_two_icon = i2.id
  LEFT JOIN ps_m_images_icons i3 ON a.sec_five_point_three_icon = i3.id
  LEFT JOIN ps_m_images_icons i4 ON a.sec_five_point_four_icon = i4.id
  WHERE a.business_id = ? AND a.outlet_id = ?`;
    return entityManager.query(sql, [params.business_id, params.outlet_id]);
  };
}
