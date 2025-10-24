/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code; August 2021
 */

import { GraphQLFloat, GraphQLID, GraphQLString } from "graphql";
var GraphQLDate = require("graphql-date");
import { ps_m_settings } from "../../entities/settingsEntity";
import { ps_m_terminal } from "../../entities/terminalEntity";
import { ps_m_order_hdr } from "../../entities/ordersEntity";
import { MessageType } from "../typedefs/messages";
import { Common } from "../../modules/CommonModel";
import { CommonSendMail } from "../../modules/CommonSendMailModel";
import { WebSocketModule } from "../../modules/WebSocketModel";

import path from "path";
import config from "../../config/config";
import { getManager, Not } from "typeorm";

// Insert
export const CREATE_SETTINGS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    sales_report: { type: GraphQLString },
    m_yly_sales_report: { type: GraphQLString },
    monthly_customer_data: { type: GraphQLString },
    inventory_alert: { type: GraphQLString },
    language: { type: GraphQLString },
    currency: { type: GraphQLString },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
    enable_service_charge: { type: GraphQLString },
    service_charge: { type: GraphQLFloat },
  },
  async resolve(parent: any, args: any, context: any) {
    const settings = await ps_m_settings.save(args);
    var data = {
      successful: 1,
      insertId: settings.id,
      message: context.contextReq.__("Inserted Successfully"),
    };
    return data;
  },
};
//  Update
export const UPDATE_SETTINGS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    type: { type: GraphQLID },
    value: { type: GraphQLID },
    new_ticket_sound: { type: GraphQLID },
    outlet_id: { type: GraphQLID },
    complete_ticket_sound: { type: GraphQLID },
    new_online_order_sound: { type: GraphQLID },
    currency_code: { type: GraphQLString },
    website_theme_style: { type: GraphQLString },
    website_logo: { type: GraphQLString },
    website_url: { type: GraphQLString },
    restaurant_details: { type: GraphQLString },
    custom_domain: { type: GraphQLString },
    website_theme_color: { type: GraphQLString },
    website_font_style: { type: GraphQLString },
    facebook_link: { type: GraphQLString },
    instagram_link: { type: GraphQLString },
    twitter_link: { type: GraphQLString },
    youtube_link: { type: GraphQLString },
    aboutus: { type: GraphQLString },
    name: { type: GraphQLString },
    contact: { type: GraphQLString },
    altcontact: { type: GraphQLString },
    mail: { type: GraphQLString },
    website_url_link: { type: GraphQLString },
    passcode: { type: GraphQLString },
    kot_auto_clear_time: { type: GraphQLString },
    show_data_in_cart: { type: GraphQLString },
    enable_service_charge: { type: GraphQLString },
    enable_tbl_qr_scanner: { type: GraphQLString },
    enable_website_mgmnt_discount: { type: GraphQLString },
    due_payment: { type: GraphQLString },
    enable_kot_printer: { type: GraphQLString },
    auth_type: { type: GraphQLString },
    continuous_session_enable: { type: GraphQLString },
    service_charge: { type: GraphQLFloat },
    website_mgmnt_discount: { type: GraphQLFloat },
    default_dinein_View: { type: GraphQLFloat },
    kot_receipt_template: { type: GraphQLFloat },
  },
  async resolve(parent: any, args: any, context: any) {
    const {
      type,
      value,
      website_theme_style,
      website_logo,
      website_url,
      restaurant_details,
      custom_domain,
      name,
      mail,
      contact,
      altcontact,
      website_theme_color,
      website_font_style,
      auth_type,
      continuous_session_enable,
      facebook_link,
      twitter_link,
      youtube_link,
      instagram_link,
      aboutus,
      currency_code,
      passcode,
      website_url_link,
      enable_service_charge,
      service_charge,
      enable_website_mgmnt_discount,
      website_mgmnt_discount,
      complete_ticket_sound,
      new_online_order_sound,
      new_ticket_sound,
      enable_kot_printer,
      outlet_id,
      default_dinein_View,
      kot_receipt_template,
      due_payment,
      kot_auto_clear_time,
      show_data_in_cart,
      enable_tbl_qr_scanner,
    } = args;
    let { id } = args;

    const fineone = await ps_m_settings.findOne({ where: { id } });
    if (!fineone) {
      let data = {
        successful: 0,
        message: context.contextReq.__("Not Found"),
      };
      return data;
    } else {
      let dinein_order_placed = "0";
      let kot_order_placed = "0";
      let qr_order_placed = "0";
      if (
        type == "enable_dinein" ||
        type == "enable_kot" ||
        type == "enable_tbl_qr_scanner"
      ) {
        let order_data: any = await ps_m_order_hdr.find({
          where: {
            is_active: "1",
            outlet_id: outlet_id,
            order_status: Not(4),
            order_date: new Date().toISOString().split("T")[0], // Today's date in YYYY-MM-DD format
          },
          order: {
            id: "DESC",
          },
          // AND a.order_from = '2' AND a.order_status not in (4,5) AND a.status = 'Draft'
        });
        order_data.map((order: any) => {
          dinein_order_placed =
            order.table_id == 0 && dinein_order_placed == "0" ? "0" : "1";
          qr_order_placed =
            order.order_from == "2" &&
            order.order_status != "5" &&
            (qr_order_placed == "1" || qr_order_placed == "0")
              ? "1"
              : qr_order_placed;
          kot_order_placed =
            order.order_status == 2 ||
            order.order_status == 3 ||
            kot_order_placed == "1"
              ? "1"
              : "0";
        });
      }
      if (type == "sales_report") {
        await ps_m_settings.update({ id }, { sales_report: value });
      } else if (type == "m_yly_sales_report") {
        await ps_m_settings.update({ id }, { m_yly_sales_report: value });
      } else if (type == "online_order") {
        await ps_m_settings.update(
          { id },
          {
            website_theme_style,
            website_logo,
            restaurant_details,
            name: name,
            mail: mail,
            contact: contact,
            altcontact: altcontact,
            website_theme_color,
            website_font_style,
            facebook_link,
            instagram_link,
            twitter_link,
            youtube_link,
            aboutus,
            publish_website: value,
          }
        );
      }
      if (type == "publish_website") {
        await ps_m_settings
          .update(
            { id },
            {
              publish_website: value,
              website_theme_style,
              website_logo,
              website_url,
              restaurant_details,
              custom_domain,
            }
          )
          .then((result) => {
            var res_details = JSON.parse(restaurant_details);
            try {
              let commonObj = new Common();
              let commonSendMail = new CommonSendMail();
              const email_template_path = path.join(
                __dirname,
                "..",
                "..",
                "emailTemplate",
                "domainRgisteration.hbs"
              );
              const email_template_param = {
                website_url: website_url,
                custom_domain,
                base_url: config.base_url,
                website_url_link,
              };
              const mailContent = commonObj.compileTemplate(
                email_template_path,
                email_template_param
              );
              var param = {
                email: res_details.mail,
                mail_subject: "Restauraunt domain register",
                mailContent: mailContent,
                mail_to: "pos_customer",
              };
              commonSendMail.mailsend(param);
            } catch (error) {
              console.log(error);
            }
          })
          .catch((error) => {
            console.log(error);
          });
      } else if (type == "monthly_customer_data") {
        await ps_m_settings.update({ id }, { monthly_customer_data: value });
      } else if (type == "inventory_alert") {
        await ps_m_settings.update({ id }, { inventory_alert: value });
      } else if (type == "language") {
        await ps_m_settings.update({ id }, { language: value });
      } else if (type == "enable_tbl_qr_scanner" && qr_order_placed == "0") {
        await ps_m_settings.update({ id }, { enable_tbl_qr_scanner: value });
      } else if (type == "open_cash_drawer") {
        await ps_m_settings.update({ id }, { open_cash_drawer: value });
      } else if (type == "currency") {
        await ps_m_settings.update(
          { id },
          { currency: value, currency_code: currency_code }
        );
      } else if (type == "loyalty") {
        await ps_m_settings.update({ id }, { loyalty: value });
      } else if (type == "enable_cat_two_column") {
        await ps_m_settings.update({ id }, { enable_cat_two_column: value });
      } else if (type == "tip") {
        await ps_m_settings.update({ id }, { tip: value });
      } else if (type == "enable_product_item_no") {
        await ps_m_settings.update({ id }, { enable_product_item_no: value });
      } else if (type == "show_prod_img_on_pos") {
        await ps_m_settings.update({ id }, { show_prod_img_on_pos: value });
      } else if (type == "login_by_passcode") {
        await ps_m_settings.update({ id }, { login_by_passcode: value });
      } else if (type == "continuous_session_enable") {
        await ps_m_settings.update(
          { id },
          { continuous_session_enable: value }
        );
      } else if (type == "enable_kot" && kot_order_placed == "0") {
        await ps_m_settings.update({ id }, { enable_kot: value });
      } else if (type == "kot_layout_config") {
        await ps_m_settings.update({ id }, { kot_layout_config: value });
      } else if (type == "kot_category_layout_config") {
        await ps_m_settings.update(
          { id },
          { kot_category_layout_config: value }
        );
      } else if (type == "enable_kot_printer") {
        await ps_m_settings.update({ id }, { enable_kot_printer: value });
      } else if (type == "due_payment") {
        await ps_m_settings.update({ id }, { due_payment: value });
      } else if (type == "enable_dinein" && dinein_order_placed == "0") {
        await ps_m_settings.update(
          { id },
          { enable_dinein: value, default_dinein_View }
        );
      } else if (type == "card_config") {
        await ps_m_settings.update({ id }, { card_config: value });
      } else if (type == "enable_ac_charge") {
        await ps_m_settings.update({ id }, { enable_ac_charge: value });
      } else if (type == "enable_order_edit") {
        await ps_m_settings.update({ id }, { enable_order_edit: value });
      } else if (type == "printer") {
        id = context.contextReq.locals.jwtPayload.terminal_id;
        await ps_m_terminal.update({ id }, { printer_data: value });
      } else if (type == "instruction_accept") {
        await ps_m_settings.update({ id }, { instruction_accept: value });
      } else if (type == "enable_multi_screen") {
        await ps_m_settings.update({ id }, { enable_multi_screen: value });
      } else if (type == "show_img_on_website") {
        await ps_m_settings.update({ id }, { show_img_on_website: value });
      } else if (type == "delivery_charge") {
        await ps_m_settings.update({ id }, { delivery_charge: value });
      } else if (type == "enable_split_bill") {
        await ps_m_settings.update({ id }, { enable_split_bill: value });
      } else if (type == "ebable_cron") {
        await ps_m_settings.update({ id }, { ebable_cron: value });
      } else if (type == "enable_online_order") {
        await ps_m_settings.update({ id }, { enable_online_order: value });
      } else if (type == "kot_receipt_template") {
        await ps_m_settings.update({ id }, { kot_receipt_template: value });
      } else if (type == "reset_order_no") {
        await ps_m_settings.update({ id }, { reset_order_no: value });
      } else if (type == "enable_onlineorder_notification") {
        await ps_m_settings.update(
          { id },
          { enable_onlineorder_notification: value }
        );
      } else if (type == "enable_passcode") {
        let param: any = {
          enable_passcode: value,
          passcode: passcode,
        };
        await ps_m_settings.update({ id }, param);
      } else if (type == "enable_kot_auto_clear") {
        let param: any = {
          enable_kot_auto_clear: value,
          kot_auto_clear_time: kot_auto_clear_time,
        };
        await ps_m_settings.update({ id }, param);
      } else if (type == "enable_kot_sound") {
        let param: any = {
          enable_kot_sound: value,
          new_ticket_sound: new_ticket_sound,
          complete_ticket_sound: complete_ticket_sound,
        };
        await ps_m_settings.update({ id }, param);
      } else if (type == "enable_online_order_sound") {
        let param: any = {
          enable_online_order_sound: value,
          new_online_order_sound: new_online_order_sound,
        };
        await ps_m_settings.update({ id }, param);
      } else if (type == "enable_reserve_table") {
        await ps_m_settings.update({ id }, { enable_reserve_table: value });
      }
      if (type == "enable_login_user_list") {
        await ps_m_settings.update({ id }, { enable_login_user_list: value });
      } else if (type == "enable_weekendspl_img") {
        await ps_m_settings.update({ id }, { enable_weekendspl_img: value });
      } else if (type == "custom_idle_time") {
        await ps_m_settings.update({ id }, { custom_idle_time: value });
      } else if (type == "kot_card_item_config") {
        await ps_m_settings.update({ id }, { kot_card_item_config: value });
      } else if (type == "kot_cooking_status_view") {
        await ps_m_settings.update({ id }, { kot_cooking_status_view: value });
      } else if (type == "enable_service_charge") {
        let param: any = {
          enable_service_charge: value,
          service_charge: service_charge,
        };
        await ps_m_settings.update({ id }, param);
      } else if (type == "enable_website_mgmnt_discount") {
        let param: any = {
          enable_website_mgmnt_discount: value,
          website_mgmnt_discount: website_mgmnt_discount,
        };
        await ps_m_settings.update({ id }, param);
      }
      if (type == "enable_category_search") {
        await ps_m_settings.update({ id }, { enable_category_search: value });
      } else if (type == "kot_group_item_print") {
        await ps_m_settings.update({ id }, { kot_group_item_print: value });
      } else if (type == "work_hrs_tracking") {
        await ps_m_settings.update({ id }, { work_hrs_tracking: value });
      } else if (type == "enable_order_delivery") {
        await ps_m_settings.update({ id }, { enable_order_delivery: value });
      } else if (type == "enable_collection") {
        await ps_m_settings.update({ id }, { enable_collection: value });
      } else if (type == "enable_kot_display") {
        await ps_m_settings.update({ id }, { enable_kot_display: value });
      } else if (type == "enable_address_lookup") {
        await ps_m_settings.update({ id }, { enable_address_lookup: value });
      } else if (type == "show_data_in_cart") {
        await ps_m_settings.update({ id }, { show_data_in_cart: value });
      } else if (type == "card_payment_config") {
        await ps_m_settings.update({ id }, { card_payment_config: value });
      } else if (type == "kot_ticket_color_config") {
        await ps_m_settings.update({ id }, { kot_ticket_color_config: value });
      } else if (type == "kot_ticket_timer_config") {
        await ps_m_settings.update({ id }, { kot_ticket_timer_config: value });
      } else if (type == "enable_new_kot_screen") {
        await ps_m_settings.update({ id }, { enable_new_kot_screen: value });
      } else if (type == "food_delivery_aggregator") {
        await ps_m_settings.update({ id }, { food_delivery_aggregator: value });
      }
      const socket = WebSocketModule.getInstance();
      if (
        (type == "enable_dinein" && dinein_order_placed == "0") ||
        (type == "enable_kot" && kot_order_placed == "0") ||
        (type == "enable_tbl_qr_scanner" && qr_order_placed == "0") ||
        (type != "enable_dinein" &&
          type != "enable_kot" &&
          type != "enable_tbl_qr_scanner")
      ) {
        socket.sendNotificationToOutlet(outlet_id, {
          title: `Settings Update`,
          body: `Settings has been updated, kindly Refresh your application`,
          type: "settings_update",
        });
      }

      var data = {
        successful:
          type == "enable_dinein" && dinein_order_placed == "0"
            ? 1
            : type == "enable_kot" && kot_order_placed == "0"
            ? 1
            : type == "enable_tbl_qr_scanner" && qr_order_placed == "0"
            ? 1
            : type != "enable_dinein" &&
              type != "enable_kot" &&
              type != "enable_tbl_qr_scanner"
            ? 1
            : 0,
        message:
          type == "enable_dinein" && dinein_order_placed == "0"
            ? context.contextReq.__("Updated Successfully")
            : type == "enable_kot" && kot_order_placed == "0"
            ? context.contextReq.__("Updated Successfully")
            : type == "enable_tbl_qr_scanner" && qr_order_placed == "0"
            ? context.contextReq.__("Updated Successfully")
            : type != "enable_dinein" ||
              type != "enable_kot" ||
              type != "enable_tbl_qr_scanner"
            ? context.contextReq.__("Updated Successfully")
            : context.contextReq.__("Method Not Allowed"),
      };
      return data;
    }
  },
};
// Delete
export const DELETE_SETTINGS = {
  type: MessageType,
  args: {
    id: { type: GraphQLID },
    is_active: { type: GraphQLString },
  },
  async resolve(parent: any, args: any, context: any) {
    const { id, is_active } = args;
    // Not deleting actual records, just making is_active as 0 //
    await ps_m_settings.update({ id }, { is_active });
    var data = {
      successful: 1,
      message: context.contextReq.__("Deleted Successfully"),
    };
    return data;
  },
};
