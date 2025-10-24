/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>,  Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_settings extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  sales_report!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  m_yly_sales_report!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_onlineorder_notification!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  show_data_in_cart!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  monthly_customer_data!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_cat_two_column!: Number;

  @Column()
  kot_cooking_status_view!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  kot_receipt_template!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  work_hrs_tracking!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_address_lookup!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  due_payment!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  inventory_alert!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  enable_category_search!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  loyalty!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  show_img_on_website!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_order_delivery!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_collection!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  login_by_passcode!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  continuous_session_enable!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  tip!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_multi_screen!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  default_dinein_View!: Number;

  @Column({ nullable: true, type: "mediumtext" })
  website_logo!: String;

  @Column({ nullable: true, type: "mediumtext" })
  delivery_charge!: String;

  @Column({ nullable: true, type: "mediumtext" })
  website_theme_style!: String;

  @Column({ nullable: true, type: "mediumtext" })
  restaurant_details!: String;

  @Column({ nullable: true, type: "mediumtext" })
  food_delivery_aggregator!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  publish_website!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_kot_sound!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_kot_display!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_login_user_list!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_online_order_sound!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  open_cash_drawer!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_kot_printer!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  custom_domain!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_tbl_qr_scanner!: Number;

  @Column({ nullable: true })
  website_url!: String;

  @Column({ nullable: true, default: 0 })
  max_order_no!: Number;

  @Column({ nullable: true, default: 0 })
  country_id!: Number;

  @Column({ nullable: true, default: 0 })
  new_ticket_sound!: Number;

  @Column({ nullable: true })
  kot_ticket_color_config!: String;

  @Column({ nullable: true })
  kot_ticket_timer_config!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_new_kot_screen!: Number;

  @Column({ nullable: true, default: 0 })
  complete_ticket_sound!: Number;

  @Column({ nullable: true, default: 0 })
  new_online_order_sound!: Number;

  @Column({ nullable: false, default: "en" })
  language!: String;

  @Column({ nullable: false, default: "£" })
  currency!: String;

  @Column({ nullable: false, default: "gpb" })
  currency_code!: String;

  @Column({ nullable: true })
  custom_idle_time!: String;

  @Column()
  kot_card_item_config!: String;

  @Column()
  card_payment_config!: String;

  @Column()
  kot_layout_config!: String;

  @Column()
  kot_category_layout_config!: String;

  @Column({ nullable: false, default: 0 })
  order_bill_no!: Number;

  @Column()
  outlet_id!: Number;

  @Column()
  business_id!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_active!: Number;

  @Column({ type: "datetime", default: () => "now()" })
  c_ts!: Date;

  @Column({
    type: "timestamp",
    default: () => "now()",
    onUpdate: "CURRENT_TIMESTAMP()",
  })
  u_ts!: Date;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  show_prod_img_on_pos!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_kot!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_dinein!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  card_config!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  ebable_cron!: Number;

  @Column("float", { precision: 5, scale: 2, default: "0.00" })
  enable_ac_charge!: number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_order_edit!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  kot_group_item_print!: Number;

  @Column({ nullable: true, type: "mediumtext" })
  printer_data!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  reset_order_no!: Number;

  @Column({ nullable: true, length: 6 })
  instruction_accept!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_split_bill!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_online_order!: Number;

  @Column({ nullable: true })
  website_theme_color!: String;

  @Column({ nullable: true })
  website_font_style!: String;

  @Column({ nullable: true })
  facebook_link!: String;

  @Column({ nullable: true })
  twitter_link!: String;

  @Column({ nullable: true })
  youtube_link!: String;

  @Column({ nullable: true })
  instagram_link!: String;

  @Column({ nullable: true })
  aboutus!: String;

  @Column({ nullable: true })
  name!: String;

  @Column({ nullable: true })
  contact!: String;

  @Column({ nullable: true })
  altcontact!: String;

  @Column({ nullable: true })
  mail!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_passcode!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_product_item_no!: Number;

  @Column({ nullable: true })
  passcode!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_kot_auto_clear!: Number;

  @Column({ nullable: true })
  kot_auto_clear_time!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_service_charge!: Number;

  @Column("float", { precision: 5, scale: 2, default: "0.00" })
  service_charge!: number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_website_mgmnt_discount!: Number;

  @Column("float", { precision: 5, scale: 2, default: "0.00" })
  website_mgmnt_discount!: number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_reserve_table!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_weekendspl_img!: Number;
}
