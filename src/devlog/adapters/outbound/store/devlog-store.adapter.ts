import { Inject, Injectable } from "@nestjs/common";
import { DevlogStorePort } from "../../../ports/outbound/devlog-store.port";
import Redis from "ioredis";
import { REDIS_CLIENT } from "../../../../common/infrastructure/redis/redis.module";
import { Devlog } from "../../../domain/devlog.model";
import { ConfigService } from "@nestjs/config";
import { Feed } from 'feed';
import { TagKeywordCounts } from "../../inbound/dto/tag-keyword-counts.dto";

// 시간별 카운트 키 접두사. 예) keyword:count:hour:2026-10-29-14
const HOUR_PREFIX = 'keyword:count:hour:';
// 시간별 키는 25시간 뒤 자동 삭제 (메모리 무한 증가 방지)
const HOUR_TTL_SEC = 60 * 60 * 25;
const MAX_KEYWORD_LENGTH = 100;

@Injectable()
export class DevlogStoreAdapter implements DevlogStorePort {
  private redisKeyHead: string;

  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private configService: ConfigService,
  ) {
    this.redisKeyHead = this.configService.get<string>('redis.keyHead')!;
  }

  async onTagsAdded(tags: string[], at: Date): Promise<void> {
    if (!tags.length) return;

    for (let raw of tags) {
      const keyword = this.normalize(raw);

      if (keyword) {
        const hKey = this.hourKey(at);
        const results = await this.redis
          .multi()
          .zincrby(hKey, 1, keyword)
          .expire(hKey, HOUR_TTL_SEC)
          .exec();

        if (!results) throw new Error("Redis transaction aborted");
        const [err, total] = results[0];
        if (err) throw err;
        // return Number(total);
      }
    }
  }

  async rebuildWindow(hours: number, now: Date): Promise<void> {
    const keys = Array.from({ length: hours }, (_, i) =>
      this.hourKey(new Date(now.getTime() - i * 3600_000))
    );
    // const weights: number[] = [];

    const out = `${this.redisKeyHead}:keyword:trending:${hours}h`;
    await this.redis.zunionstore(out, keys.length, ...keys);
  }

  async findTop(hours: number, limit: number): Promise<TagKeywordCounts[]> {
    const out = `${this.redisKeyHead}:keyword:trending:${hours}h`;
    const raw = await this.redis.zrevrange(out, 0, limit - 1, 'WITHSCORES');
    const result: TagKeywordCounts[] = [];

    for (let i = 0; i < raw.length; i += 2) {
      result.push(new TagKeywordCounts(raw[i], Number(raw[i + 1])));
    }

    return result;
  }

  async generateRss(devlog: Devlog): Promise<string> {
    const domainUrl = this.configService.get<string>('app.domain');
    const feed = new Feed({
      title: 'Your devlog',
      description: 'Log. Share. Grow.',
      id: domainUrl,
      link: domainUrl,
      language: 'ko',
      copyright: `©${new Date().getFullYear()} Your devlog`,
      updated: devlog.updatedAt ?? new Date(),
      feedLinks: { rss2: `${domainUrl}/rss.xml` }, // atom:link self
      author: { name: '홍길동', link: domainUrl },
    });

    feed.addItem({
      title: devlog.title,
      id: `${domainUrl}/devlog/public/${devlog.devlogId}/rss.xml`,
      link: `${domainUrl}/devlog/public/${devlog.devlogId}/rss.xml`,
      description: devlog.subTitle,
      content: devlog.contents,
      date: devlog.createdAt!
    });

    return feed.rss2();
  }

  async readRssCache(devlogId: number): Promise<string | null> {
    const key = `${this.redisKeyHead}:cache:rss:${devlogId}`;
    return await this.redis.get(key);
  }

  async saveRssCache(devlogId: number, feedStr: string): Promise<void> {
    const key = `${this.redisKeyHead}:cache:rss:${devlogId}`;
    await this.redis.set(key, feedStr, 'EX', Number(this.configService.get<number>('rss.cacheExpiresIn')));
  }

  /** 공백/대소문자를 정리해서 같은 키워드가 다른 키로 쪼개지지 않게 한다. */
  private normalize(raw: string): string | undefined {
    const keyword = raw.trim().toLowerCase().replace(/\s+/g, " ");
    if (!keyword || keyword.length > MAX_KEYWORD_LENGTH) return undefined;
    return keyword;
  }

  /** UTC 기준 시간 버킷 키. */
  private hourKey(date: Date = new Date()): string {
    // "2026-10-29T14:05:00.000Z" -> "2026-10-29-14"
    return this.redisKeyHead + ":" + HOUR_PREFIX + date.toISOString().slice(0, 13).replace("T", "-");
  }
}