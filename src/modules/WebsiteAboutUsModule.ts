import { getManager } from "typeorm";
import { Common } from "./CommonModel";

export class WebsiteAboutUs {
  // insert
  insert = (params: any) => {
    const entityManager = getManager();
    let commonObj = new Common();
    let about_section_two_layout_images: any = [];
    params.about_section_two_layout_images.map((item: any) => {
      let img_param = {
        type: "about_us",
        img: item,
        outlet_id: params.outlet_id,
        business_id: params.business_id,
      };
      let image_file = commonObj.base64ToBufferImg(img_param);
      about_section_two_layout_images.push(image_file + ".png");
    });
    let about_section_three_layout_images: any = [];
    params.about_section_three_layout_images.map((item: any) => {
      let img_param = {
        type: "about_us",
        img: item,
        outlet_id: params.outlet_id,
        business_id: params.business_id,
      };
      let image_file = commonObj.base64ToBufferImg(img_param);
      about_section_three_layout_images.push(image_file + ".png");
    });
    let img_param = {
      type: "about_us",
      img: params.about_section_one_banner_image,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let about_section_one_banner_image = commonObj.base64ToBufferImg(img_param);
    let args = {
      sec_one_banner_img: about_section_one_banner_image + ".png",
      sec_one_heading: params.about_section_one_heading,
      sec_two_layout: params.about_section_two_layout,
      sec_two_layout_img: about_section_two_layout_images.join(","),
      sec_two_title: params.about_section_two_title,
      sec_two_heading: params.about_section_two_heading,
      sec_two_description: params.about_section_two_description,
      sec_three_layout: params.about_section_three_layout,
      sec_three_layout_img: about_section_three_layout_images.join(","),
      sec_three_title: params.about_section_three_title,
      sec_three_heading: params.about_section_three_heading,
      sec_three_description: params.about_section_three_description,
      sec_three_point_one_icon: params.about_section_three_point_one_icon,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
      sec_three_point_one_caption: params.about_section_three_point_one_caption,
      sec_three_point_one_description:
        params.about_section_three_point_one_description,
      sec_three_point_two_icon: params.about_section_three_point_two_icon,
      sec_three_point_two_caption: params.about_section_three_point_two_caption,
      sec_three_point_two_description:
        params.about_section_three_point_two_description,
      sec_three_point_three_icon: params.about_section_three_point_three_icon,
      sec_three_point_three_caption:
        params.about_section_three_point_three_caption,
      sec_three_point_three_description:
        params.about_section_three_point_three_description,
    };
    let sql = "insert into ps_m_website_about_us set?";
    return entityManager.query(sql, [args]);
  };
  // update
  update = (params: any) => {
    const entityManager = getManager();
    let commonObj = new Common();
    let about_section_two_layout_images: any = [];
    params.about_section_two_layout_images.map((item: any) => {
      let img_param = {
        type: "about_us",
        img: item,
        outlet_id: params.outlet_id,
        business_id: params.business_id,
      };
      let image_file = commonObj.base64ToBufferImg(img_param);
      about_section_two_layout_images.push(image_file + ".png");
    });
    let about_section_three_layout_images: any = [];
    params.about_section_three_layout_images.map((item: any) => {
      let img_param = {
        type: "about_us",
        img: item,
        outlet_id: params.outlet_id,
        business_id: params.business_id,
      };
      let image_file = commonObj.base64ToBufferImg(img_param);
      about_section_three_layout_images.push(image_file + ".png");
    });
    let img_param = {
      type: "about_us",
      img: params.about_section_one_banner_image,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let about_section_one_banner_image = commonObj.base64ToBufferImg(img_param);
    let args = {
      sec_one_banner_img: about_section_one_banner_image + ".png",
      sec_one_heading: params.about_section_one_heading,
      sec_two_layout: params.about_section_two_layout,
      sec_two_layout_img: about_section_two_layout_images.join(","),
      sec_two_title: params.about_section_two_title,
      sec_two_heading: params.about_section_two_heading,
      sec_two_description: params.about_section_two_description,
      sec_three_layout: params.about_section_three_layout,
      sec_three_layout_img: about_section_three_layout_images.join(","),
      sec_three_title: params.about_section_three_title,
      sec_three_heading: params.about_section_three_heading,
      sec_three_description: params.about_section_three_description,
      sec_three_point_one_icon: params.about_section_three_point_one_icon,
      sec_three_point_one_caption: params.about_section_three_point_one_caption,
      sec_three_point_one_description:
        params.about_section_three_point_one_description,
      sec_three_point_two_icon: params.about_section_three_point_two_icon,
      sec_three_point_two_caption: params.about_section_three_point_two_caption,
      sec_three_point_two_description:
        params.about_section_three_point_two_description,
      sec_three_point_three_icon: params.about_section_three_point_three_icon,
      sec_three_point_three_caption:
        params.about_section_three_point_three_caption,
      sec_three_point_three_description:
        params.about_section_three_point_three_description,
    };
    let sql = "update ps_m_website_about_us set? where id=?";
    return entityManager.query(sql, [args, params.id]);
  };
  // get
  get = (params: any) => {
    const entityManager = getManager();
    let sql = `SELECT 
    a.id,
    i1.image_name AS about_section_three_point_one_icon,
    i2.image_name AS about_section_three_point_two_icon,
    i3.image_name AS about_section_three_point_three_icon,
    sec_three_point_one_icon as about_section_three_point_one_icon_id,
    sec_three_point_two_icon as about_section_three_point_two_icon_id,
    sec_three_point_three_icon as about_section_three_point_three_icon_id,
    sec_one_banner_img AS about_section_one_banner_image,
    sec_one_heading AS about_section_one_heading,
    sec_two_layout AS about_section_two_layout,
    sec_two_layout_img AS about_section_two_layout_images,
    sec_two_title AS about_section_two_title,
    sec_two_heading AS about_section_two_heading,
    sec_two_description AS about_section_two_description,
    sec_three_layout AS about_section_three_layout,
    sec_three_layout_img AS about_section_three_layout_images,
    sec_three_title AS about_section_three_title,
    sec_three_heading AS about_section_three_heading,
    sec_three_description AS about_section_three_description,
    sec_three_point_one_caption AS about_section_three_point_one_caption,
    sec_three_point_one_description AS about_section_three_point_one_description,
    sec_three_point_two_caption AS about_section_three_point_two_caption,
    sec_three_point_two_description AS about_section_three_point_two_description,
    sec_three_point_three_caption AS about_section_three_point_three_caption,
    sec_three_point_three_description AS about_section_three_point_three_description
    FROM  ps_m_website_about_us a
    LEFT JOIN ps_m_images_icons i1 ON a.sec_three_point_one_icon = i1.id
    LEFT JOIN ps_m_images_icons i2 ON a.sec_three_point_two_icon = i2.id
    LEFT JOIN ps_m_images_icons i3 ON a.sec_three_point_three_icon = i3.id  
    WHERE a.business_id = ? AND a.outlet_id = ?;`;
    return entityManager.query(sql, [params.business_id, params.outlet_id]);
  };
}
