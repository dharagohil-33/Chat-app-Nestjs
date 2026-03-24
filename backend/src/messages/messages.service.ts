import { ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ConversationsService } from '../conversations/conversations.service';
import { Message } from './schemas/message.schema';
import { Model } from 'mongoose';
import { SendMessageDto } from './dto/send-message.dto';

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<Message>,
    private conversationsService: ConversationsService,
  ) {}
  async sendMessage(senderId: string, dto: SendMessageDto) {
    const conversation = await this.conversationsService.getConversationById(
      dto.conversationId,
    );
    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }
    const isParticipant = conversation.participants.some(
      (participant) => participant.toString() === senderId,
    );
    if (!isParticipant) {
      throw new ForbiddenException('You are not a participant of this conversation');
    }
    // console.log(dto.conversationId, senderId, dto.content);
    const message = new this.messageModel({
      conversationId: dto.conversationId,
      senderId: senderId,
      content: dto.content,
    });
    return await message.save();  
  }
  async getMessages(conversationId: string, userId: string,limit: number = 50,) {
    const conversation = await this.conversationsService.getConversationById(
      conversationId,
    );
    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }
    const isParticipant = conversation.participants.some(
      (participant) => participant.toString() === userId,
    );
    if (!isParticipant) {
      throw new ForbiddenException('You are not a participant of this conversation');
    }
    return await this.messageModel
      .find({ conversationId: conversationId })
      .sort({ createdAt: 1 })
      .limit(limit);
  }
}
