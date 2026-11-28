import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { AiAssistantService } from './ai-assistant.service.js';
import { ChatConsultationDto } from './dto/chat-consultation.dto.js';
import { PublicBookingDto } from './dto/public-booking.dto.js';
import { CreateKnowledgeDto } from './dto/create-knowledge.dto.js';

@ApiTags('AI Assistant & Patient Portal')
@Controller('ai-assistant')
export class AiAssistantController {
  constructor(private readonly service: AiAssistantService) {}

  @Get('services')
  @ApiOperation({ summary: 'Lấy bảng giá dịch vụ thực tế từ phòng khám cho khách hàng' })
  getServices() {
    return this.service.getMasterServices();
  }

  @Get('doctors')
  @ApiOperation({ summary: 'Lấy danh sách bác sĩ và khung giờ làm việc thực tế từ database theo ngày' })
  getDoctors(@Query('date') date?: string) {
    return this.service.getPublicDoctors(date);
  }

  @Get('knowledge')
  @ApiOperation({ summary: 'Lấy cơ sở dữ liệu tri thức Q&A và tư vấn nha khoa' })
  getKnowledge() {
    return this.service.getKnowledgeBase();
  }

  @Post('knowledge')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Thêm mục tri thức tư vấn / câu hỏi ngược lại mới vào database (Yêu cầu đăng nhập)' })
  addKnowledge(@Body() dto: CreateKnowledgeDto) {
    return this.service.addKnowledgeItem(dto);
  }

  @Post('chat')
  @ApiOperation({ summary: 'Trò chuyện tư vấn nha khoa với Local AI (Ollama Qwen2.5 / Fallback Engine)' })
  chat(@Body() dto: ChatConsultationDto) {
    return this.service.chatConsultation(dto);
  }

  @Post('sync-training')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Đồng bộ & Huấn luyện nạp dữ liệu tri thức và bảng giá vào AI (Yêu cầu đăng nhập)' })
  syncTraining() {
    return this.service.syncTraining();
  }

  @Post('book')
  @ApiOperation({ summary: 'Khách hàng đặt lịch khám trực tuyến, tự động đẩy sang màn hình Tiếp nhận' })
  book(@Body() dto: PublicBookingDto) {
    return this.service.createPublicBooking(dto);
  }
}
