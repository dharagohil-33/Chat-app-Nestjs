import { Controller, UseGuards, Post,Req,Body,Get,Param } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/send-message.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('messages')
export class MessagesController {
    constructor(
        private messagesService: MessagesService,
    ) {}
    @Post()
    sendMessage(@Req() req, @Body() dto: SendMessageDto) {
        return this.messagesService.sendMessage(req.user.userId, dto);
    }
    @Get(':conversationId')
    getMessages(@Req() req, @Param('conversationId') conversationId: string) {
        return this.messagesService.getMessages(conversationId, req.user.userId);
    }
}
