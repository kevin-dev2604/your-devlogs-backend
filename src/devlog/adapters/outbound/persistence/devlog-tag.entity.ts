import { CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { DevlogEntity } from "./devlog.entity";

@Entity('devlog_tags')
export class DevlogTagEntity {
  @PrimaryColumn({ name: "devlog_id", type: 'bigint' })
  devlogId!: number;

  @PrimaryColumn({ name: "tag_name", type: 'varchar' })
  tagName!: string;

  @ManyToOne(() => DevlogEntity, (devlog) => devlog.tags, { onDelete: 'CASCADE', orphanedRowAction: 'delete' })
  @JoinColumn({ name: 'devlog_id' })
  devlog!: DevlogEntity;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

}