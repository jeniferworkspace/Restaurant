/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_role_menumapping extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  role_id!: Number;

  @Column()
  menu_id!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_enabled!: Number;

  @Column({ name: "path", nullable: true })
  path!: String;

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
