import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Flight } from './flight.entity';
import { CreateFlightDto, UpdateFlightDto, FlightQueryDto } from './dto/flight.dto';

@Injectable()
export class FlightsService {
  constructor(
    @InjectRepository(Flight)
    private flightRepository: Repository<Flight>,
  ) {}

  async create(createFlightDto: CreateFlightDto): Promise<Flight> {
    const flight = this.flightRepository.create({
      ...createFlightDto,
      scheduledTime: new Date(createFlightDto.scheduledTime),
      estimatedTime: createFlightDto.estimatedTime ? new Date(createFlightDto.estimatedTime) : null,
    });

    return this.flightRepository.save(flight);
  }

  async findAll(queryDto: FlightQueryDto): Promise<Flight[]> {
    const query = this.flightRepository.createQueryBuilder('flight')
      .leftJoinAndSelect('flight.airline', 'airline')
      .leftJoinAndSelect('flight.originAirport', 'originAirport')
      .leftJoinAndSelect('flight.destinationAirport', 'destinationAirport')
      .leftJoinAndSelect('flight.airport', 'airport');

    if (queryDto.mode) {
      query.andWhere('flight.type = :type', { type: queryDto.mode });
    }

    if (queryDto.airport) {
      query.andWhere('airport.iata = :airport', { airport: queryDto.airport });
    }

    if (queryDto.airline) {
      query.andWhere('airline.iata = :airline', { airline: queryDto.airline });
    }

    if (queryDto.status) {
      query.andWhere('flight.status = :status', { status: queryDto.status });
    }

    if (queryDto.from || queryDto.to) {
      const from = queryDto.from ? new Date(queryDto.from) : new Date();
      const to = queryDto.to ? new Date(queryDto.to) : new Date(Date.now() + 24 * 60 * 60 * 1000);
      
      query.andWhere('flight.scheduledTime BETWEEN :from AND :to', { from, to });
    }

    query.orderBy('flight.scheduledTime', 'ASC');

    return query.getMany();
  }

  async findOne(id: number): Promise<Flight> {
    const flight = await this.flightRepository.findOne({
      where: { id },
      relations: ['airline', 'originAirport', 'destinationAirport', 'airport'],
    });

    if (!flight) {
      throw new NotFoundException(`Flight with ID ${id} not found`);
    }

    return flight;
  }

  async update(id: number, updateFlightDto: UpdateFlightDto): Promise<Flight> {
    const flight = await this.findOne(id);
    
    const updateData = {
      ...updateFlightDto,
      estimatedTime: updateFlightDto.estimatedTime ? new Date(updateFlightDto.estimatedTime) : undefined,
    };

    Object.assign(flight, updateData);
    return this.flightRepository.save(flight);
  }

  async remove(id: number): Promise<void> {
    const flight = await this.findOne(id);
    await this.flightRepository.remove(flight);
  }

  async findByAirport(airportId: number, type?: string): Promise<Flight[]> {
    const query = this.flightRepository.createQueryBuilder('flight')
      .leftJoinAndSelect('flight.airline', 'airline')
      .leftJoinAndSelect('flight.originAirport', 'originAirport')
      .leftJoinAndSelect('flight.destinationAirport', 'destinationAirport')
      .where('flight.airportId = :airportId', { airportId })
      .orderBy('flight.scheduledTime', 'ASC');

    if (type) {
      query.andWhere('flight.type = :type', { type });
    }

    return query.getMany();
  }
}
