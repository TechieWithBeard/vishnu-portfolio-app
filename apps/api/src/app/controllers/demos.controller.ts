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
import { DemoItem } from '../types/portfolio.types';

@Controller('demos')
export class DemosController {
  constructor(private readonly supabaseService: SupabaseService) {}

  @Get()
  async getDemos(): Promise<DemoItem[]> {
    return this.supabaseService.getDemos();
  }

  @Post()
  @UseGuards(AdminAuthGuard)
  async createDemo(
    @Body() body: Omit<DemoItem, 'id'> & { id?: string }
  ): Promise<DemoItem> {
    return this.supabaseService.createDemo(body);
  }

  @Put(':id')
  @UseGuards(AdminAuthGuard)
  async updateDemo(
    @Param('id') id: string,
    @Body() body: Partial<DemoItem>
  ): Promise<DemoItem> {
    return this.supabaseService.updateDemo(id, body);
  }

  @Delete(':id')
  @UseGuards(AdminAuthGuard)
  async deleteDemo(@Param('id') id: string): Promise<{ success: boolean }> {
    const success = await this.supabaseService.deleteDemo(id);
    return { success };
  }
}
