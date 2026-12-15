import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AdminAuthGuard } from '../guards/admin-auth.guard';
import { SupabaseService } from '../supabase/supabase.service';
import { WritingItem } from '../types/portfolio.types';

@Controller('writing')
export class WritingController {
  constructor(private readonly supabaseService: SupabaseService) {}

  @Get()
  async getWriting(@Query('platform') platform?: string): Promise<WritingItem[]> {
    return this.supabaseService.getWriting(platform);
  }

  @Post()
  @UseGuards(AdminAuthGuard)
  async createWriting(
    @Body() body: Omit<WritingItem, 'id'> & { id?: string }
  ): Promise<WritingItem> {
    return this.supabaseService.createWriting(body);
  }

  @Put(':id')
  @UseGuards(AdminAuthGuard)
  async updateWriting(
    @Param('id') id: string,
    @Body() body: Partial<WritingItem>
  ): Promise<WritingItem> {
    return this.supabaseService.updateWriting(id, body);
  }

  @Delete(':id')
  @UseGuards(AdminAuthGuard)
  async deleteWriting(@Param('id') id: string): Promise<{ success: boolean }> {
    const success = await this.supabaseService.deleteWriting(id);
    return { success };
  }
}
