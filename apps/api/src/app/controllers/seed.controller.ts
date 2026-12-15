import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AdminAuthGuard } from '../guards/admin-auth.guard';
import { SupabaseService } from '../supabase/supabase.service';

@Controller('seed')
export class SeedController {
  constructor(private readonly supabaseService: SupabaseService) {}

  @Post()
  @UseGuards(AdminAuthGuard)
  async seedAll() {
    return this.supabaseService.seedAll();
  }
}

@Controller('health')
export class HealthController {
  constructor(private readonly supabaseService: SupabaseService) {}

  @Get()
  getHealth() {
    return this.supabaseService.getHealthStatus();
  }
}
