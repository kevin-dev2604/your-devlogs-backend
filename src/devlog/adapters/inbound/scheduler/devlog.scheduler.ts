import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from '@nestjs/schedule';
import { DevlogSchedulingUseCase } from "../../../ports/inbound/devlog-scheduling.usecase";

@Injectable()
export class DevlogScheduler {
  private readonly logger = new Logger(DevlogScheduler.name);
  private running = false;

  constructor(
    private readonly devlogSchedulingUseCase: DevlogSchedulingUseCase
  ) { }

  @Cron(CronExpression.EVERY_MINUTE, { name: 'refresh-tag-trend' })
  async refreshTagTrend() {
    if (this.running) return;
    this.running = true;

    try {
      await this.devlogSchedulingUseCase.refreshTagTrend({ hours: 24 });

    } catch (e) {
      this.logger.error('refresh tag trend failed', e instanceof Error ? e.stack : e);
    } finally {
      this.running = false;
    }
  }




}