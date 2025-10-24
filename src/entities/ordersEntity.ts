/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>,  Auto Generated Code August 2021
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
export class ps_m_order_hdr extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: "order_no", length: 30, nullable: false })
  order_no!: String;

  @Column({ name: "customer_id", nullable: false, default: 0 })
  customer_id!: Number;

  @Column({ name: "session_id", nullable: false, default: 0 })
  session_id!: Number;

  @Column({ name: "biller_id", nullable: false, default: 0 })
  biller_id!: Number;

  @Column({ name: "last_update_biller_id", nullable: false, default: 0 })
  last_update_biller_id!: Number;

  @Column({ name: "p_type", nullable: false, default: 0 })
  p_type!: Number;

  @Column({ name: "is_order_in_billing", nullable: false, default: 0 })
  is_order_in_billing!: Number;

  @Column({ nullable: true, length: 150 })
  transaction_no!: String;

  @Column({ nullable: true, length: 50 })
  order_deliver_type!: String;

  @Column({ nullable: true, length: 10 })
  card_payment_type!: String;

  @Column({ nullable: true, length: 10 })
  card_terminal_id!: String;

  @Column({ nullable: true, length: 50 })
  order_arrival_time!: String;

  @Column({ nullable: true, length: 50 })
  person_email!: String;

  @Column({ nullable: true, length: 50 })
  person_mobile!: String;

  @Column({ nullable: true, length: 50 })
  person_firstname!: String;

  @Column({ nullable: true, length: 50 })
  person_lastname!: String;

  @Column({ nullable: true, length: 50 })
  person_address!: String;

  @Column({ nullable: true, length: 50 })
  person_city!: String;

  @Column({ nullable: true, length: 50 })
  person_streetname!: String;

  @Column({ nullable: true, length: 50 })
  postcode!: String;

  @Column({ nullable: true, length: 150 })
  customer_type!: String;

  @Column({ nullable: true, length: 30 })
  status!: String;

  @Column({ nullable: true, length: 30 })
  refund_type!: String;

  @Column({ nullable: true, length: 300 })
  reason!: String;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  tax!: Number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  additional_payment_due!: Number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  discount!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  given_amount!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  split_amount!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  due_amount!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  balance!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  sub_total!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  actual_amount!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  total!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  return_total!: number;

  @Column({ name: "coupon_code", length: 30, nullable: true })
  coupon_code!: String;

  @Column("decimal", { precision: 7, scale: 2, default: 0.0 })
  coupon_discount!: number;

  @Column({ name: "redeem_points", nullable: false, default: 0 })
  redeem_points!: Number;

  @Column({ name: "cooking_btn_status", nullable: false, default: 0 })
  cooking_btn_status!: Number;

  @Column({ name: "redeem_value", nullable: false, default: 0 })
  redeem_value!: Number;

  @Column({ name: "loyalty_points", nullable: false, default: 0 })
  loyalty_points!: Number;

  @Column()
  outlet_id!: Number;

  @Column()
  business_id!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_active!: Number;

  @Column({ type: "datetime", default: () => "now()" })
  c_ts!: Date;

  @Column({ type: "datetime", default: () => "now()" })
  kot_ready_time!: Date;

  @Column({ type: "datetime", default: () => "now()" })
  cooking_start_time!: Date;

  @Column({ type: "datetime", default: () => "now()" })
  cooking_end_time!: Date;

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

  @Column({ name: "split_bill_count", nullable: false, default: 0 })
  split_bill_count!: Number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  miscellaneous!: Number;

  @Column({ nullable: true, length: 300 })
  miscellaneous_items!: String;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  tip_amount!: Number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  rtn_sub_total!: Number;

  @Column({ name: "split_b_type", length: 30, nullable: true })
  split_b_type!: String;

  @Column({ name: "kotstatus", length: 5, default: "0" })
  kotstatus!: String;

  @Column({ nullable: true, length: 30 })
  other_payment!: String;

  @Column("decimal", { precision: 7, scale: 2, default: 0.0 })
  ac_charge!: number;

  @Column({ nullable: true, type: "date" })
  order_date!: Date;

  @Column({ nullable: true, type: "time" })
  order_time!: Timestamp;

  @Column({ name: "order_notes", length: 60, nullable: false })
  order_notes!: String;

  @Column({ name: "service_person", length: 30, nullable: false })
  service_person!: String;

  @Column({ name: "feedback", length: 30, nullable: false })
  feedback!: String;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  mgnt_disc_pct!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  mgnt_disc_amt!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  service_charge_pct!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  return_service_charge!: number;

  @Column("decimal", { precision: 10, scale: 2, default: 0.0 })
  service_charge_amt!: number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  rating_points!: number;

  @Column({ type: "enum", enum: ["0", "1", "2"], default: "0" })
  order_from!: Number;

  @Column({ name: "order_status", nullable: false, default: 0 })
  order_status!: Number;

  @Column({ name: "order_bill_no", nullable: true, default: 0 })
  order_bill_no!: Number;

  @Column({ name: "is_takeaway", nullable: true, default: 0 })
  is_takeaway!: String;

  @Column({ name: "table_id", nullable: true, default: 0 })
  table_id!: Number;

  @Column({ name: "card_machine", nullable: true, default: 0 })
  card_machine!: Number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  delivery_charge!: number;
}
