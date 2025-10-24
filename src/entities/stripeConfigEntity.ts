/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_stripe_configuration extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: "publishable_key", length: 500, nullable: true })
  publishable_key!: String;

  @Column({ name: "secret_key", length: 500, nullable: true })
  secret_key!: String;

  @Column({ name: "email", length: 100, nullable: false })
  email!: String;

  @Column({ name: "password", length: 60, nullable: false })
  password!: String;

  @Column()
  outlet_id!: Number;

  @Column()
  business_id!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_active!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_accept!: Number;

  @Column({ type: "datetime", default: () => "now()" })
  c_ts!: Date;

  @Column({
    type: "timestamp",
    default: () => "now()",
    onUpdate: "CURRENT_TIMESTAMP()",
  })
  u_ts!: Date;
}
