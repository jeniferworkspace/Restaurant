/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_coupons extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  coupon_name!: String;

  @Column()
  coupon_code!: String;

  @Column({ type: "date", nullable: true })
  valid_from!: Date;

  @Column({ type: "date", nullable: true })
  valid_till!: Date;

  @Column()
  disc_type_id!: Number;

  @Column("float", { precision: 8, scale: 2, default: "0.00" })
  disc_value!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  apply_tax_after_disc!: Number;

  @Column({ default: "Scheduled" })
  status!: String;

  @Column({ default: 0 })
  redemptions!: Number;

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
}
