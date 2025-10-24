import { error, log } from "console";
import { getManager } from "typeorm";

export class tableReservation {
  // book table
  book_table = (params: any) => {
    const entityManager = getManager();
    let args = {
      customer_id: params.customer_id,
      name: `${params.first_name} ${
        params.last_name == undefined ? "" : params.last_name
      }`,
      mobile: params.mobile,
      email: params.email,
      total_guest: params.total_guest,
      date: params.date,
      time: params.time,
      comment: params.comment,
      booking_status: params.status,
      is_pos: params.is_pos,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
      table_id: params.table_id,
    };
    let sql = "insert into ps_m_tbl_reservation set ? ";
    return entityManager.query(sql, [args]);
  };
  // insert customer
  insert_customer = (params: any) => {
    const entityManager = getManager();
    let args = {
      first_name: params.first_name,
      last_name: params.last_name,
      mobile: params.mobile,
      email: params.email,
      outlet_id: params.outlet_id,
      business_id: params.business_id,
    };
    let sql = "insert into ps_m_customers set ? ";
    return entityManager.query(sql, [args]);
  };
  // get
  get = (params: any, tbl_id: any) => {
    const entityManager = getManager();
    let sql =
      tbl_id == 0
        ? params.id == undefined
          ? "select r.is_pos,r.customer_id,r.id,r.name,r.mobile,r.email,r.total_guest,r.time,DATE_FORMAT(r.date, '%Y-%m-%d') as date,r.comment,r.booking_status as status,r.table_id,t.table_name,ta.area_name,tf.floor_name from ps_m_tbl_reservation r left join ps_m_table_configuration t on r.table_id = t.id left join ps_m_table_config_area ta on t.area = ta.id left join ps_m_table_config_floor tf on ta.floor = tf.id left join ps_m_customers c on r.customer_id=c.id where r.business_id=? and r.outlet_id=? and r.is_active='1' and r.date = curdate() order by r.id desc"
          : "select r.is_pos,r.customer_id,r.id,r.name,r.mobile,r.table_id,r.email,r.total_guest,r.time,r.date,r.comment,r.booking_status as status,t.table_name,ta.area_name,tf.floor_name from ps_m_tbl_reservation r left join ps_m_table_configuration t on r.table_id = t.id left join ps_m_table_config_area ta on t.area = ta.id left join ps_m_table_config_floor tf on ta.floor = tf.id left join ps_m_customers c on r.customer_id=c.id where r.id=? and r.is_active='1'"
        : "select r.is_pos,r.customer_id,r.id,r.name,r.mobile,r.email,r.total_guest,r.time,DATE_FORMAT(r.date, '%Y-%m-%d') as date,r.comment,r.booking_status as status,r.table_id,t.table_name,ta.area_name,tf.floor_name from ps_m_tbl_reservation r left join ps_m_table_configuration t on r.table_id = t.id left join ps_m_table_config_area ta on t.area = ta.id left join ps_m_table_config_floor tf on ta.floor = tf.id left join ps_m_customers c on r.customer_id=c.id where r.business_id=? and r.outlet_id=? and r.table_id=? and r.is_active='1' order by r.id desc";
    return entityManager.query(
      sql,
      params.id == undefined
        ? [params.business_id, params.outlet_id, tbl_id]
        : [params.id]
    );
  };
  // get
  get_table = (id: any) => {
    const entityManager = getManager();
    let sql =
      "select tc.table_name,ta.area_name,tf.floor_name from ps_m_table_configuration tc left join ps_m_table_config_area ta on tc.area = ta.id left join ps_m_table_config_floor tf on ta.floor = tf.id where tc.id = ?";
    return entityManager.query(sql, [id]);
  };
  // update book table status
  update_status = (params: any) => {
    const entityManager = getManager();
    let args = {
      customer_id: params.customer_id,
      name: `${params.first_name} ${
        params.last_name == undefined ? "" : params.last_name
      }`,
      mobile: params.mobile,
      email: params.email,
      total_guest: params.total_guest,
      date: params.date,
      time: params.time,
      comment: params.comment,
      booking_status: params.status,
      table_id: params.table_id,
      is_active: params.status == "cancelled" ? "0" : "1",
    };
    let sql = "update ps_m_tbl_reservation set ? where id=?";
    return entityManager.query(sql, [args, params.id]);
  };
}
