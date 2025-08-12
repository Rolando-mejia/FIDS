import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Screen } from './screen.entity';
import { ScreenProfile } from './screen-profile.entity';
import { FlightsService } from '../flights/flights.service';
import { MessagesService } from '../messages/messages.service';
import { TranslationsService } from '../translations/translations.service';

@Injectable()
export class ScreensService {
  constructor(
    @InjectRepository(Screen)
    private screenRepository: Repository<Screen>,
    @InjectRepository(ScreenProfile)
    private screenProfileRepository: Repository<ScreenProfile>,
    private flightsService: FlightsService,
    private messagesService: MessagesService,
    private translationsService: TranslationsService,
  ) {}

  async findAll(): Promise<Screen[]> {
    return this.screenRepository.find({
      relations: ['airport', 'profile'],
    });
  }

  async findOne(id: number): Promise<Screen> {
    const screen = await this.screenRepository.findOne({
      where: { id },
      relations: ['airport', 'profile'],
    });

    if (!screen) {
      throw new NotFoundException(`Screen with ID ${id} not found`);
    }

    return screen;
  }

  async getPublicScreenData(screenId: number, language?: string) {
    const screen = await this.findOne(screenId);
    
    if (!screen.isActive) {
      throw new NotFoundException('Screen is not active');
    }

    // Get flights based on screen profile filters
    let flights = await this.flightsService.findByAirport(
      screen.airportId,
      screen.profile.mode === 'all' ? undefined : screen.profile.mode,
    );

    // Apply profile filters if any
    if (screen.profile.filters) {
      // Apply additional filters from profile
      flights = this.applyProfileFilters(flights, screen.profile.filters);
    }

    // Get active messages for this screen
    const messages = await this.messagesService.findActiveByScreen(screenId);

    // Determine current language for rotation
    const currentLanguage = this.getCurrentRotationLanguage(screen.profile, language);

    // Translate content if needed
    if (currentLanguage && currentLanguage !== 'es') {
      // Translate flight-related content and messages
      // This is a simplified version - in reality you'd translate specific fields
    }

    return {
      screen: {
        id: screen.id,
        name: screen.name,
        profile: screen.profile,
      },
      flights,
      messages,
      currentLanguage,
      config: {
        rotationInterval: screen.profile.rotationIntervalSec,
        theme: screen.profile.theme,
        layout: screen.profile.layout,
      },
    };
  }

  private applyProfileFilters(flights: any[], filters: any): any[] {
    // Apply custom filters from screen profile
    // This could include time windows, specific airlines, gates, etc.
    return flights;
  }

  private getCurrentRotationLanguage(profile: ScreenProfile, requestedLang?: string): string {
    if (requestedLang && profile.rotationLanguages.includes(requestedLang as any)) {
      return requestedLang;
    }

    // Simple rotation based on time - in production you might want more sophisticated logic
    const now = new Date();
    const rotationIndex = Math.floor(now.getMinutes() / (profile.rotationIntervalSec / 60)) % profile.rotationLanguages.length;
    return profile.rotationLanguages[rotationIndex];
  }

  // CRUD operations for screens
  async create(createScreenDto: any): Promise<Screen> {
    const screen = this.screenRepository.create(createScreenDto);
    return this.screenRepository.save(screen as any);
  }

  async update(id: number, updateScreenDto: any): Promise<Screen> {
    const screen = await this.findOne(id);
    Object.assign(screen, updateScreenDto);
    return this.screenRepository.save(screen);
  }

  async remove(id: number): Promise<void> {
    const screen = await this.findOne(id);
    await this.screenRepository.remove(screen);
  }

  // Screen Profile methods
  async findAllProfiles(): Promise<ScreenProfile[]> {
    return this.screenProfileRepository.find();
  }

  async createProfile(createProfileDto: any): Promise<ScreenProfile> {
    const profile = this.screenProfileRepository.create(createProfileDto);
    return this.screenProfileRepository.save(profile as any);
  }
}
