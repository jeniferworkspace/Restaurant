import {
  BaseEntity,
  Column,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";

@Entity()
export class ps_m_day_closer extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: "biller_id", nullable: false, default: 0 })
  biller_id!: Number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  open_cash!: Number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  payins!: number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  payouts!: number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  cash!: number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  card!: number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  tips!: number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  total!: number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  available_cash!: number;

  @Column("decimal", { precision: 8, scale: 2, default: 0.0 })
  overage_shartage!: number;

  @Column()
  outlet_id!: Number;

  @Column()
  business_id!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "1" })
  is_active!: Number;

  @Column({ type: "datetime", default: () => "now()" })
  c_ts!: Date;

  @Column({ nullable: true, type: "date" })
  date!: Date;

  @Column({
    type: "timestamp",
    default: () => "now()",
    onUpdate: "CURRENT_TIMESTAMP()",
  })
  u_ts!: Date;

  @Column({ name: "terminal_id", nullable: false, default: 0 })
  terminal_id!: Number;
}
