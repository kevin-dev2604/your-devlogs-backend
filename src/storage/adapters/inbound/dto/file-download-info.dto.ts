import { Expose } from "class-transformer";

export class FileDownloadInfoDto {
  @Expose()
  public readonly fileId: number;
  @Expose()
  public readonly fileName: string;
  @Expose()
  public readonly fileSize: number;
  @Expose()
  public readonly createdAt: Date;

  constructor(fileId: number, fileName: string, fileSize: number, createdAt: Date) {
    this.fileId = fileId;
    this.fileName = fileName;
    this.fileSize = fileSize;
    this.createdAt = createdAt;
  }
}