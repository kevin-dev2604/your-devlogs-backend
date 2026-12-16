import { Feed } from 'feed';
import { CommentResponseDto } from '../../comment/dto/comment-response.dto';

export interface DevlogProps {
  devlogId?: number;
  userId: number;
  publicId: string;
  title: string;
  categoryId?: number;
  subTitle?: string;
  contents?: string;
  isPublished?: boolean;
  tags?: string[];
  fileIds?: number[];
  comments?: CommentResponseDto[];
  createdAt?: Date;
  updatedAt?: Date;
}

export class Devlog {
  public readonly devlogId?: number;
  public readonly userId: number;

  private _publicId: string;
  private _title: string;
  private _categoryId?: number;
  private _subTitle?: string;
  private _contents?: string;
  private _isPublished: boolean;
  private _tags: string[];
  private _fileIds: number[];

  public readonly comments: CommentResponseDto[];

  public readonly createdAt?: Date;
  public readonly updatedAt?: Date;

  constructor(props: DevlogProps) {
    this.devlogId = props.devlogId;
    this.userId = props.userId;
    this._publicId = props.publicId;
    this._title = props.title;
    this._categoryId = props.categoryId;
    this._subTitle = props.subTitle;
    this._contents = props.contents;
    this._isPublished = props.isPublished || false;
    this._tags = props.tags || [];
    this._fileIds = props.fileIds || [];
    this.comments = props.comments || [];
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  static create(props: Omit<DevlogProps, 'devlogId'>): Devlog {
    return new Devlog({
      devlogId: undefined,
      ...props
    });
  }

  static reconstitute(props: DevlogProps): Devlog {
    return new Devlog(props);
  }

  toProps(): DevlogProps {
    return {
      devlogId: this.devlogId,
      userId: this.userId,
      publicId: this.publicId,
      title: this.title,
      categoryId: this.categoryId,
      subTitle: this.subTitle,
      contents: this.contents,
      tags: this.tags!,
      isPublished: this.isPublished,
      comments: this.comments,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  // getters
  get title(): string {
    return this._title;
  }

  get categoryId(): number | undefined {
    return this._categoryId;
  }

  get subTitle(): string | undefined {
    return this._subTitle;
  }

  get contents(): string | undefined {
    return this._contents;
  }

  get isPublished(): boolean | undefined {
    return this._isPublished;
  }

  get tags(): string[] {
    return this._tags || [];
  }

  get fileIds(): number[] {
    return this._fileIds || [];
  }

  get publicId(): string {
    return this._publicId;
  }

  // modifier methods
  modify(title: string, categoryId?: number, subTitle?: string, contents?: string, tags?: string[], fileIds?: number[]): void {
    this._title = title;
    this._categoryId = categoryId;
    this._subTitle = subTitle;
    this._contents = contents;
    this._tags = tags || [];
    this._fileIds = fileIds || [];
  }

  changePublish(isPublished: boolean): void {
    this._isPublished = isPublished;
  }

  feed(domainUrl: string): string {
    const feed = new Feed({
      title: 'Your devlog',
      description: 'Log. Share. Grow.',
      id: domainUrl,
      link: domainUrl,
      language: 'ko',
      copyright: `© ${new Date().getFullYear()} Your devlog`,
      updated: this.updatedAt ?? new Date(),
      feedLinks: { rss2: `${domainUrl}/rss.xml` }, // atom:link self
      author: { name: '홍길동', link: domainUrl },
    });

    feed.addItem({
      title: this.title,
      id: `${domainUrl}/devlog/public/${this.devlogId}`,
      link: `${domainUrl}/devlog/public/${this.devlogId}`,
      description: this.subTitle,
      content: this.contents,
      date: this.createdAt!
    });

    return feed.rss2();
  }

}