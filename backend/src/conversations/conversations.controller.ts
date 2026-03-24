import { Controller, Post, UseGuards, Request, Body, Get, Param } from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { AuthGuard } from '@nestjs/passport';
import { CreateConversationDto } from './dto/conversation.dto';
import { ApiBearerAuth } from '@nestjs/swagger';


@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('conversations')
export class ConversationsController {
    constructor(private conversationsService: ConversationsService) {}

    @Post()
    create(
        @Request() req,
        @Body() dto: CreateConversationDto,
    ) {
        return this.conversationsService.createConversation(req.user.userId, dto);
    }

    @Get()
    getUserConversations(@Request() req) {
        return this.conversationsService.getUserConversations(req.user.userId);
    }
    @Get(':id')
    getConversationById(@Param('id') id: string) {
        return this.conversationsService.getConversationById(id);
    }
}
