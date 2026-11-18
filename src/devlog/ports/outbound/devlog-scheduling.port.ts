import { TagKeywordCounts } from "../../adapters/inbound/dto/tag-keyword-counts.dto";
import { Devlog } from "../../domain/devlog.model";

export abstract class DevlogSchedulingPort {
  abstract onTagsAdded(tags: string[]): Promise<void>;
  abstract refreshTagTrend(): Promise<void>;
  abstract getKeywordTop(hours: number, limit: number): Promise<string[]>;
}