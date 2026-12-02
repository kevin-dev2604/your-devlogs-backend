
export abstract class AuthSchedulingUseCase {
  abstract deleteAllDeactivatedUser(): Promise<void>;
}