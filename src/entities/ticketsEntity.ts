/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_tickets extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: String;

  @Column({ nullable: true, type: "text" })
  description!: String;

  @Column({ nullable: true, type: "varchar" })
  comments!: String;

  @Column()
  screen_name!: String;

  @Column()
  assigned_to!: Number;

  @Column()
  created_by!: Number;

  @Column()
  status!: String;

  @Column()
  priority!: String;

  @Column()
  serverity!: String;

  @Column({ nullable: true, type: "mediumtext" })
  profile_img!: String;

  @Column({ nullable: false, type: "varchar" })
  file_name!: String;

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
