/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized  copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_customers extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  first_name!: String;

  @Column({ nullable: true })
  last_name!: String;

  @Column()
  email!: String;
  /* 
  @Column()
  store_name!: String; */

  @Column({ nullable: true })
  mobile!: String;

  @Column({ nullable: true })
  mobile2!: String;

  @Column({ nullable: true, type: "mediumtext" })
  profile_img!: string;

  @Column({ nullable: true })
  dob!: String;

  @Column({ nullable: true })
  address1!: String;

  @Column({ nullable: true })
  address3!: String;

  @Column({ nullable: true, length: 50 })
  area!: String;

  @Column({ nullable: true, length: 50 })
  country!: String;

  @Column({ nullable: true, length: 50 })
  state!: String;

  @Column({ nullable: true, length: 50 })
  password!: String;

  @Column({ nullable: true, length: 50 })
  tax_no!: String;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  delivery_charge!: number;

  @Column({ nullable: true, length: 15 })
  zipcode!: String;

  @Column({ nullable: true })
  address2!: String;

  @Column({ nullable: true })
  anniversaary!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_favorite!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  do_not_disturb!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_active!: Number;

  @Column({ nullable: true, default: 0 })
  loyalty_points!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  is_online_customer!: Number;
  /* 
  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  is_supplier!: Number; */

  @Column()
  outlet_id!: Number;

  @Column()
  business_id!: Number;

  @Column({ type: "datetime", default: () => "now()" })
  c_ts!: Date;

  @Column({
    type: "timestamp",
    default: () => "now()",
    onUpdate: "CURRENT_TIMESTAMP()",
  })
  u_ts!: Date;
}
