import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Message } from './message.entity';
import { MessageType } from '../common/enums';


@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
  ) {}

  async create(createMessageDto: any): Promise<Message> {
    const message = this.messageRepository.create({
      ...createMessageDto,
      activeFrom: new Date(createMessageDto.activeFrom),
      activeTo: new Date(createMessageDto.activeTo),
    });

    return this.messageRepository.save(message as any);
  }

  async findAll(): Promise<Message[]> {
    return this.messageRepository.find({
      relations: ['airport'],
      order: { priority: 'DESC', createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Message> {
    const message = await this.messageRepository.findOne({
      where: { id },
      relations: ['airport'],
    });

    if (!message) {
      throw new NotFoundException(`Message with ID ${id} not found`);
    }

    return message;
  }

  async findActiveByAirport(airportId: number): Promise<Message[]> {
    const now = new Date();
    
    return this.messageRepository.find({
      where: {
        airportId,
        isActive: true,
        activeFrom: Between(new Date(0), now),
        activeTo: Between(now, new Date('2099-12-31')),
      },
      order: { priority: 'DESC', createdAt: 'DESC' },
      relations: ['airport'],
    });
  }

  async findActiveByScreen(screenId: number): Promise<Message[]> {
    const now = new Date();
    
    // This is a simplified version. In a real implementation,
    // you'd join with Screen entity to get airportId and apply screen targeting
    return this.messageRepository
      .createQueryBuilder('message')
      .leftJoinAndSelect('message.airport', 'airport')
      .where('message.isActive = :isActive', { isActive: true })
      .andWhere('message.activeFrom <= :now', { now })
      .andWhere('message.activeTo >= :now', { now })
      .andWhere(
        'message.screenTargeting IS NULL OR JSON_CONTAINS(message.screenTargeting, :screenId, "$.screenIds")',
        { screenId: `"${screenId}"` },
      )
      .orderBy('message.priority', 'DESC')
      .addOrderBy('message.createdAt', 'DESC')
      .getMany();
  }

  async update(id: number, updateMessageDto: any): Promise<Message> {
    const message = await this.findOne(id);
    
    Object.assign(message, {
      ...updateMessageDto,
      activeFrom: updateMessageDto.activeFrom ? new Date(updateMessageDto.activeFrom) : message.activeFrom,
      activeTo: updateMessageDto.activeTo ? new Date(updateMessageDto.activeTo) : message.activeTo,
    });

    return this.messageRepository.save(message);
  }

  async remove(id: number): Promise<void> {
    const message = await this.findOne(id);
    await this.messageRepository.remove(message);
  }

  async toggleActive(id: number): Promise<Message> {
    const message = await this.findOne(id);
    message.isActive = !message.isActive;
    return this.messageRepository.save(message);
  }
}
