import { Module } from '@nestjs/common';
import { McpController } from './mcp.controller';
import { McpService } from './mcp.service';
import { DynamicUiService } from './dynamic-ui.service';
import { SupabaseService } from '../supabase/supabase.service';

@Module({
  controllers: [McpController],
  providers: [McpService, DynamicUiService, SupabaseService],
  exports: [McpService, DynamicUiService],
})
export class McpModule {}
