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
export class ps_m_order_split_bill extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: "order_id", nullable: false, default: 0 })
  order_id!: Number;

  @Column({ name: "p_type", nullable: false, default: 0 })
  p_type!: Number;

  @Column({ nullable: true, length: 150 })
  transaction_no!: String;

  @Column({ nullable: true, length: 30 })
  status!: String;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  given_amount!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  balance!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  amount!: number;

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

  @Column({ name: "log_session_id", nullable: false, default: 0 })
  log_session_id!: Number;

  @Column({ name: "terminal_id", nullable: false, default: 0 })
  terminal_id!: Number;

  @Column({ name: "card_machine", nullable: false, default: 0 })
  card_machine!: Number;

  @Column({ name: "split_items", length: 1000, nullable: true })
  split_items!: String;

  @Column({ nullable: true, length: 30 })
  other_payment!: String;
}
