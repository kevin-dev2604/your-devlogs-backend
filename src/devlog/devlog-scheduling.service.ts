import { Injectable } from "@nestjs/common";
import { DevlogSchedulingUseCase } from "./ports/inbound/devlog-scheduling.usecase";
import { DevlogStorePort } from "./ports/outbound/devlog-store.port";

@Injectable()
export class DevlogSchedulingService implements DevlogSchedulingUseCase {
  constructor(
    private readonly devlogStorePort: DevlogStorePort
  ) { }

  async refreshTagTrend({ hours }: { hours: number }): Promise<void> {
    await this.devlogStorePort.rebuildWindow(hours, new Date());
  }
}