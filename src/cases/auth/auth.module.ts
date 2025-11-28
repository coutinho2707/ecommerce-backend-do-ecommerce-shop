import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { SupabaseModule } from '../../lib/supabase/supabase.module';
import { CustomerModule } from '../customers/customer.module';

@Module({
  imports: [SupabaseModule, CustomerModule],
  providers: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
