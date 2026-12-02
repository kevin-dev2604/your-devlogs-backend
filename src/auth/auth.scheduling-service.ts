import { Injectable } from "@nestjs/common";
import { AuthSchedulingUseCase } from "./ports/inbound/auth.scheduling-usecase";
import { UserInfoRepositoryPort } from "./ports/outbound/user-info-repository.port";

@Injectable()
export class AuthSchedulingService implements AuthSchedulingUseCase {
  constructor(
    private readonly userRepositoryPort: UserInfoRepositoryPort
  ) { }

  async deleteAllDeactivatedUser(): Promise<void> {
    await this.userRepositoryPort.deleteAllDeactivatedUser();
  }
}