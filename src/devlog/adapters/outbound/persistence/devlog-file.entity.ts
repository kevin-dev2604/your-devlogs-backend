import { CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { DevlogEntity } from "./devlog.entity";

@Entity('devlog_files')
export class DevlogFileEntity {
  @PrimaryColumn({ name: "devlog_id", type: 'bigint' })
  devlogId!: number;

  @PrimaryColumn({ name: "file_id", type: 'bigint' })
  fileId!: number;

  @ManyToOne(() => DevlogEntity, (devlog) => devlog.files, { onDelete: 'CASCADE', orphanedRowAction: 'delete' })
  @JoinColumn({ name: 'devlog_id' })
  devlog!: DevlogEntity;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

}