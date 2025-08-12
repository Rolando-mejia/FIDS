import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@WebSocketGateway({
  namespace: 'flights',
  cors: {
    origin: '*',
  },
})
export class FlightsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('FlightsGateway');

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-airport')
  async handleJoinAirport(
    @MessageBody() data: { airportId: number },
    @ConnectedSocket() client: Socket,
  ) {
    const roomName = `airport-${data.airportId}`;
    await client.join(roomName);
    this.logger.log(`Client ${client.id} joined room: ${roomName}`);
    
    client.emit('joined-room', { room: roomName });
  }

  @SubscribeMessage('join-screen')
  async handleJoinScreen(
    @MessageBody() data: { screenId: number },
    @ConnectedSocket() client: Socket,
  ) {
    const roomName = `screen-${data.screenId}`;
    await client.join(roomName);
    this.logger.log(`Client ${client.id} joined room: ${roomName}`);
    
    client.emit('joined-room', { room: roomName });
  }

  // Methods to emit events to clients
  emitFlightUpdate(airportId: number, flight: any) {
    this.server.to(`airport-${airportId}`).emit('flight.updated', flight);
  }

  emitFlightCreated(airportId: number, flight: any) {
    this.server.to(`airport-${airportId}`).emit('flight.created', flight);
  }

  emitFlightRemoved(airportId: number, flightId: number) {
    this.server.to(`airport-${airportId}`).emit('flight.removed', { id: flightId });
  }

  emitMessageBroadcast(airportId: number, message: any) {
    this.server.to(`airport-${airportId}`).emit('message.broadcast', message);
  }

  emitToScreen(screenId: number, event: string, data: any) {
    this.server.to(`screen-${screenId}`).emit(event, data);
  }
}
