
export class CreateDevlogReqDto {
  public readonly title!: string;
  public readonly subTitle?: string;
  public readonly contents?: string;
  public readonly categoryId?: number;
  public readonly tags?: string[];
  public readonly fileIds?: number[];
}