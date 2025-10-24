import { getManager } from "typeorm";

export class weekendSpecial {
  // insert
  insert = (params: any) => {
    const entityManager = getManager();
    let sql = "insert into ps_m_weekend_special set ? ";
    return entityManager.query(sql, [params]);
  };
  // update
  update = (params: any, id: any) => {
    const entityManager = getManager();
    let sql = "update ps_m_weekend_special set ? where id= " + params.id + "";
    return entityManager.query(sql, [params, params.id]);
  };
  // get
  get = (params: any) => {
    const entityManager = getManager();
    let sql =
      "select * from ps_m_weekend_special where business_id=? and outlet_id=? ";
    return entityManager.query(sql, [params.business_id, params.outlet_id]);
  };
}
