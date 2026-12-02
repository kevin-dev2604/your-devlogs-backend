import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('login_history')
export class LoginHistoryEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  loginId!: string;

  @Column()
  isSuccess!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @Column()
  createdBy!: number;
}