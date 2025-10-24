import {
  BaseEntity,
  Column,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";

@Entity()
export class ps_m_menu_schedule extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: "name", length: 100, nullable: false })
  name!: String;

  @Column({ nullable: true, length: 100 })
  type!: String;

  @Column({ name: "available_days", length: 500, nullable: true })
  available_days!: String;

  @Column({ name: "timing", length: 300, nullable: true })
  timing!: String;

  @Column({ name: "available_data", length: 300, nullable: true })
  available_data!: String;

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
