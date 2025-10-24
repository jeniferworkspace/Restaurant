/* Copyright (C) efficientworks.co.uk - All Rights Reserved
 * Unauthorized copying of this file, via any medium is strictly prohibited
 * Proprietary and confidential
 * Written by Jose <josephvijayakumar.j@gmail.com>, Auto Generated Code August 2021
 */
import {
  BaseEntity,
  Column,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";
import * as bcrypt from "bcryptjs";

@Entity()
@Unique(["email"])
export class ps_m_users extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  email!: String;

  @Column()
  first_name!: String;

  @Column({ nullable: true })
  last_name!: String;

  @Column()
  password!: string;

  @Column({ default: "12345" })
  pin!: string;

  @Column({ nullable: true })
  mobile!: String;

  @Column({ nullable: true })
  address!: String;

  @Column({ nullable: true, type: "mediumtext" })
  profile_img!: String;

  @Column()
  role_id!: Number;

  @Column()
  outlet_id!: Number;

  @Column()
  business_id!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_active!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  allow_billing!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  is_business_admin!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  is_accepted!: Number;

  @Column({ type: "datetime", default: () => "now()" })
  c_ts!: Date;

  @Column({
    type: "timestamp",
    default: () => "now()",
    onUpdate: "CURRENT_TIMESTAMP()",
  })
  u_ts!: Date;

  @Column({ nullable: false, default: "outlet" })
  user_from!: String;

  hashPassword() {
    this.password = bcrypt.hashSync(this.password, 8);
  }

  checkIfUnencryptedPasswordIsValid(unencryptedPassword: string) {
    return bcrypt.compareSync(unencryptedPassword, this.password);
  }
}
