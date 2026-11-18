import { TagKeywordCounts } from "../../adapters/inbound/dto/tag-keyword-counts.dto";
import { Devlog } from "../../domain/devlog.model";

export abstract class DevlogStorePort {
  abstract onTagsAdded(tags: string[], at: Date): Promise<void>;
  abstract rebuildWindow(hours: number, now: Date): Promise<void>;
  abstract findTop(hours: number, limit: number): Promise<TagKeywordCounts[]>;

  abstract generateRss(devlog: Devlog): Promise<string>;
  abstract readRssCache(devlogId: number): Promise<string | null>;
  abstract saveRssCache(devlogId: number, feedStr: string): Promise<void>;
}