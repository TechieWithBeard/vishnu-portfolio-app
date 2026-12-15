import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AdminAuthGuard } from '../guards/admin-auth.guard';
import { SupabaseService } from '../supabase/supabase.service';
import { ExperienceItem } from '../types/portfolio.types';

@Controller('experience')
export class ExperienceController {
  constructor(private readonly supabaseService: SupabaseService) {}

  @Get()
  async getExperience(): Promise<ExperienceItem[]> {
    return this.supabaseService.getExperience();
  }

  @Post()
  @UseGuards(AdminAuthGuard)
  async createExperience(
    @Body() body: Omit<ExperienceItem, 'id'> & { id?: string }
  ): Promise<ExperienceItem> {
    return this.supabaseService.createExperience(body);
  }

  @Put(':id')
  @UseGuards(AdminAuthGuard)
  async updateExperience(
    @Param('id') id: string,
    @Body() body: Partial<ExperienceItem>
  ): Promise<ExperienceItem> {
    return this.supabaseService.updateExperience(id, body);
  }

  @Delete(':id')
  @UseGuards(AdminAuthGuard)
  async deleteExperience(@Param('id') id: string): Promise<{ success: boolean }> {
    const success = await this.supabaseService.deleteExperience(id);
    return { success };
  }
}
