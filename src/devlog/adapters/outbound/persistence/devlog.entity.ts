import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserInfoEntity } from "../../../../auth/adapters/outbound/orm/user-info-orm.entity";
import { Category } from "../../../../category/category.entity";
import { DevlogTagEntity } from "./devlog-tag.entity";
import { DevlogFileEntity } from "./devlog-file.entity";

@Entity('devlogs')
export class DevlogEntity {
  @PrimaryGeneratedColumn()
  devlogId!: number;

  @Column()
  userId!: number;

  @ManyToOne(() => UserInfoEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' }) // DB 테이블 상의 외래키 컬럼 이름 지정
  user!: UserInfoEntity;

  @Column()
  publicId!: string;

  @Column({ nullable: true })
  categoryId?: number;

  @ManyToOne(() => Category, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'category_id' }) // DB 테이블 상의 외래키 컬럼 이름 지정
  category?: Category;

  @Column()
  title!: string;

  @Column({ nullable: true })
  subTitle?: string;

  @Column({ nullable: true, type: 'text' })
  contents?: string;

  @Column()
  isPublished!: boolean;

  @Column({ default: 0 })
  readCnt!: number;

  @OneToMany(() => DevlogTagEntity, (devlogTags) => devlogTags.devlog, { cascade: ['insert', 'update'] })
  tags?: DevlogTagEntity[];

  @OneToMany(() => DevlogFileEntity, (devlogFiles) => devlogFiles.devlog, { cascade: ['insert', 'update'] })
  files?: DevlogFileEntity[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

}