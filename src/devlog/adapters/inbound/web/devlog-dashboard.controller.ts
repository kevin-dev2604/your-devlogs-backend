import { Controller, Get, UseGuards } from "@nestjs/common";
import { GetUser } from "../../../../common/decorators/user.decorator";
import { JwtAccessGuard } from "../../../../auth/adapters/inbound/guards/jwt-access.guard";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { DevlogDashboardUseCase } from "../../../ports/inbound/devlog-dashboard.usecase";
import { DashBoardResult } from "../dto/dashboard-res.dto";

@ApiTags('Devlog Dashboard Data API') // Swagger UI에서 그룹핑할 태그명
@ApiBearerAuth('access-token')
@Controller('/devlog/dashboard')
export class DevlogDashboardController {
  constructor(
    private readonly devlogDashboardUseCase: DevlogDashboardUseCase,
  ) { }

  @Get('')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: 'Devlog 대시보드 데이터 조회', description: '유저의 Devlog 대시보드에 보일 데이터를 전부 전달합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  async getData(
    @GetUser() user: { userId: number },
  ): Promise<DashBoardResult> {
    console.debug(`userId: ${user.userId}`);
    return await this.devlogDashboardUseCase.execute(user.userId);
  }

}