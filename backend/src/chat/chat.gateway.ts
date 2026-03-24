import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MessagesService } from 'src/messages/messages.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway {
 @WebSocketServer()
  server:Server;

  constructor(
    private messagesService: MessagesService,
  ) {}
  handleConnection(client: Socket) {
    console.log('User connected:', client.id);
  }

  @SubscribeMessage('joinRoom')
  handleJoinRoom(client: Socket, room: string) {
    client.join(room);
    console.log(`User ${client.id} joined room ${room}`);
  }

  @SubscribeMessage('leaveRoom')
  handleLeaveRoom(client: Socket, room: string) {
    client.leave(room);
    console.log(`User ${client.id} left room ${room}`);
  }

  @SubscribeMessage('send_message')
async sendMessage(
  @MessageBody() data,
  @ConnectedSocket() client: Socket,
) {
  const message =
    await this.messagesService.sendMessage(
      data.senderId,
      data,
    );

  this.server
    .to(data.conversationId)
    .emit('new_message', message);
}

}
