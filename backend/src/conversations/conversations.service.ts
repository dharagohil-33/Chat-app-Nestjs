import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Conversation } from './schemas/conversation.schema';
import { Model } from 'mongoose';
import { CreateConversationDto } from './dto/conversation.dto';

@Injectable()
export class ConversationsService {
  constructor(
    @InjectModel(Conversation.name)
    private conversationModel: Model<Conversation>,
  ) {}
  async createConversation (
    userId:string,
    dto: CreateConversationDto,
  ){
    if (dto.participants.length === 1) {
       const existing = await this.findDirectConversation(userId, dto.participants[0]);
       if (existing) return existing;
    }

    const conversation = new this.conversationModel({
        participants: [userId, ...dto.participants],
        type: dto.participants.length > 1 ? 'group' : 'direct',
        name: dto.name,
        createdBy: userId,
    });
    return conversation.save();
    }
    async getUserConversations(userId: string) {
        return this.conversationModel
          .find({ participants: userId })
          .populate('participants', 'name email avatar')
          .sort({ updatedAt: -1 });
    }
    async getConversationById(id: string) {
        return this.conversationModel.findById(id);
    }
    async findDirectConversation(userId: string, targetUserId: string) {
        return this.conversationModel.findOne({
          type: 'direct',
          participants: { $all: [userId, targetUserId], $size: 2 },
        });
      }

}   
