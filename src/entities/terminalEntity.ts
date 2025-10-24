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
export class ps_m_terminal extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ nullable: true, type: "varchar" })
  terminal_name!: String;

  @Column({ nullable: false, type: "varchar" })
  udid!: String;

  @Column()
  outlet_id!: Number;

  @Column()
  business_id!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_active!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  apply_opening_cash!: Number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  open_amount!: number;

  @Column({ type: "datetime", default: () => "now()" })
  c_ts!: Date;

  @Column({ default: 0 })
  max_order_no!: Number;

  @Column({
    type: "timestamp",
    default: () => "now()",
    onUpdate: "CURRENT_TIMESTAMP()",
  })
  u_ts!: Date;

  @Column({ nullable: true, type: "mediumtext" })
  printer_data!: String;
}
