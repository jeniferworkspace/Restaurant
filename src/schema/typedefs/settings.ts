/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Contact <josephvijayakumar.j@gmail.com>,  Auto Generated Code August 2021
 */
import {
  GraphQLObjectType,
  GraphQLID,
  GraphQLString,
  GraphQLFloat,
} from "graphql";
import { kotNotificationType } from "../../schema/typedefs/kotNotification";
import { ps_m_audio_files } from "../../entities/kotNotificationEntity";

var GraphQLDate = require("graphql-date");
export const settingsType = new GraphQLObjectType({
  name: "settings",
  fields: () => ({
    id: { type: GraphQLID },
    sales_report: { type: GraphQLString },
    m_yly_sales_report: { type: GraphQLString },
    monthly_customer_data: { type: GraphQLString },
    inventory_alert: { type: GraphQLString },
    language: { type: GraphQLString },
    currency: { type: GraphQLString },
    currency_code: { type: GraphQLString },
    loyalty: { type: GraphQLString },
    kot_cooking_status_view: { type: GraphQLString },
    enable_onlineorder_notification: { type: GraphQLString },
    card_payment_config: { type: GraphQLString },
    tip: { type: GraphQLString },
    show_prod_img_on_pos: { type: GraphQLString },
    enable_tbl_qr_scanner: { type: GraphQLString },
    enable_kot: { type: GraphQLString },
    enable_dinein: { type: GraphQLString },
    ebable_cron: { type: GraphQLString },
    card_config: { type: GraphQLString },
    enable_split_bill: { type: GraphQLString },
    printer_data: { type: GraphQLString },
    reset_order_no: { type: GraphQLString },
    show_data_in_cart: { type: GraphQLString },
    enable_multi_screen: { type: GraphQLString },
    enable_online_order: { type: GraphQLString },
    enable_kot_printer: { type: GraphQLString },
    website_url: { type: GraphQLString },
    website_logo: { type: GraphQLString },
    custom_domain: { type: GraphQLString },
    website_theme_style: { type: GraphQLString },
    restaurant_details: { type: GraphQLString },
    publish_website: { type: GraphQLString },
    website_theme_color: { type: GraphQLString },
    website_font_style: { type: GraphQLString },
    facebook_link: { type: GraphQLString },
    instagram_link: { type: GraphQLString },
    twitter_link: { type: GraphQLString },
    youtube_link: { type: GraphQLString },
    food_delivery_aggregator: { type: GraphQLString },
    aboutus: { type: GraphQLString },
    name: { type: GraphQLString },
    contact: { type: GraphQLString },
    altcontact: { type: GraphQLString },
    mail: { type: GraphQLString },
    enable_order_edit: { type: GraphQLString },
    enable_cat_two_column: { type: GraphQLString },
    enable_passcode: { type: GraphQLString },
    kot_auto_clear_time: { type: GraphQLString },
    enable_kot_auto_clear: { type: GraphQLString },
    passcode: { type: GraphQLString },
    enable_ac_charge: { type: GraphQLFloat },
    outlet_id: { type: GraphQLID },
    business_id: { type: GraphQLID },
    country_id: { type: GraphQLID },
    new_ticket_sound: { type: GraphQLID },
    complete_ticket_sound: { type: GraphQLID },
    new_online_order_sound: { type: GraphQLID },
    is_active: { type: GraphQLString },
    c_ts: { type: GraphQLDate },
    u_ts: { type: GraphQLDate },
    service_charge: { type: GraphQLFloat },
    enable_service_charge: { type: GraphQLString },
    website_mgmnt_discount: { type: GraphQLFloat },
    enable_website_mgmnt_discount: { type: GraphQLString },
    kot_card_item_config: { type: GraphQLString },
    kot_layout_config: { type: GraphQLString },
    kot_category_layout_config: { type: GraphQLString },
    enable_weekendspl_img: { type: GraphQLString },
    enable_reserve_table: { type: GraphQLString },
    enable_product_item_no: { type: GraphQLString },
    continuous_session_enable: { type: GraphQLString },
    enable_login_user_list: { type: GraphQLString },
    login_by_passcode: { type: GraphQLString },
    enable_order_delivery: { type: GraphQLString },
    enable_collection: { type: GraphQLString },
    due_payment: { type: GraphQLString },
    work_hrs_tracking: { type: GraphQLString },
    show_img_on_website: { type: GraphQLString },
    kot_ticket_color_config: { type: GraphQLString },
    kot_ticket_timer_config: { type: GraphQLString },
    enable_new_kot_screen: { type: GraphQLString },
    new_ticket_audio_file: {
      type: GraphQLString,
      async resolve(parent: any) {
        const { new_ticket_sound } = parent;
        const file = await ps_m_audio_files.findOne({
          where: { id: new_ticket_sound },
        });
        return file ? file.audio_file_name : null;
      },
    },
    complete_ticket_audio_file: {
      type: GraphQLString,
      async resolve(parent: any) {
        const { complete_ticket_sound } = parent;
        const file = await ps_m_audio_files.findOne({
          where: { id: complete_ticket_sound },
        });
        return file ? file.audio_file_name : null;
      },
    },
    new_online_order_audio_file: {
      type: GraphQLString,
      async resolve(parent: any) {
        const { new_online_order_sound } = parent;
        const file = await ps_m_audio_files.findOne({
          where: { id: new_online_order_sound },
        });
        return file ? file.audio_file_name : null;
      },
    },
    enable_kot_sound: { type: GraphQLString },
    enable_address_lookup: { type: GraphQLString },
    enable_kot_display: { type: GraphQLString },
    custom_idle_time: { type: GraphQLString },
    enable_online_order_sound: { type: GraphQLString },
    enable_category_search: { type: GraphQLString },
    restaurant_website_url: { type: GraphQLString },
    open_cash_drawer: { type: GraphQLString },
    kot_group_item_print: { type: GraphQLString },
    kot_receipt_template: { type: GraphQLString },
    default_dinein_View: { type: GraphQLString },
  }),
});
