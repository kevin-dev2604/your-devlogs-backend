import { CreateDevlogReqDto } from "../../adapters/inbound/dto/create-devlog-req.dto";
import { ReadDevlogResDto } from "../../adapters/inbound/dto/read-devlog-res.dto";
import { SearchDevlogReqDto } from "../../adapters/inbound/dto/search-devlog-req.dto";
import { SearchDevlogLine, SearchDevlogResDto } from "../../adapters/inbound/dto/search-devlog-res.dto";
import { TagKeywordCounts } from "../../adapters/inbound/dto/tag-keyword-counts.dto";
import { UpdateDevlogReqDto } from "../../adapters/inbound/dto/update-devlog-req.dto";

export abstract class DevlogUseCase {
  // 기본 관리, 조회 및 검색 methods
  abstract createDevlog(userId: number, dto: CreateDevlogReqDto): Promise<number>;
  abstract updateDevlog(userId: number, devlogId: number, dto: UpdateDevlogReqDto): Promise<void>;
  abstract deleteDevlog(userId: number, devlogId: number): Promise<void>;
  abstract publishDevlog(userId: number, devlogId: number): Promise<void>;
  abstract cancelDevlog(userId: number, devlogId: number): Promise<void>;
  abstract searchDevlog(params: SearchDevlogReqDto, userId?: number): Promise<SearchDevlogResDto>;
  abstract readDevlog(devlogId: number, userId: number): Promise<ReadDevlogResDto>;
  abstract readPublicDevlog(publicId: string, userId?: number): Promise<ReadDevlogResDto>;

  // RSS 캐싱 및 생성
  abstract feedDevlog(publicId: string): Promise<string>;
  // 태그 키워드 Top 10 집계
  abstract getTop10(): Promise<TagKeywordCounts[]>;

  // dashboard use cases
  abstract findRecentDevlogs(userId: number): Promise<SearchDevlogLine[]>;
  abstract findHavingMostCommentsDevlogs(userId: number): Promise<SearchDevlogLine[]>;
  abstract findMostReadDevlogs(userId: number): Promise<SearchDevlogLine[]>;
}