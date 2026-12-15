import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { AdminAuthGuard } from '../guards/admin-auth.guard';
import { SupabaseService } from '../supabase/supabase.service';
import { SkillCategoryItem } from '../types/portfolio.types';

@Controller('skills')
export class SkillsController {
  constructor(private readonly supabaseService: SupabaseService) {}

  @Get()
  async getSkills(): Promise<SkillCategoryItem[]> {
    return this.supabaseService.getSkills();
  }

  @Put()
  @UseGuards(AdminAuthGuard)
  async updateSkills(
    @Body() categories: SkillCategoryItem[]
  ): Promise<SkillCategoryItem[]> {
    return this.supabaseService.updateSkills(categories);
  }
}
