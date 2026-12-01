import { Inject, Injectable } from '@nestjs/common';
import { HealthIndicatorService } from '@nestjs/terminus';
import Redis from 'ioredis';

// 프로젝트에서 쓰는 Redis 클라이언트 주입 토큰으로 바꿔주세요
export const REDIS_CLIENT = 'REDIS_CLIENT';

@Injectable()
export class RedisHealthIndicator {
  constructor(
    private readonly healthIndicatorService: HealthIndicatorService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) { }

  async isHealthy(key: string, timeoutMs = 1000) {
    const indicator = this.healthIndicatorService.check(key);

    let timer: NodeJS.Timeout | undefined;
    try {
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Redis ping timeout (${timeoutMs}ms)`)),
          timeoutMs,
        );
      });

      const result = await Promise.race([this.redis.ping(), timeout]);

      return result === 'PONG'
        ? indicator.up()
        : indicator.down({ message: `Unexpected response: ${result}` });

    } catch (e) {
      return indicator.down({
        message: e instanceof Error ? e.message : 'Redis ping failed',
      });
    } finally {
      clearTimeout(timer);
    }
  }
}