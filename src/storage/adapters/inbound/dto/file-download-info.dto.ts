
export class FileDownloadInfoDto {
  public readonly fileName: string;
  public readonly fileSize: number;
  public readonly requestUrl: string;
  public readonly createdAt: Date;

  constructor(fileId: number, fileName: string, fileSize: number, createdAt: Date) {
    this.fileName = fileName;
    this.fileSize = fileSize;
    this.requestUrl = `/file/${fileId}/downloadUrl`;
    this.createdAt = createdAt;
  }
}