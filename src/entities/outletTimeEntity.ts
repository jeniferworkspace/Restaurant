/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_outlettime extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  day_name!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  is_leave!: Number;

  @Column({ type: "time", default: "00:00:00" })
  open_time!: String;

  @Column({ type: "time", default: "00:00:00" })
  close_time!: String;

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
