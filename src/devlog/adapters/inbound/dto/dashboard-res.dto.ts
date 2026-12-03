import { SearchDevlogLine } from "./search-devlog-res.dto";

export class DashBoardResult {
  constructor(
    public readonly recentDevlogs?: SearchDevlogLine[],
    public readonly havingMostCommentsDevlogs?: SearchDevlogLine[],
    public readonly mostReadDevlogs?: SearchDevlogLine[],
  ) { }

  static from() {

  }
}

