import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity('file_uploads')
export class FileUploadEntity {
  @PrimaryGeneratedColumn()
  fileId!: number;

  @Column()
  fileName!: string;

  @Column()
  fileSize!: number;

  @Column()
  fileStoragePath!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @Column()
  createdBy!: number;
}