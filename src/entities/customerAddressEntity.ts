/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>,  Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_customer_address_map extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  customer_id!: number;

  @Column({ nullable: false, length: 250 })
  address!: String;

  @Column({ nullable: false, length: 50 })
  state!: String;

  @Column({ nullable: false, length: 50 })
  city!: String;

  @Column({ nullable: false, length: 15 })
  postcode!: String;

  @Column({ nullable: false, length: 50 })
  country!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  is_primary!: Number;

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
