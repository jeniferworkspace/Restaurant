import { getManager } from "typeorm";
import { Common } from "./CommonModel";

export class WebsiteTableReservation {
  // insert
  insert = (params: any) => {
    const entityManager = getManager();
    let commonObj = new Common();
    let img_param = {
      type: "tbl_reserve",
      img: params.tbl_section_one_banner_image,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let tbl_section_one_banner_image = commonObj.base64ToBufferImg(img_param);

    let args = {
      sec_one_heading: params.tbl_section_one_heading,
      sec_one_description: params.tbl_section_one_description,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
      sec_one_banner_img:
        params.tbl_section_one_banner_image == ""
          ? ""
          : tbl_section_one_banner_image + ".png",
    };
    let sql = "insert into ps_m_website_tbl_reservation set ? ";
    return entityManager.query(sql, [args]);
  };
  // update
  update = (params: any) => {
    const entityManager = getManager();
    let commonObj = new Common();
    if (
      params.tbl_section_one_banner_image != "" ||
      params.tbl_section_one_banner_image != undefined
    ) {
      let img_param = {
        type: "tbl_reserve",
        img: params.tbl_section_one_banner_image,
        outlet_id: params.outlet_id,
        business_id: params.business_id,
      };
      var image_file = commonObj.base64ToBufferImg(img_param);
    }
    let args = {
      sec_one_heading: params.tbl_section_one_heading,
      sec_one_description: params.tbl_section_one_description,
      sec_one_banner_img:
        params.tbl_sec_one_banner_image == ""
          ? ""
          : image_file.endsWith(".png")
          ? image_file.slice(0, -4) + ".png"
          : image_file + ".png",
    };
    let sql = "update ps_m_website_tbl_reservation set ? where id=?";
    return entityManager.query(sql, [args, params.id]);
  };
  // get
  get = (params: any) => {
    const entityManager = getManager();
    let sql =
      "select * from ps_m_website_tbl_reservation where business_id=? and outlet_id=? ";
    return entityManager.query(sql, [params.business_id, params.outlet_id]);
  };
}
