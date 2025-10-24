/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by  Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import {
  BaseEntity,
  Column,
  Entity,
  PrimaryGeneratedColumn,
  Timestamp,
  Unique,
} from "typeorm";

@Entity()
export class ps_m_product_hdr extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: "prod_name", length: 250, nullable: false })
  prod_name!: String;

  @Column({ name: "product_color_code", length: 250, nullable: false })
  product_color_code!: String;

  @Column({ name: "unit", length: 30, nullable: true })
  unit!: String;

  @Column({ name: "unit_value", nullable: true, default: "0" })
  unit_value!: Number;

  @Column({ name: "cat_id", nullable: false, default: "0" })
  cat_id!: Number;

  @Column({ name: "sub_cat_id", nullable: false, default: "0" })
  sub_cat_id!: Number;

  @Column({ nullable: true, length: 150 })
  description!: String;

  @Column({ nullable: true, length: 500 })
  spl_notes!: String;

  @Column({ nullable: true, length: 100 })
  type!: String;

  @Column({ name: "disc_type_id", default: "0" })
  disc_type_id!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  from_scale!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  is_favorite!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_enable!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_enable_online!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  is_age_restricted!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  is_addon_group_enabled!: String;

  @Column({ nullable: true })
  disc_amount!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  is_taxable!: String;

  @Column({ name: "addon", length: 200, nullable: true })
  addon!: String;

  @Column({ name: "variation", length: 200, nullable: true })
  variation_list!: String;

  @Column({ name: "variation", length: 200, nullable: true })
  addonGroup!: String;

  @Column("decimal", { precision: 7, scale: 2, default: 0.0 })
  price!: number;

  @Column({ nullable: true, type: "mediumtext" })
  product_img!: String;

  @Column({ default: 0 })
  min_qty!: Number;

  @Column({ default: 0 })
  available_qty!: Number;

  @Column()
  outlet_id!: Number;

  @Column()
  business_id!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_active!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  is_generic!: Number;

  @Column()
  item_type!: String;

  @Column({ type: "datetime", default: () => "now()" })
  c_ts!: Date;

  @Column({ type: "time", default: () => "now()" })
  cooking_time!: Timestamp;

  @Column({ name: "product_order_no", nullable: false, default: "0" })
  product_order_no!: Number;

  @Column({
    type: "timestamp",
    default: () => "now()",
    onUpdate: "CURRENT_TIMESTAMP()",
  })
  u_ts!: Date;
}
