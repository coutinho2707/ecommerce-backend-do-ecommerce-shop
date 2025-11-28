import {
  Controller,
  Post,
  Delete,
  Get,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  Request,
  UnauthorizedException,
} from '@nestjs/common';
import { InteractionsService } from './interactions.service';
import { SupabaseService } from '../../lib/supabase/supabase.service';
import { CustomerService } from '../customers/customer.service';

@Controller('interactions')
export class InteractionsController {
  constructor(
    private service: InteractionsService,
    private supabaseService: SupabaseService,
    private customerService: CustomerService,
  ) {}

  private async getCustomerId(req: any): Promise<string> {
    const authHeader = req.headers.authorization;
    if (!authHeader) throw new UnauthorizedException('Missing auth header');

    const token = authHeader.replace('Bearer ', '');
    const { data, error } = await this.supabaseService.verifyToken(token);

    if (error || !data.user) throw new UnauthorizedException('Invalid token');

    const customer = await this.customerService.findBySupabaseUid(data.user.id);
    if (!customer) throw new UnauthorizedException('Customer not found');

    return customer.id;
  }

  // FAVORITOS
  @Post('favorites/:productId')
  async addFavorite(@Param('productId') productId: string, @Request() req) {
    const customerId = await this.getCustomerId(req);
    return this.service.addFavorite(customerId, productId);
  }

  @Delete('favorites/:productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeFavorite(@Param('productId') productId: string, @Request() req) {
    const customerId = await this.getCustomerId(req);
    await this.service.removeFavorite(customerId, productId);
  }

  @Get('favorites')
  async getFavorites(@Request() req) {
    const customerId = await this.getCustomerId(req);
    return this.service.getFavorites(customerId);
  }

  @Get('favorites/check/:productId')
  async isFavorite(@Param('productId') productId: string, @Request() req) {
    const customerId = await this.getCustomerId(req);
    const isFavorite = await this.service.isFavorite(customerId, productId);
    return { isFavorite };
  }

  // REVIEWS
  @Post('reviews')
  @HttpCode(HttpStatus.CREATED)
  async createReview(
    @Body() { orderItemId, rating, comment }: any,
    @Request() req,
  ) {
    const customerId = await this.getCustomerId(req);
    return this.service.createReview(customerId, orderItemId, rating, comment);
  }

  @Get('reviews/product/:productId')
  async getProductReviews(@Param('productId') productId: string) {
    return this.service.getProductReviews(productId);
  }

  @Get('reviews/my')
  async getMyReviews(@Request() req) {
    const customerId = await this.getCustomerId(req);
    return this.service.getMyReviews(customerId);
  }

  @Delete('reviews/:reviewId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteReview(@Param('reviewId') reviewId: string, @Request() req) {
    await this.getCustomerId(req); // Just verify auth
    await this.service.deleteReview(reviewId);
  }
}
