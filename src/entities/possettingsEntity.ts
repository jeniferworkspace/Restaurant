/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_possettings extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  transaction_name!: String;

  @Column("float", { precision: 5, scale: 2, default: "0.00" })
  amount!: number;

  @Column({ nullable: true })
  type!: String;

  @Column()
  outlet_id!: Number;

  @Column()
  business_id!: Number;

  @Column()
  biller_id!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_active!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  is_all_day!: Number;

  @Column({ type: "datetime", default: () => "now()" })
  c_ts!: Date;

  @Column({
    type: "timestamp",
    default: () => "now()",
    onUpdate: "CURRENT_TIMESTAMP()",
  })
  u_ts!: Date;

  @Column({ name: "terminal_id", nullable: false, default: 0 })
  terminal_id!: Number;
}
