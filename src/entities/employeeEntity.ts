/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_employee extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  email!: String;

  @Column()
  first_name!: String;

  @Column({ nullable: true })
  last_name!: String;

  @Column({ nullable: false })
  emp_id!: String;

  @Column({ nullable: true })
  mobile!: String;

  @Column({ nullable: true, type: "mediumtext" })
  profile_img!: String;

  @Column({ nullable: true, type: "mediumtext" })
  id_proof!: String;

  @Column({ nullable: true, type: "date" })
  dob!: Date;

  @Column({ nullable: true, type: "date" })
  joining_date!: Date;

  @Column({ nullable: true, type: "date" })
  leaving_date!: Date;

  @Column({ nullable: true })
  address!: String;

  @Column()
  emp_t_id!: Number;

  @Column()
  payment_by!: String;

  @Column()
  role_id!: Number;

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
