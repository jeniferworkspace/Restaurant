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
  Unique,
} from "typeorm";

@Entity()
export class ps_m_cart_product extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: "prod_id", nullable: false })
  prod_id!: Number;

  @Column({ name: "order_inserted_id", default: "0" })
  order_inserted_id!: Number;

  @Column({ name: "customer_id", nullable: false })
  customer_id!: Number;

  @Column({ name: "addon", length: 200, nullable: true })
  addon!: String;

  @Column({ name: "variation", length: 200, nullable: true })
  variation!: String;

  @Column({ name: "addonData", nullable: true })
  addonData!: String;

  @Column({ name: "comment", length: 100, nullable: true })
  comment!: String;

  @Column({ name: "comment", length: 30, nullable: true })
  order_deliver_type!: String;

  @Column({ default: 0, nullable: false })
  quantity!: Number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  totalPrice!: number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  addon_total!: number;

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
}
