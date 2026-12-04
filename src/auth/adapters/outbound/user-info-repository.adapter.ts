import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from "@nestjs/common";
import { UserInfoRepositoryPort } from "../../ports/outbound/user-info-repository.port";
import { User } from "../../domain/user.model";
import { UserInfoEntity } from "./orm/user-info-orm.entity";
import { And, DataSource, FindOperator, IsNull, LessThan, MoreThanOrEqual, Not, QueryFailedError } from "typeorm";

@Injectable()
export class UserInfoRepositoryAdapter implements UserInfoRepositoryPort {
  constructor(
    private readonly dataSource: DataSource
  ) { }

  async createUser(user: User): Promise<void> {
    try {
      await this.dataSource.transaction(async (manager) => {
        const userInfoEntity = manager.create(UserInfoEntity, {
          loginId: user.loginId,
          loginPw: user.encodedPassword,
          username: user.usernameValue,
          provider: user.provider,
          email: user.emailValue,
          picture: user.pictureValue
        });

        await manager.save(userInfoEntity);
      });

    } catch (error) {
      console.error(error);

      if (error instanceof QueryFailedError) {
        if (error.driverError?.code === '23505' || (error as any).code === '23505') {
          throw new ConflictException('Existing username');
        } else {
          throw new InternalServerErrorException();
        }
      }
    }
  }

  async getUserInfo(loginIdStr: string): Promise<User> {
    const user: User | null = await this.findOne({ loginId: loginIdStr, provider: IsNull() });

    if (!user) {
      throw new NotFoundException(`User ${loginIdStr} is not found`);
    }

    return user!;
  }

  async getSocialUserInfo(email: string, provider: string): Promise<User | null> {
    return await this.findOne({ loginId: email, provider });
  }

  async getUserInfoByUserId(userId: number): Promise<User | null> {
    return await this.findOne({ userId });
  }

  async updateUserInfo(user: User): Promise<void> {
    try {
      await this.dataSource.transaction(async (manager) => {
        await manager.update(UserInfoEntity,
          { userId: user.userId! },
          {
            loginPw: user.encodedPassword,
            username: user.usernameValue,
            email: user.emailValue,
            picture: user.pictureValue
          }
        );
      });

    } catch (error) {
      console.error(error);

      if (error instanceof QueryFailedError) {
        if (error.driverError?.code === '23505' || (error as any).code === '23505') {
          throw new ConflictException('Existing username');
        } else {
          throw new InternalServerErrorException();
        }
      }
    }
  }

  async deactivateUser(user: User): Promise<void> {
    try {
      await this.dataSource.transaction(async (manager) => {
        await manager.softDelete(UserInfoEntity, user.userId);
      });

    } catch (error) {
      console.error(error);

      if (error instanceof QueryFailedError) {
        if (error.driverError?.code === '23505' || (error as any).code === '23505') {
          throw new ConflictException('Existing username');
        } else {
          throw new InternalServerErrorException();
        }
      }
      throw error; // 이게 빠져 있어서 다른 에러가 조용히 묻힘
    }
  }

  async reactivateUser(user: User): Promise<void> {
    console.debug();
    try {
      await this.dataSource.transaction(async (manager) => {
        await manager.restore(UserInfoEntity, user.userId);
      });

    } catch (error) {
      console.error(error);

      if (error instanceof QueryFailedError) {
        if (error.driverError?.code === '23505' || (error as any).code === '23505') {
          throw new ConflictException('Existing username');
        } else {
          throw new InternalServerErrorException();
        }
      }
      throw error; // 이게 빠져 있어서 다른 에러가 조용히 묻힘
    }
  }

  async deleteAllDeactivatedUser(): Promise<void> {
    try {
      await this.dataSource.transaction(async (manager) => {
        const targets = await manager.delete(UserInfoEntity, {
          deletedAt: And(Not(IsNull()), LessThan(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))),
        });
      });

    } catch (error) {
      console.error(error);

      if (error instanceof QueryFailedError) {
        if (error.driverError?.code === '23505' || (error as any).code === '23505') {
          throw new ConflictException('Existing username');
        } else {
          throw new InternalServerErrorException();
        }
      }
    }
  }

  private async findOne(where: any): Promise<User | null> {
    const entity = await this.dataSource.manager.findOne(UserInfoEntity, {
      where,
      withDeleted: true
    });

    if (!entity) return null;

    return new User({
      userId: entity!.userId,
      loginId: entity!.loginId,
      loginPw: entity!.loginPw,
      username: entity!.username,
      provider: entity!.provider,
      email: entity!.email,
      picture: entity!.picture,
      deletedAt: entity!.deletedAt,
      createdAt: entity!.createdAt,
      updatedAt: entity!.updatedAt
    });
  }

}