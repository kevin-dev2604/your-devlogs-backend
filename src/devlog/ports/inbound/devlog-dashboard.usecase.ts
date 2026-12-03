import { DashBoardResult } from "../../adapters/inbound/dto/dashboard-res.dto";

export abstract class DevlogDashboardUseCase {
  abstract execute(userId: number): Promise<DashBoardResult>;
}