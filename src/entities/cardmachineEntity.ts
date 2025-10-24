/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_card_machine extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  ip_name!: String;

  @Column()
  port!: String;

  @Column({ nullable: true })
  pair_id!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_active!: Number;

  @Column({ type: "datetime", default: () => "now()" })
  created_dt!: Date;

  @Column()
  outlet_id!: Number;

  @Column()
  business_id!: Number;

  @Column()
  machine_id!: Number;

  @Column({
    type: "timestamp",
    default: () => "now()",
    onUpdate: "CURRENT_TIMESTAMP()",
  })
  updated_dt!: Date;
}
