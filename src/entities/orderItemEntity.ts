/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import {
  BaseEntity,
  Column,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";

@Entity()
export class ps_m_order_item extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: "o_hdr_id", nullable: false })
  o_hdr_id!: Number;

  @Column({ name: "prod_id", nullable: false })
  prod_id!: Number;

  @Column({ name: "last_update_biller_id", nullable: false })
  last_update_biller_id!: Number;

  @Column({ name: "biller_id", nullable: false })
  biller_id!: Number;

  @Column({ default: 0, nullable: false })
  quantity!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_take_away_item!: Number;

  @Column({ default: 0, nullable: false })
  take_away_qty!: Number;

  @Column({ default: 0, nullable: false })
  return_quantity!: Number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  price!: number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  total_price!: number;

  @Column({ length: 30, default: "Draft" })
  status!: String;

  @Column({ name: "addon", length: 200, nullable: true })
  addon!: String;

  @Column({ name: "variation", length: 200, nullable: true })
  variation!: String;

  @Column({ name: "comment", length: 100, nullable: true })
  comment!: String;

  @Column({ name: "generic_name", length: 40, nullable: true })
  generic_name!: String;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  variPrice!: number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  addonTotal!: number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_active!: Number;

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

  @Column({ name: "kotstatus", length: 5, default: "0" })
  kotstatus!: String;

  @Column()
  prepared_count!: Number;

  @Column({ default: 0 })
  is_combo!: Number;
}
