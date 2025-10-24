import { getManager } from "typeorm";
export class OnlinePayment {
  update = (params: any) => {
    const entityManager = getManager();
    let order_hdr = {
      transaction_no: params.transaction_no,
      status: params.status,
    };
    let sql = "update ps_m_order_hdr set? where id=?";
    return entityManager.query(sql, [order_hdr, params.order_insert_id]);
  };
  getId = (
    business_id: any,
    outlet_id: any,
    customer_id: any,
    session_id: any
  ) => {
    const entityManager = getManager();
    let sql = `select * from ps_m_order_hdr where business_id=? and outlet_id=? and ${
      session_id == 0 ? "customer_id= ? " : " session_id = ?"
    } order by id desc limit 1`;

    return entityManager.query(sql, [
      business_id,
      outlet_id,
      session_id == 0 ? customer_id : session_id,
    ]);
  };
}
