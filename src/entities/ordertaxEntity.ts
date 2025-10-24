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
export class ps_m_order_tax extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: "o_hdr_id", nullable: false })
  o_hdr_id!: Number;

  @Column({ name: "tax_id", nullable: false })
  tax_id!: Number;

  @Column({ nullable: false })
  tax_name!: String;

  @Column({ nullable: false })
  tax_pct!: String;

  @Column("decimal", { precision: 7, scale: 2, default: 0.0 })
  tax_amount!: number;

  @Column("decimal", { precision: 7, scale: 2, default: 0.0 })
  return_tax_amount!: number;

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
}
