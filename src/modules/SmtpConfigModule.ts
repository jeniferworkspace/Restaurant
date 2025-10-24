import { getManager } from "typeorm";
var CryptoJS = require("crypto-js");

export class SmtpConfig {
  // insert
  insert = (params: any) => {
    const entityManager = getManager();
    let encryptText = CryptoJS.AES.encrypt(
      params.password,
      "EWEPOS@2021"
    ).toString();
    let data = {
      smtp_host: params.smtp_host,
      smtp_port: params.smtp_port,
      user_mail: params.user_mail,
      password: encryptText,
      business_id: params.business_id,
      outlet_id: params.outlet_id,
    };
    let sql = "insert into ps_m_smtp_config set ?";
    return entityManager.query(sql, [data]);
  };

  // update
  update = async (params: any, id: any) => {
    const entityManager = getManager();
    let data = {
      smtp_host: params.smtp_host,
      smtp_port: params.smtp_port,
      user_mail: params.user_mail,
      password: params.password,
    };
    let sql = "update ps_m_smtp_config set ? where id = ? ";
    return entityManager.query(sql, [data, id]);
  };

  // if id undefined get all list else get details based on id
  get = async (params: any) => {
    const entityManager = getManager();
    let sql =
      params.id == undefined
        ? "select * from ps_m_smtp_config where is_active='1' and business_id = ? and outlet_id = ?"
        : "select * from ps_m_smtp_config where id = ?";
    return entityManager.query(
      sql,
      params.id == undefined
        ? [params.business_id, params.outlet_id]
        : [params.id]
    );
  };

  // delete
  delete = async (params: any) => {
    const entityManager = getManager();
    var sql = "update ps_m_smtp_config set is_active=? where id=?";
    return await entityManager.query(sql, ["0", params.id]);
  };
}
