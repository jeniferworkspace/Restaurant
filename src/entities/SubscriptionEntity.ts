/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_subscription extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  subscription_no!: String;

  @Column("decimal", { precision: 7, scale: 2, default: 0.0 })
  total_price!: number;

  @Column("decimal", { precision: 7, scale: 2, default: 0.0 })
  product_price!: number;

  @Column({ nullable: true, type: "date" })
  start_date!: Date;

  @Column({ nullable: true, type: "date" })
  due_date!: Date;

  @Column({ nullable: true, type: "date" })
  end_date!: Date;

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
