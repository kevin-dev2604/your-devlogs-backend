import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserInfoEntity } from "../auth/adapters/outbound/orm/user-info-orm.entity";

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn()
  categoryId!: number;

  @Column()
  userId!: number; // 👈 이 속성을 추가합니다!

  @ManyToOne(() => UserInfoEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' }) // DB 테이블 상의 외래키 컬럼 이름 지정
  user!: UserInfoEntity;

  @Column({ nullable: true })
  parentCategoryId?: number; // 👈 이 속성을 추가합니다!

  @ManyToOne(() => Category, (category) => category.children, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parent_category_id' })
  parent?: Category;

  @OneToMany(() => Category, (category) => category.parent)
  children!: Category[];

  @Column()
  label!: string;

  @Column({ default: 1 })
  depth!: number;

  @Column()
  isUse!: boolean;

  @Column({ nullable: true })
  sortPath?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

}