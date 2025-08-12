import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ScreensService } from './screens.service';

@ApiTags('Screens')
@Controller('screens')
export class ScreensController {
  constructor(private readonly screensService: ScreensService) {}

  @Get('public')
  @ApiOperation({ summary: 'Get public screen data for displays' })
  @ApiQuery({ name: 'screenId', required: true, description: 'Screen ID' })
  @ApiQuery({ name: 'lang', required: false, description: 'Language code (es, en, de)' })
  @ApiResponse({
    status: 200,
    description: 'Screen data retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        screen: { type: 'object' },
        flights: { type: 'array' },
        messages: { type: 'array' },
        currentLanguage: { type: 'string' },
        config: { type: 'object' },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Screen not found or inactive' })
  async getPublicData(
    @Query('screenId') screenId: number,
    @Query('lang') language?: string,
  ) {
    return this.screensService.getPublicScreenData(+screenId, language);
  }

  @Get()
  @ApiOperation({ summary: 'Get all screens (admin)' })
  @ApiResponse({ status: 200, description: 'Screens retrieved successfully' })
  async findAll() {
    return this.screensService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get screen by ID' })
  @ApiResponse({ status: 200, description: 'Screen retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Screen not found' })
  async findOne(@Param('id') id: string) {
    return this.screensService.findOne(+id);
  }
}
