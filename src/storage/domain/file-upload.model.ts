interface FileUploadProps {
  fileId?: number;
  fileName: string;
  fileSize?: number;
  fileStoragePath: string;
  createdAt?: Date;
  createdBy: number;
}

export class FileUpload {
  public readonly fileId?: number;
  public readonly fileName: string;
  public readonly fileSize?: number;
  public readonly fileStoragePath: string;
  public readonly createdAt?: Date;
  public readonly createdBy: number;

  constructor(props: FileUploadProps) {
    this.fileId = props.fileId;
    this.fileName = props.fileName;
    this.fileSize = props.fileSize || 0;
    this.fileStoragePath = props.fileStoragePath;
    this.createdAt = props.createdAt;
    this.createdBy = props.createdBy;
  }
}