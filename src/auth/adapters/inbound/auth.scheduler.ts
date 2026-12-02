import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from '@nestjs/schedule';
import { AuthSchedulingUseCase } from "../../ports/inbound/auth.scheduling-usecase";

@Injectable()
export class AuthScheduler {
  private readonly logger = new Logger(AuthScheduler.name);
  private running = false;

  constructor(
    private readonly authSchedulingUseCase: AuthSchedulingUseCase
  ) { }

  @Cron(CronExpression.EVERY_DAY_AT_1AM, { name: 'batch-deleted-user' })
  async batchDeletedUser() {
    if (this.running) return;
    this.running = true;

    try {
      await this.authSchedulingUseCase.deleteAllDeactivatedUser();
      this.logger.log('batch deleted user success');

    } catch (e) {
      this.logger.error('batch deleted user failed', e instanceof Error ? e.stack : e);
    } finally {
      this.running = false;
    }
  }




}