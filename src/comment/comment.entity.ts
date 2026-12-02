import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserInfoEntity } from "../auth/adapters/outbound/orm/user-info-orm.entity";
import { DevlogEntity } from "../devlog/adapters/outbound/persistence/devlog.entity";

@Entity('comments')
export class Comment {
  @PrimaryGeneratedColumn()
  commentId!: number;

  @Column()
  userId!: number; // 👈 이 속성을 추가합니다!

  @ManyToOne(() => UserInfoEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' }) // DB 테이블 상의 외래키 컬럼 이름 지정
  user!: UserInfoEntity;

  @Column()
  devlogId!: number;

  @ManyToOne(() => DevlogEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'devlog_id' }) // DB 테이블 상의 외래키 컬럼 이름 지정
  devlog!: DevlogEntity;

  @Column()
  body?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}


// export interface CommentProps {
//   commentId?: number;
//   userId: number;
//   devlogId: number;
//   body: string;
//   createdAt?: Date;
//   updatedAt?: Date;
// }

// export class Comment {
//   public readonly commentId?: number;
//   public readonly userId: number;
//   public readonly devlogId: number;

//   private _body?: string;

//   public readonly createdAt?: Date;
//   public readonly updatedAt?: Date;

//   constructor(props: CommentProps) {
//     this.commentId = props.commentId;
//     this.userId = props.userId;
//     this.devlogId = props.devlogId;
//     this._body = props.body;
//     this.createdAt = props.createdAt;
//     this.updatedAt = props.updatedAt;
//   }

//   static create(props: Omit<CommentProps, 'commentId'>): Comment {
//     return new Comment({
//       commentId: undefined,
//       ...props
//     });
//   }

//   static reconstitute(props: CommentProps): Comment {
//     return new Comment(props);
//   }
// }