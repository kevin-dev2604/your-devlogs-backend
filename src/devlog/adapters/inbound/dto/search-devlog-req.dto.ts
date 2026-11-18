type searchTarget = "TITLE" | "SUBTITLE" | "CONTENTS" | "TAG" | "CATEGORY";

export class SearchDevlogReqDto {
  public readonly size!: number | 20;
  public readonly page!: number;
  public readonly target!: searchTarget;
  public readonly keyword?: string;
}