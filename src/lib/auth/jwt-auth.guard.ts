import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CustomerService } from '../../cases/customers/customer.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private supabaseService: SupabaseService,
    private customerService: CustomerService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('Missing authorization header');
    }

    const token = authHeader.replace('Bearer ', '');

    try {
      // Verificar o token com Supabase
      const { data, error } = await this.supabaseService.verifyToken(token);

      if (error || !data.user) {
        throw new UnauthorizedException('Invalid token');
      }

      // Buscar customer associado
      const customer = await this.customerService.findBySupabaseUid(
        data.user.id,
      );

      if (!customer) {
        throw new UnauthorizedException('Customer not found');
      }

      // Adicionar informações do usuário ao request
      request.user = {
        id: data.user.id,
        email: data.user.email,
        customerId: customer.id,
      };

      return true;
    } catch (err) {
      throw new UnauthorizedException(
        err instanceof Error ? err.message : 'Authentication failed',
      );
    }
  }
}
