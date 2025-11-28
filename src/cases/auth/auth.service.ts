/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call */
import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { SupabaseService } from '../../lib/supabase/supabase.service';
import { CustomerService } from '../customers/customer.service';
import { Customer } from '../customers/customer.entity';
import { SignUpDto } from './dtos/sign-up.dto';
import { SignInDto } from './dtos/sign-in.dto';

@Injectable()
export class AuthService {
  constructor(
    private supabaseService: SupabaseService,
    private customerService: CustomerService,
  ) {}

  async signUp(signUpDto: SignUpDto) {
    const { email, password, name, cityId, address, zipcode } = signUpDto;

    // Criar usuário no Supabase
    const { data, error } = await this.supabaseService.signUp(email, password);

    if (error || !data.user) {
      const errorCode = (error as any)?.code;
      let errorMessage = error?.message || 'Failed to create user in Supabase';
      
      // Mensagens mais claras para cada tipo de erro
      if (errorCode === 'user_already_exists') {
        errorMessage = 'Este email já está registrado. Faça login para continuar.';
      }
      
      throw new BadRequestException(errorMessage);
    }

    // Criar customer no banco de dados vinculado ao usuário Supabase
    const customer = new Customer();
    customer.supabase_uid = data.user.id;
    customer.email = email;
    customer.name = name;
    customer.address = address || '';
    customer.zipcode = zipcode || '';

    if (cityId) {
      customer.city = { id: cityId } as never;
    }

    try {
      await this.customerService.save(customer);
      return {
        message: 'User registered successfully',
        user: data.user,
        customer,
        session: data.session,
      };
    } catch (err) {
      // Se falhar ao criar o customer, deletar o usuário do Supabase
      // await this.supabaseService.deleteUser(data.user.id);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      throw new BadRequestException(
        'Error creating customer account: ' + errorMessage,
      );
    }
  }

  async signIn(signInDto: SignInDto) {
    const { email, password } = signInDto;

    const { data, error } = await this.supabaseService.signIn(email, password);

    if (error || !data.user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // Buscar customer associado ao usuário
    const customer = await this.customerService.findBySupabaseUid(data.user.id);

    if (!customer) {
      throw new UnauthorizedException('Cliente não encontrado no banco de dados');
    }

    return {
      message: 'Login bem-sucedido',
      user: data.user,
      customer,
      session: data.session,
    };
  }

  async signOut() {
    const { error } = await this.supabaseService.signOut();

    if (error) {
      throw new BadRequestException(error?.message || 'Failed to sign out');
    }

    return { message: 'Logged out successfully' };
  }
}
