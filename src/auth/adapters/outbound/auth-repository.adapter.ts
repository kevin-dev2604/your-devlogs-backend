import { Inject, Injectable } from "@nestjs/common";
import { AuthRepositoryPort } from "../../ports/outbound/auth-repository.port";
import { JwtService } from "@nestjs/jwt";
import { TokenInfoDto } from "../inbound/dto/token-info.dto";
import { REDIS_CLIENT } from "../../../common/infrastructure/redis/redis.module";
import Redis from "ioredis";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class AuthRepositoryAdapter implements AuthRepositoryPort {
  private redisKeyHead: string;

  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private configService: ConfigService,
    private jwtService: JwtService
  ) { 
    this.redisKeyHead = this.configService.get<string>('redis.keyHead')!;
  }

  async generateToken(userId: number, existsRefreshToken?: string): Promise<TokenInfoDto> {
    const payload = { userId };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.accessSecret'),
        expiresIn: Number(this.configService.get<number>('jwt.accessTokenExpiresIn')),
      }),
      existsRefreshToken || this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: Number(this.configService.get<number>('jwt.refreshTokenExpiresIn')),
      })
    ]);

    return new TokenInfoDto(accessToken, refreshToken);
  }

  async saveRefreshToken(userId: number, token: string): Promise<void> {
    const key = `${this.redisKeyHead}:user:${userId}:refresh_token`;
    await this.redis.set(key, token, 'EX', Number(this.configService.get<number>('jwt.refreshTokenExpiresIn')));
  }

  async getRefreshToken(userId: number): Promise<string | null> {
    const key = `${this.redisKeyHead}:user:${userId}:refresh_token`;
    return await this.redis.get(key);
  }

  async removeRefreshToken(userId: number): Promise<void> {
    const key = `${this.redisKeyHead}:user:${userId}:refresh_token`;
    await this.redis.del(key);
  }

}