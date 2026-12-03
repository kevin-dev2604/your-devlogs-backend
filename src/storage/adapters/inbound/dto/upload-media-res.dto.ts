import { IsNotEmpty } from "class-validator";

export class UploadMediaResDto {
  @IsNotEmpty()
  public readonly path!: string;
  public readonly url!: string;

  constructor(path: string, url: string) {
    this.path = path;
    this.url = url;
  }
}