import { SearchDevlogReqDto } from "../../adapters/inbound/dto/search-devlog-req.dto";
import { SearchDevlogLine, SearchDevlogResDto } from "../../adapters/inbound/dto/search-devlog-res.dto";
import { Devlog } from "../../domain/devlog.model";

export abstract class DevlogRepositoryPort {
  abstract save(devlog: Devlog): Promise<number>;
  abstract delete(devlogId: number): Promise<void>;
  abstract findOne(devlogId: number): Promise<Devlog | undefined>;
  abstract findOneByPublicId(publicId: string, userId?: number): Promise<Devlog | undefined>;
  abstract searchUserDevlog(params: SearchDevlogReqDto, userId: number): Promise<SearchDevlogResDto>;
  abstract searchPublished(params: SearchDevlogReqDto): Promise<SearchDevlogResDto>;

  //dashboard functions
  abstract findRecentDevlogs(userId: number): Promise<SearchDevlogLine[]>;
  abstract findHavingMostCommentsDevlogs(userId: number): Promise<SearchDevlogLine[]>;
  abstract findMostReadDevlogs(userId: number): Promise<SearchDevlogLine[]>;
}