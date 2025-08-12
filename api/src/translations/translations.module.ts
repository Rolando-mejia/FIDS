import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TranslationsService } from './translations.service';
import { MockTranslationProvider } from './translations.service';
import { TranslationCache } from './translation-cache.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TranslationCache])],
  providers: [TranslationsService, MockTranslationProvider],
  exports: [TranslationsService],
})
export class TranslationsModule {}
