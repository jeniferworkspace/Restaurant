import { getManager } from "typeorm";

export class UploadAudio {
  //insert
  insert = (params: any) => {
    const entityManager = getManager();
    let sql = "insert into ps_m_audio_files set?";
    return entityManager.query(sql, [params]);
  };
  // update
  update = (params: any, id: any) => {
    const entityManager = getManager();
    let sql = "update ps_m_audio_files set? where id=?";
    return entityManager.query(sql, [params, id]);
  };
  // get
  get = (params: any) => {
    const entityManager = getManager();
    let sql = `select * from ps_m_audio_files where is_active = '1'`;
    return entityManager.query(sql, []);
  };
  // get
  header_footer = (params: any) => {
    const entityManager = getManager();
    let sql = `select CONCAT(website_logo,',',fav_icon,',',gallery_images,',',website_logo_fav_icon) as images from  ps_m_website_header_footer where business_id=? and outlet_id=?`;
    return entityManager.query(sql, [params.business_id, params.outlet_id]);
  };
  // get
  delete = (params: any) => {
    const entityManager = getManager();
    let sql = `delete from ps_m_audio_files where id=?`;
    return entityManager.query(sql, [params.id]);
  };
}
