import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScreensService } from './screens.service';
import { ScreensController } from './screens.controller';
import { Screen } from './screen.entity';
import { ScreenProfile } from './screen-profile.entity';
import { FlightsModule } from '../flights/flights.module';
import { MessagesModule } from '../messages/messages.module';
import { TranslationsModule } from '../translations/translations.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Screen, ScreenProfile]),
    FlightsModule,
    MessagesModule,
    TranslationsModule,
  ],
  controllers: [ScreensController],
  providers: [ScreensService],
  exports: [ScreensService],
})
export class ScreensModule {}
