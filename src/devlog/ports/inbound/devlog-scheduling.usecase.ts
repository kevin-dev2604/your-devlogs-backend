
export abstract class DevlogSchedulingUseCase {
  abstract refreshTagTrend({ hours }: { hours: number }): Promise<void>;
}