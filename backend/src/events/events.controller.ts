import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Response,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import type { Response as ExpressResponse } from 'express';
import { EventsService } from './events.service.js';
import { CreateEventFeedbackDto } from './dto/create-event-feedback.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { PermissionsGuard } from '../auth/guards/permissions.guard.js';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator.js';
import { Permission } from '../auth/enums/permission.enum.js';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  // Ruta pública para asistentes (escaneo de QR)
  @Get('public/:code')
  @HttpCode(HttpStatus.OK)
  async getPublicEvent(@Param('code') code: string) {
    return this.eventsService.getPublicEventByCode(code);
  }

  // Código QR real en PNG para proyectar o compartir
  @Get('public/:code/qr')
  async getPublicEventQr(
    @Param('code') code: string,
    @Response() res: ExpressResponse,
  ) {
    const buffer = await this.eventsService.generateEventQrPng(code);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.send(buffer);
  }

  // Descarga pública de recursos no bloqueados de un evento activo
  @Get('public/:code/resources/:resourceId/download')
  async downloadPublicResource(
    @Param('code') code: string,
    @Param('resourceId') resourceId: string,
    @Response() res: ExpressResponse,
  ) {
    const info = await this.eventsService.getPublicResourceDownloadInfo(code, resourceId);
    res.setHeader('Content-Type', info.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${info.filename}"`);
    return res.download(info.filePath, info.filename);
  }

  // Envío público de encuesta rápida de satisfacción
  @Post('public/:code/feedback')
  @HttpCode(HttpStatus.CREATED)
  async submitFeedback(
    @Param('code') code: string,
    @Body() dto: CreateEventFeedbackDto,
  ) {
    return this.eventsService.submitFeedback(code, dto);
  }

  // Resumen de satisfacción protegido
  @Get(':workspaceId/feedback-summary')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.WORKSPACE_READ)
  @HttpCode(HttpStatus.OK)
  async getFeedbackSummary(@Param('workspaceId') workspaceId: string) {
    return this.eventsService.getFeedbackSummary(workspaceId);
  }
}
