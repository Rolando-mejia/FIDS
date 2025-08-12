import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TranslationCache } from './translation-cache.entity';
import { Language } from '../common/enums';

export interface ITranslationProvider {
  translate(text: string, targetLang: Language, sourceLang?: Language): Promise<string>;
}

@Injectable()
export class MockTranslationProvider implements ITranslationProvider {
  private logger = new Logger('MockTranslationProvider');

  async translate(text: string, targetLang: Language, sourceLang: Language = Language.ES): Promise<string> {
    this.logger.log(`Mock translating "${text}" from ${sourceLang} to ${targetLang}`);
    
    // Simple mock translations for common flight terms
    const mockTranslations = {
      [Language.EN]: {
        'Salida': 'Departure',
        'Llegada': 'Arrival',
        'Retrasado': 'Delayed',
        'A tiempo': 'On Time',
        'Cancelado': 'Cancelled',
        'Embarcando': 'Boarding',
        'Puerta': 'Gate',
        'Cinta': 'Belt',
        'Terminal': 'Terminal',
      },
      [Language.DE]: {
        'Salida': 'Abflug',
        'Llegada': 'Ankunft',
        'Retrasado': 'Verspätet',
        'A tiempo': 'Pünktlich',
        'Cancelado': 'Storniert',
        'Embarcando': 'Einsteigen',
        'Puerta': 'Flugsteig',
        'Cinta': 'Gepäckband',
        'Terminal': 'Terminal',
      },
    };

    if (sourceLang === targetLang) {
      return text;
    }

    const translations = mockTranslations[targetLang];
    return translations?.[text] || `${text} [${targetLang}]`;
  }
}

@Injectable()
export class TranslationsService {
  private logger = new Logger('TranslationsService');
  private memoryCache = new Map<string, { text: string; expiresAt: Date }>();

  constructor(
    @InjectRepository(TranslationCache)
    private translationCacheRepository: Repository<TranslationCache>,
    private translationProvider: MockTranslationProvider,
  ) {}

  async translate(
    text: string,
    targetLang: Language,
    sourceLang: Language = Language.ES,
    useCache: boolean = true,
  ): Promise<string> {
    if (sourceLang === targetLang) {
      return text;
    }

    const cacheKey = this.generateCacheKey(text, targetLang, sourceLang);

    // Check memory cache first
    if (useCache && this.memoryCache.has(cacheKey)) {
      const cached = this.memoryCache.get(cacheKey)!;
      if (cached.expiresAt > new Date()) {
        return cached.text;
      }
      this.memoryCache.delete(cacheKey);
    }

    // Check database cache
    if (useCache) {
      const cached = await this.translationCacheRepository.findOne({
        where: { key: cacheKey, lang: targetLang },
      });

      if (cached && (!cached.expiresAt || cached.expiresAt > new Date())) {
        // Update memory cache
        this.memoryCache.set(cacheKey, {
          text: cached.text,
          expiresAt: cached.expiresAt || new Date(Date.now() + 24 * 60 * 60 * 1000),
        });

        // Update usage count
        cached.usageCount += 1;
        await this.translationCacheRepository.save(cached);

        return cached.text;
      }
    }

    // Translate using provider
    try {
      const translatedText = await this.translationProvider.translate(text, targetLang, sourceLang);

      // Cache the result
      if (useCache) {
        await this.cacheTranslation(cacheKey, targetLang, translatedText);
      }

      return translatedText;
    } catch (error) {
      this.logger.error(`Translation failed: ${error.message}`);
      
      // Fallback to original text with language indicator
      return `${text} [${targetLang}]`;
    }
  }

  async translateBatch(
    texts: string[],
    targetLang: Language,
    sourceLang: Language = Language.ES,
  ): Promise<{ [key: string]: string }> {
    const results: { [key: string]: string } = {};

    for (const text of texts) {
      results[text] = await this.translate(text, targetLang, sourceLang);
    }

    return results;
  }

  async preloadCommonTranslations(): Promise<void> {
    const commonTexts = [
      'Salida',
      'Llegada',
      'Retrasado',
      'A tiempo',
      'Cancelado',
      'Embarcando',
      'Puerta',
      'Cinta',
      'Terminal',
      'Vuelo',
      'Aerolínea',
      'Destino',
      'Origen',
    ];

    const languages = [Language.EN, Language.DE];

    for (const lang of languages) {
      for (const text of commonTexts) {
        await this.translate(text, lang, Language.ES, true);
      }
    }

    this.logger.log('Common translations preloaded');
  }

  private generateCacheKey(text: string, targetLang: Language, sourceLang: Language): string {
    // Create a deterministic key
    return `${sourceLang}-${targetLang}-${Buffer.from(text).toString('base64')}`;
  }

  private async cacheTranslation(key: string, lang: Language, text: string): Promise<void> {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Save to memory cache
    this.memoryCache.set(key, { text, expiresAt });

    // Save to database cache
    const cached = this.translationCacheRepository.create({
      key,
      lang,
      text,
      provider: 'mock',
      expiresAt,
      usageCount: 1,
    });

    try {
      await this.translationCacheRepository.save(cached);
    } catch (error) {
      // Ignore duplicate key errors
      if (!error.message.includes('Duplicate entry')) {
        this.logger.error(`Failed to cache translation: ${error.message}`);
      }
    }
  }

  async clearExpiredCache(): Promise<void> {
    await this.translationCacheRepository
      .createQueryBuilder()
      .delete()
      .where('expiresAt < :now', { now: new Date() })
      .execute();

    // Clear memory cache
    const now = new Date();
    for (const [key, value] of this.memoryCache.entries()) {
      if (value.expiresAt <= now) {
        this.memoryCache.delete(key);
      }
    }

    this.logger.log('Expired translations cleared');
  }
}
