/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>,  Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_product_review extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  poduct_id!: number;

  @Column()
  customer_id!: number;

  @Column({ name: "comment", length: 100, nullable: false })
  comment!: String;

  @Column("decimal", { precision: 7, scale: 2, default: 0.0 })
  rating_point!: number;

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
