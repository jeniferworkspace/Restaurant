/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_outlet extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  business_name!: String;

  @Column({ nullable: true })
  display_as!: String;

  @Column()
  contact_name!: String;

  @Column({ nullable: true })
  mobile!: String;

  @Column({ nullable: true })
  vat_no!: String;

  @Column()
  email!: String;

  @Column({ nullable: true })
  business_email!: String;

  @Column({ nullable: true, type: "mediumtext" })
  outlet_img!: String;

  @Column({ nullable: true, type: "mediumtext" })
  aggregator_configs!: String;

  @Column()
  business_id!: Number;

  @Column()
  country_id!: Number;

  @Column({ nullable: true })
  city!: String;

  @Column({ nullable: true })
  address!: String;

  @Column({ nullable: true })
  address_one!: String;

  @Column({ nullable: true })
  role!: String;

  @Column({ nullable: true })
  business_mobile!: String;

  @Column({ nullable: true })
  zipcode!: String;

  @Column({ nullable: true })
  licence_period!: String;

  @Column({ nullable: true })
  licence_type!: String;

  @Column({ nullable: true })
  subscription_no!: String;

  @Column({ nullable: false })
  outlet_reg_id!: String;

  @Column({ nullable: false })
  product_price!: String;

  @Column({ nullable: false })
  gst!: String;

  @Column({ nullable: false })
  total_Price!: String;

  @Column({ nullable: true, type: "date" })
  start!: Date;

  @Column({ nullable: true, type: "date" })
  end!: Date;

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

  @Column()
  referred_by!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  custom_domain!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  enable_online_order!: Number;

  @Column({ nullable: true })
  website_url!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  publish_website!: Number;
}
