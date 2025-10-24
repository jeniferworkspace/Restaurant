/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_business extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  business_name!: String;

  @Column({ nullable: true })
  display_as!: String;

  @Column()
  business_owner!: String;

  @Column({ nullable: true })
  mobile!: String;

  @Column()
  email!: String;

  @Column({ nullable: true })
  description!: String;

  @Column()
  b_t_id!: Number;

  @Column({ nullable: true })
  business_store!: String;

  @Column({ nullable: true, type: "mediumtext" })
  business_img!: string;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_active!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_restro_bar!: Number;

  @Column({ type: "datetime", default: () => "now()" })
  c_ts!: Date;

  @Column({
    type: "timestamp",
    default: () => "now()",
    onUpdate: "CURRENT_TIMESTAMP()",
  })
  u_ts!: Date;
}
