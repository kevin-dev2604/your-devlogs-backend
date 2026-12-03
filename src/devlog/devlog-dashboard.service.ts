import { Injectable, Logger } from "@nestjs/common";
import { DashBoardResult } from "./adapters/inbound/dto/dashboard-res.dto";
import { DevlogDashboardUseCase } from "./ports/inbound/devlog-dashboard.usecase";
import { DevlogUseCase } from "./ports/inbound/devlog.usecase";

@Injectable()
export class DevlogDashboardService implements DevlogDashboardUseCase {
  private readonly logger = new Logger(DevlogDashboardService.name);

  constructor(
    private readonly devlogUseCase: DevlogUseCase,
  ) { }

  async execute(userId: number): Promise<DashBoardResult> {
    const [recent, hasMostComments, mostRead] = await Promise.allSettled([
      this.devlogUseCase.findRecentDevlogs(userId),
      this.devlogUseCase.findHavingMostCommentsDevlogs(userId),
      this.devlogUseCase.findMostReadDevlogs(userId),
    ]);

    return new DashBoardResult(
      this.getSettledValue(recent),
      this.getSettledValue(hasMostComments),
      this.getSettledValue(mostRead),
    );
  }

  private getSettledValue<T>(section: PromiseSettledResult<T>): T | undefined {
    if (section.status === "fulfilled") {
      return section.value;
    } else {
      this.logger.error(section.reason);
      return undefined;
    }
  }

}