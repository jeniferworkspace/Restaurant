import { getRepository } from "typeorm";
import { getManager } from "typeorm";
var CryptoJS = require("crypto-js");
import { Common } from "../modules/CommonModel";

export class Auth {
  login = async (params: any) => {
    const entityManager = getManager();
    let sql =
      params.type != "super_admin"
        ? `select a.*,d.zipcode,b.name as role_name,b.allow_pos,a.allow_billing,c.business_name,c.business_img,d.business_name as outlet_name,c.is_active as business_active,c.is_restro_bar,d.is_active as outlet_active,e.name as country_name,hf.website_logo,hf.website_logo2,hf.online_support_email,hf.enable_send_res_email,hf.enable_send_online_support_email,e.abbreviation,e.currency_name,e.website_url_link,d.address,d.address_one,d.start as start_date,d.end as end_date,subscription_no,d.vat_no,d.aggregator_configs from ps_m_users a join ps_m_roles b on a.role_id=b.id join ps_m_business c on a.business_id = c.id join ps_m_outlet d on a.outlet_id = d.id join ps_m_country e on d.country_id = e.id left join ps_m_website_header_footer hf on a.outlet_id=hf.outlet_id where a.is_active=? and ${
            params.username == undefined
              ? `( a.email=? or a.passcode = AES_ENCRYPT('${params.passcode}', 'EWEPOS@2021') and a.outlet_id = ?) `
              : "a.email=?"
          }`
        : "select a.* from ps_m_users a where a.is_active=? and a.email=?";
    let res = await entityManager.query(sql, [
      "1",
      params.username,
      params.outlet_id,
    ]);
    return res;
  };
  role_menu = async (params: any) => {
    const entityManager = getManager();
    let sql =
      "select a.*,b.is_enabled,b.path from ps_m_menus a join ps_m_role_menumapping b on a.id=b.menu_id where a.is_active=? and b.role_id=? order by a.id asc";
    return await entityManager.query(sql, ["1", params.role_id]);
  };
  get_terminal_data = async (params: any) => {
    const entityManager = getManager();
    let sql =
      "select * from ps_m_terminal where business_id=? and outlet_id=? and is_active='1'";
    return await entityManager.query(sql, [
      params.business_id,
      params.outlet_id,
    ]);
  };
  insert_terminal = async (params: any) => {
    const entityManager = getManager();
    let sql = "insert into ps_m_terminal set ? ";
    return await entityManager.query(sql, [params]);
  };
  update_terminal_name = async (params: any) => {
    const entityManager = getManager();
    let data = {
      terminal_name: params.terminal_name,
    };
    let sql = "update ps_m_terminal set ? where udid = ?";
    return await entityManager.query(sql, [data, params.udid]);
  };
  check_terminal_exist = async (params: any) => {
    const entityManager = getManager();
    let sql =
      "select t.*,h.id as order_id from ps_m_terminal t left join ps_m_order_hdr h on t.id=h.terminal_id and DATE(h.c_ts) = CURDATE() where t.udid=? and t.outlet_id=?";

    return await entityManager.query(sql, [params.udid, params.outlet_id]);
  };
  get_session_data = async (params: any) => {
    const entityManager = getManager();
    let sql =
      "select * from ps_m_user_login_session where udid =? and user_id=? and business_id=? and outlet_id=? and is_session_closed = ?";
    return await entityManager.query(sql, [
      params.udid,
      params.user_id,
      params.business_id,
      params.outlet_id,
      params.is_session_closed,
    ]);
  };
  insert_login_session = async (params: any) => {
    const entityManager = getManager();
    let sql = " insert into ps_m_user_login_session set ? ";
    return await entityManager.query(sql, [params]);
  };
  logout_session_status = async (params: any) => {
    const entityManager = getManager();
    let sql =
      "update ps_m_user_login_session set status=? where user_id=? and status='InProgress'";
    return await entityManager.query(sql, [params.status, params.user_id]);
  };
  att_log = async (id: any) => {
    const entityManager = getManager();
    let sql =
      "select * from ps_m_user_att_logs where user_id=? and date(c_ts)=current_date()";
    return await entityManager.query(sql, [id]);
  };
  update_logout_session = async (params: any) => {
    const entityManager = getManager();
    let sql =
      "update ps_m_user_login_session set logged_out = current_timestamp() where id=?";
    return await entityManager.query(sql, [params.log_session_id]);
  };
  settings = async (params: any) => {
    const entityManager = getManager();
    let sql = `SELECT 
                complete_sound.audio_file_name AS complete_ticket_audio_file,
                new_sound.audio_file_name AS new_ticket_audio_file,
                new_online_order_sound.audio_file_name AS new_online_order_audio_file,
                h.id as order_id,
                a.enable_kot_sound,
                a.enable_kot_display,
                a.custom_idle_time,
                a.enable_login_user_list,
                a.enable_online_order_sound,
                a.enable_kot_printer,
                a.id,
                a.order_bill_no,
                a.sales_report,
                a.m_yly_sales_report,
                a.monthly_customer_data,
                a.inventory_alert,
                a.language,
                a.currency,
                a.outlet_id,
                a.business_id,
                a.is_active,
                a.c_ts,
                a.u_ts,
                a.loyalty,
                a.tip,
                a.show_prod_img_on_pos,
                a.enable_kot,
                a.ebable_cron,
                a.card_config,
                a.enable_ac_charge,
                a.enable_order_edit,
                a.instruction_accept,
                a.reset_order_no,
                a.enable_multi_screen,
                a.delivery_charge,
                a.enable_split_bill,
                a.enable_online_order,
                a.enable_passcode,
                a.passcode,
                a.enable_kot_auto_clear,
                a.kot_auto_clear_time,
                a.country_id,
                a.enable_service_charge,
                a.service_charge,
                a.enable_website_mgmnt_discount,
                a.website_mgmnt_discount,
                a.enable_weekendspl_img,
                a.enable_product_item_no,
                a.enable_reserve_table,
                a.enable_dinein,
                a.website_url,
                a.enable_category_search,
                a.open_cash_drawer,
                a.kot_group_item_print,
                a.default_dinein_View,
                a.kot_receipt_template,
                a.continuous_session_enable,
                a.login_by_passcode,
                a.kot_card_item_config,
                a.kot_layout_config,
                a.kot_category_layout_config,
                a.kot_cooking_status_view,
                a.max_order_no,
                a.due_payment,
                a.work_hrs_tracking,
                a.show_img_on_website,
                a.enable_onlineorder_notification,
                a.enable_cat_two_column,
                a.new_online_order_sound,
                a.enable_order_delivery,
                a.enable_collection,
                a.enable_address_lookup,
                a.show_data_in_cart,
                a.currency_code,
                a.card_payment_config,
                a.kot_ticket_color_config,
                a.kot_ticket_timer_config,
                a.enable_new_kot_screen,
                a.food_delivery_aggregator,
                a.enable_tbl_qr_scanner
            FROM 
                ps_m_settings a
            LEFT JOIN 
                ps_m_audio_files complete_sound ON a.complete_ticket_sound = complete_sound.id
            LEFT JOIN 
                ps_m_audio_files new_sound ON a.new_ticket_sound = new_sound.id
            LEFT JOIN 
                ps_m_audio_files new_online_order_sound ON a.new_online_order_sound = new_online_order_sound.id
            left join ps_m_order_hdr h on a.outlet_id=h.outlet_id and DATE(h.c_ts) = CURDATE()
            WHERE a.is_active=? and  a.business_id=? and a.outlet_id=?`;
    return entityManager.query(sql, [
      "1",
      params.business_id,
      params.outlet_id,
    ]);
  };
  role_menu_mapping = async (params: any) => {
    const entityManager = getManager();
    try {
      let sql =
        "SELECT id,name,display_as,is_active FROM ps_m_menus where is_active = ?";
      const menuData = await entityManager.query(sql, ["1"]);
      let rolesql =
        "SELECT * FROM ps_m_roles where is_active = ? and business_id=? and outlet_id=?";
      const roleData = await entityManager.query(rolesql, [
        "1",
        params.business_id,
        params.outlet_id,
      ]);
      if (roleData.length > 0) {
        for (var i = 0; i < roleData.length; i++) {
          let sql =
            "select a.id,a.name,a.display_as,b.menu_id,a.business_id,a.outlet_id,b.is_enabled,case WHEN b.menu_id IS NULL  THEN '0' WHEN b.is_enabled = '0'  THEN '0' ELSE '1' END as permission from ps_m_menus a left join ps_m_role_menumapping b on a.id=b.menu_id and b.role_id=" +
            roleData[i].id +
            " where a.is_active='1' and a.business_id=? and a.outlet_id=? ";
          var menus = await entityManager.query(sql, [1, 1]);
          roleData[i]["permissions"] = menus;
        }
      }
      let result = {
        roleData,
        menuData,
      };
      return result;
    } catch (error) {
      return 0;
    }
  };
  admin_settings_setup = async (params: any) => {
    const entityManager = getManager();
    var result: any = {};
    try {
      let profile_sql =
        "select * from ps_m_users where is_active='1' and business_id=? and outlet_id=? and user_from=?";
      const user_data = await entityManager.query(profile_sql, [
        params.business_id,
        params.outlet_id,
        params.user_from,
      ]);
      result["user_data"] = user_data.length > 0 ? user_data : 0;
      let rolesql =
        "SELECT * FROM ps_m_roles where is_active = ? and business_id=? and outlet_id=?";
      const roleData = await entityManager.query(rolesql, [
        "1",
        params.business_id,
        params.outlet_id,
      ]);
      result["role_data"] = roleData.length > 0 ? roleData : [];

      if (roleData.length > 0) {
        for (var i = 0; i < roleData.length; i++) {
          let sql =
            "select a.id,a.name,a.display_as,b.menu_id,a.business_id,a.outlet_id,b.is_enabled,case WHEN b.menu_id IS NULL  THEN '0' WHEN b.is_enabled = '0'  THEN '0' ELSE '1' END as permission from ps_m_menus a left join ps_m_role_menumapping b on a.id=b.menu_id and b.role_id=" +
            roleData[i].id +
            " where a.is_active='1' and a.business_id=? and a.outlet_id=? ";
          var menus = await entityManager.query(sql, [1, 1]);
          roleData[i]["permissions"] = menus;
        }
      }
      result["role_permission"] = menus.length > 0 ? menus : [];

      //outlet timing
      let outletTimesql =
        "SELECT * FROM ps_m_outlettime where is_active = ? and business_id=? and outlet_id=?";
      const outletTimeData = await entityManager.query(outletTimesql, [
        "1",
        params.business_id,
        params.outlet_id,
      ]);
      result["outlet_time"] = outletTimeData.length > 0 ? outletTimeData : [];
      //tax
      let taxSql =
        "SELECT * FROM ps_m_tax where is_active = ? and business_id=? and outlet_id=?";
      const taxData = await entityManager.query(taxSql, [
        "1",
        params.business_id,
        params.outlet_id,
      ]);

      result["tax"] = taxData.length > 0 ? taxData : [];
      //common settings
      let settingsql =
        "select * from ps_m_settings  where is_active=? and outlet_id=? and business_id=?";
      const settingData = await entityManager.query(settingsql, [
        "1",
        params.outlet_id,
        params.business_id,
      ]);
      result["settings"] = settingData.length > 0 ? settingData : [];
      // loyalty
      let loyalitysql =
        "select * from ps_m_loyaltysettings  where is_active=? and outlet_id=? and business_id=?";
      const loyalityData = await entityManager.query(loyalitysql, [
        "1",
        params.outlet_id,
        params.business_id,
      ]);
      result["loyality"] = loyalityData.length > 0 ? loyalityData : [];
      // addons
      let addonsql =
        "select * from ps_m_addon  where is_active=? and outlet_id=? and business_id=?";
      const addonData = await entityManager.query(addonsql, [
        "1",
        params.outlet_id,
        params.business_id,
      ]);

      result["addons"] = addonData.length > 0 ? addonData : [];
      // paytype
      let payTypesql =
        "select * from ps_m_paytype  where is_active=? and outlet_id=? and business_id=?";
      const payType = await entityManager.query(payTypesql, [
        "1",
        params.outlet_id,
        params.business_id,
      ]);
      result["pay_type"] = payType.length > 0 ? payType : [];
      return result;
    } catch (error) {
      console.log(error);
      return 0;
    }
  };
  update_terms_conditions = async (params: any) => {
    const entityManager = getManager();
    let data = {
      is_accepted: params.is_accepted,
    };
    let sql = "update ps_m_users set ? where id = ?";
    return await entityManager.query(sql, [data, params.id]);
  };
  apply_starting_cash = async () => {
    const entityManager = getManager();
    let sql =
      "select * from ps_m_terminal where is_active = ? and apply_opening_cash =?";
    return await entityManager.query(sql, ["1", "1"]);
  };
  insert_pos_settings = async (params: any) => {
    const entityManager = getManager();
    let sql = "insert into ps_m_possettings set ?";
    return await entityManager.query(sql, [params]);
  };
  is_domain_exists = async (params: any) => {
    const entityManager = getManager();
    let sql =
      "select * from ps_m_outlet where website_url LIKE '" +
      params.domain_url +
      "'";
    return await entityManager.query(sql, []);
  };
  get_outlet_users = async (params: any) => {
    const entityManager = getManager();
    let sql = `SELECT 
                u.id,
                o.id as outlet_id,
                u.email,
                u.first_name,
                u.last_name,
                u.profile_img,
                u.pin,
                u.user_from,
                u.is_business_admin,
                u.user_log_in,
                u.user_log_out,
                u.user_break,
                r.name,
                r.allow_pos,
                u.allow_billing,
                s.enable_login_user_list,
                r.display_as,
                ls.logged_out,
                c.support_email,
                c.support_mobile,
                s.login_by_passcode,
                s.continuous_session_enable,
                s.website_mgmnt_discount,
                s.enable_address_lookup,
                s.enable_website_mgmnt_discount,
                -- Count orders taken by user (based on biller_id)
                COUNT(DISTINCT oh1.id) as orders_taken,
                -- Count orders closed by user (based on last_update_biller_id)
                COUNT(DISTINCT oh2.id) as orders_closed,
                s.work_hrs_tracking,
                s.show_data_in_cart,
                s.card_payment_config,
                s.kot_ticket_color_config,
                s.kot_ticket_timer_config,
                s.enable_new_kot_screen,
                s.food_delivery_aggregator,
                s.enable_tbl_qr_scanner
            FROM 
                ps_m_outlet o
                JOIN ps_m_country c ON o.country_id = c.id
                LEFT JOIN ps_m_users u ON o.id = u.outlet_id
                LEFT JOIN ps_m_roles r ON u.role_id = r.id
                LEFT JOIN ps_m_user_login_session ls ON u.id = ls.user_id
                LEFT JOIN ps_m_settings s ON o.id = s.outlet_id
                -- Join for orders taken (user as biller)
                LEFT JOIN ps_m_order_hdr oh1 ON u.id = oh1.biller_id and oh1.c_ts = current_date()
                -- Join for orders closed (user as last updater)
                LEFT JOIN ps_m_order_hdr oh2 ON u.id = oh2.last_update_biller_id and oh2.c_ts = current_date()
            WHERE 
                BINARY o.outlet_reg_id = ?
                AND u.is_active = '1'
                AND u.user_from <> 'super_admin'
            GROUP BY 
                u.id`;
    return await entityManager.query(sql, [params.outlet_reg_id]);
  };
}
