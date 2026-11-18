import { IsNotEmpty } from "class-validator";

export class UploadFileInfoDto {
  @IsNotEmpty()
  public readonly path!: string;
  public readonly fileSize?: number;

  constructor(path: string, fileSize?: number) {
    this.path = path;
    this.fileSize = fileSize;
  }
}