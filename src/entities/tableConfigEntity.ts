/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_table_configuration extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  table_name!: String;

  @Column()
  seating_capacity!: number;

  @Column()
  waiter_name!: String;

  @Column()
  area!: number;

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

  @Column()
  status!: String;

  @Column({ default: 0 })
  order_id!: number;

  @Column({ default: 0 })
  is_ac!: number;
}
