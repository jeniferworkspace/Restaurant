/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_category extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  cat_name!: String;

  @Column({ nullable: true, type: "mediumtext" })
  cat_image!: String;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_pos_on!: Number;

  @Column({ nullable: true, length: 50 })
  tag!: String;

  @Column()
  outlet_id!: Number;

  @Column()
  business_id!: Number;

  @Column()
  repository_id!: Number;

  @Column({ name: "parent_id", nullable: false, default: 0 })
  parent_id!: Number;

  @Column({ nullable: true, length: 50 })
  color_code!: String;

  @Column({ name: "order_align", nullable: false, default: 0 })
  order_align!: Number;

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
