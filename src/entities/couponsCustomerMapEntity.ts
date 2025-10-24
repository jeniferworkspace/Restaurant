import { BaseEntity, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ps_m_coupon_cust_mapping extends BaseEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  coupon_id!: Number;

  @Column()
  customer_id!: Number;

  @Column({ type: "enum", enum: ["0", "1"], default: "0" })
  status!: Number;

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
