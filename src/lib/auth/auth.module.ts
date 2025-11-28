import { Module, Global } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { SupabaseModule } from '../supabase/supabase.module';
import { CustomerModule } from '../../cases/customers/customer.module';

@Global()
@Module({
  imports: [SupabaseModule, CustomerModule],
  providers: [JwtAuthGuard],
  exports: [JwtAuthGuard],
})
export class AuthLibModule {}
