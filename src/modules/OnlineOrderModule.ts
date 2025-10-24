import { getRepository } from "typeorm";
import { getManager } from "typeorm";

export class OnlineOrder {
  get_outlet = async (params: any) => {
    const entityManager = getManager();
    try {
      var url: any = params.url;
      var website_outlet_id: any = params.website_outlet_id;
      var domain_url: any = params.domain_url;
      if (url !== "" || url !== undefined) {
        var hashIndex;
        var beforeHash;
        hashIndex = url.indexOf("#");
        beforeHash = hashIndex !== -1 ? url.substring(0, hashIndex) : url;
      } else {
        beforeHash = "";
      }
      let sql =
        website_outlet_id == "" || website_outlet_id == undefined
          ? url == "" || url == undefined
            ? "SELECT s.id,c.abbreviation,s.enable_address_lookup,s.enable_website_mgmnt_discount,s.website_mgmnt_discount,hf.website_logo2,o.mobile,dc.enable_order_now_redirect,o.zipcode,s.outlet_id,s.business_id,s.max_order_no,s.currency,s.enable_online_order,s.card_payment_config,o.business_name as outlet_name,hf.website_logo,u.email,s.currency_code,s.open_cash_drawer,s.website_url,s.custom_domain,c.website_url_link,ws.weekendspl_img,ws.start_date,ws.end_date,ws.weekendspl_file,s.enable_kot,s.default_dinein_View,s.kot_receipt_template,s.login_by_passcode,s.continuous_session_enable,s.kot_card_item_config,s.kot_cooking_status_view,s.kot_layout_config,s.kot_category_layout_config,s.show_img_on_website,hf.online_support_email,hf.res_email,hf.enable_send_res_email,hf.enable_send_online_support_email,s.kot_ticket_timer_config,s.kot_ticket_color_config,s.enable_new_kot_screen,hf.res_name,hf.fav_icons,s.enable_tbl_qr_scanner FROM ps_m_settings s left join ps_m_users u on s.outlet_id = u.outlet_id left join ps_m_website_header_footer hf on s.outlet_id=hf.outlet_id left join ps_m_weekend_special ws on s.outlet_id=ws.outlet_id left join ps_m_country c on s.country_id=c.id left join ps_m_outlet o on o.id=s.outlet_id left join ps_m_delivery_charge_config dc on s.outlet_id=dc.outlet_id where u.is_business_admin ='1' and s.is_active = '1' and s.custom_domain = '1' and s.website_url LIKE '%" +
              domain_url +
              "%'"
            : "SELECT s.id,c.abbreviation,s.enable_address_lookup,s.enable_website_mgmnt_discount,s.website_mgmnt_discount,o.mobile,hf.website_logo2,hf.res_email,dc.enable_order_now_redirect,o.zipcode,s.outlet_id,s.business_id,s.max_order_no,s.currency,s.currency_code,hf.website_logo,u.email,s.enable_online_order,s.website_url,s.enable_kot,s.open_cash_drawer,s.custom_domain,s.card_payment_config,c.website_url_link,ws.weekendspl_img,ws.start_date,ws.end_date,o.business_name as outlet_name,ws.weekendspl_file,s.default_dinein_View,s.kot_receipt_template,s.login_by_passcode,s.continuous_session_enable,s.kot_card_item_config,s.kot_cooking_status_view,s.kot_layout_config,s.kot_category_layout_config,s.show_img_on_website,hf.online_support_email,hf.enable_send_res_email,hf.enable_send_online_support_email,s.kot_ticket_timer_config,s.kot_ticket_color_config,s.enable_new_kot_screen,hf.res_name,hf.fav_icon,s.enable_tbl_qr_scanner FROM ps_m_settings s left join ps_m_users u on s.outlet_id = u.outlet_id left join ps_m_website_header_footer hf on s.outlet_id=hf.outlet_id left join ps_m_weekend_special ws on s.outlet_id=ws.outlet_id left join ps_m_country c on s.country_id=c.id left join ps_m_outlet o on o.id=s.outlet_id left join ps_m_delivery_charge_config dc on s.outlet_id=dc.outlet_id where u.is_business_admin ='1' and s.is_active = '1' and s.website_url LIKE '%" +
              beforeHash +
              "%'"
          : "SELECT s.id,c.abbreviation,s.enable_address_lookup,s.enable_website_mgmnt_discount,s.website_mgmnt_discount,o.mobile,hf.website_logo2,hf.res_email,dc.enable_order_now_redirect,o.zipcode,s.outlet_id,s.business_id,s.enable_kot,s.max_order_no,s.currency,s.card_payment_config,s.currency_code,hf.website_logo,u.email,s.enable_online_order,o.business_name as outlet_name,s.website_url,s.open_cash_drawer,s.custom_domain,c.website_url_link,ws.weekendspl_img,ws.start_date,ws.end_date,ws.weekendspl_file,s.default_dinein_View,s.kot_receipt_template,s.login_by_passcode,s.continuous_session_enable,s.kot_card_item_config,s.kot_layout_config,s.kot_category_layout_config,s.show_img_on_website,hf.online_support_email,hf.enable_send_res_email,hf.enable_send_online_support_email,s.kot_ticket_timer_config,s.kot_ticket_color_config,s.enable_new_kot_screen,hf.res_name,hf.fav_icon,s.enable_tbl_qr_scanner FROM ps_m_settings s left join ps_m_users u on s.outlet_id = u.outlet_id left join ps_m_website_header_footer hf on s.outlet_id=hf.outlet_id left join ps_m_weekend_special ws on s.outlet_id=ws.outlet_id left join ps_m_country c on s.country_id=c.id left join ps_m_outlet o on o.id=s.outlet_id left join ps_m_delivery_charge_config dc on s.outlet_id=dc.outlet_id where s.is_active = '1' and s.outlet_id=" +
            website_outlet_id +
            "";
      return await entityManager.query(sql);
    } catch (error) {
      console.log(error);
      return 0;
    }
  };
  get_outlet_time = async (params: any) => {
    const entityManager = getManager();
    let sql =
      "SELECT * FROM ps_m_outlettime WHERE business_id=? AND outlet_id=? AND LOWER(TRIM(day_name)) = LOWER(TRIM(DAYNAME(CURDATE())));";
    return await entityManager.query(sql, [
      params.business_id,
      params.outlet_id,
    ]);
  };
  register_customer = async (params: any) => {
    const entityManager = getManager();
    let sql = "insert into ps_m_customers set ? ";
    return await entityManager.query(sql, [params]);
  };
  get_online_customer = async (params: any) => {
    const entityManager = getManager();
    let sql =
      "select * From  ps_m_customers where email=? and is_active='1' and is_online_customer='1'";
    return await entityManager.query(sql, [params.email]);
  };
  update_customer = async (params: any) => {
    const entityManager = getManager();
    let sql = "update ps_m_customers set ? where email=?";
    return await entityManager.query(sql, [params, params.email]);
  };
  login_customer = async (params: any) => {
    const entityManager = getManager();
    let sql =
      "select c.*,s.currency,s.enable_website_mgmnt_discount,s.website_mgmnt_discount,s.enable_tbl_qr_scanner,s.currency_code,s.website_url,o.business_name as outlet_name,s.card_payment_config,co.website_url_link,s.kot_receipt_template,s.default_dinein_View,s.show_img_on_website From ps_m_customers c left join ps_m_settings s on s.outlet_id = c.outlet_id left join ps_m_country co on s.country_id = co.id left join ps_m_outlet o on o.id=s.outlet_id where c.email=? and c.password=? and c.is_active='1' and c.outlet_id=? and c.business_id=?";
    return await entityManager.query(sql, [
      params.email,
      params.password,
      params.outlet_id,
      params.business_id,
    ]);
  };
  online_orders_count = async (params: any) => {
    const entityManager = getManager();
    let orders_count_sql = `SELECT
              COUNT(*) AS total_online_orders,
              SUM(CASE WHEN a.order_status = 4 THEN 1 ELSE 0 END) AS delivered_orders,
              SUM(CASE WHEN a.order_status not in (4,5) THEN 1 ELSE 0 END) AS processing_orders,
              SUM(CASE WHEN a.order_status = 0 THEN 1 ELSE 0 END) AS new_orders,
              SUM(CASE WHEN a.order_status = 5 THEN 1 ELSE 0 END) AS cancel_orders
          FROM ps_m_order_hdr a LEFT JOIN ps_m_paytype c ON c.id = a.p_type  
          WHERE a.is_active = '1'
              AND a.business_id = ?
              AND a.outlet_id = ?
              AND a.order_from = '1'
              AND ((c.name = 'Card' AND a.status = 'Settled') OR c.name = 'Cash')
              AND DATE(a.c_ts) = CURDATE()`;
    let orders_count = await entityManager.query(orders_count_sql, [
      params.business_id,
      params.outlet_id,
    ]);
    let orders_sql = `SELECT 
                      a.customer_id, a.order_from, a.order_status, a.order_notes,
                      a.person_email,a.person_mobile,a.person_firstname,a.person_lastname,a.person_address,a.person_streetname,a.person_city,a.service_person, a.delivery_charge,a.order_deliver_type,a.id,a.customer_type,
                      a.order_no, a.total,a.status, a.tax, a.discount,a.postcode,
                      a.sub_total, a.actual_amount, a.given_amount, a.balance, a.p_type,
                      a.kotstatus, c.name as pay_type,
                      b.first_name, b.last_name, b.mobile,
                      a.tip_percentage, a.tip_amount, a.coupon_code, a.discount, a.coupon_discount,
                      DATE_FORMAT(a.c_ts, '%d-%m-%Y') as created_date,
                      TIME_FORMAT(a.c_ts, '%H:%i:%s') as created_time,
                      a.order_date as date, a.order_time as time,a.order_arrival_time,
                      a.other_payment
                  FROM ps_m_order_hdr a
                  LEFT JOIN ps_m_customers b ON a.customer_id = b.id
                  LEFT JOIN ps_m_paytype c ON c.id = a.p_type
                  WHERE a.is_active = '1'
                      AND a.business_id = ?
                      AND a.outlet_id = ?
                      AND a.order_from = '1'
                      AND DATE(a.c_ts) = CURDATE()
                      AND order_status not in (4,5)
                      AND ((c.name = 'Card' AND a.status = 'Settled') OR c.name = 'Cash')
                  ORDER BY a.id DESC
                  LIMIT 10`;
    let orders_list = await entityManager.query(orders_sql, [
      params.business_id,
      params.outlet_id,
    ]);
    let data = {
      orders: orders_list,
      active_order_count: orders_count,
    };
    return data;
  };
}
