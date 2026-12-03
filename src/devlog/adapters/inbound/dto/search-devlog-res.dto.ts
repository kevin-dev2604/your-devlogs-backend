import { Expose } from "class-transformer"

export class SearchDevlogLine {
  @Expose()
  public readonly devlogId!: number;

  @Expose()
  public readonly publicId?: string;

  @Expose()
  public readonly isPublished!: boolean;

  @Expose()
  public readonly username!: string;

  @Expose()
  public readonly picture?: string;

  @Expose()
  public readonly title!: string;

  @Expose()
  public readonly subTitle?: string;

  @Expose()
  public readonly categoryLabel?: string;

  @Expose()
  public readonly tags?: string[];

  @Expose()
  public readonly readCnt!: number;

  @Expose()
  public readonly createdAt!: Date;

  @Expose()
  public readonly updatedAt!: Date;
}

export class SearchDevlogResDto {
  constructor(
    public readonly size: number,
    public readonly page: number,
    public readonly totalElements: number,
    public readonly totalPages: number,
    public readonly list: SearchDevlogLine[],
  ) { }
}