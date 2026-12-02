import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Category } from "../../../../category/category.entity";

@Entity('user_info')
export class UserInfoEntity {
  @PrimaryGeneratedColumn()
  userId!: number;

  @Column({ unique: true })
  loginId!: string;

  @Column()
  loginPw!: string;

  @Column()
  username!: string;

  @Column({ nullable: true })
  provider?: string;

  @Column({ nullable: true })
  email?: string;

  @Column({ nullable: true })
  picture?: string;

  @DeleteDateColumn()
  deletedAt?: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

}