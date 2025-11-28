import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from './entities/favorite.entity';
import { Review } from './entities/review.entity';
import { Customer } from '../customers/customer.entity';
import { Product } from '../produtcs/product.entity';
import { OrderItem } from '../orders/entities/order-item.entity';

@Injectable()
export class InteractionsService {
  constructor(
    @InjectRepository(Favorite)
    private favoritesRepository: Repository<Favorite>,
    @InjectRepository(Review)
    private reviewsRepository: Repository<Review>,
    @InjectRepository(Customer)
    private customersRepository: Repository<Customer>,
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    @InjectRepository(OrderItem)
    private orderItemsRepository: Repository<OrderItem>,
  ) {}

  // FAVORITOS
  async addFavorite(customerId: string, productId: string) {
    const customer = await this.customersRepository.findOne({ where: { id: customerId } });
    const product = await this.productsRepository.findOne({ where: { id: productId } });

    if (!customer || !product) throw new Error('Customer or product not found');

    const favorite = new Favorite();
    favorite.customer = customer;
    favorite.product = product;
    const saved = await this.favoritesRepository.save(favorite);

    return {
      id: saved.id,
      productId: product.id,
      product,
      createdAt: saved.createdAt,
    };
  }

  async removeFavorite(customerId: string, productId: string) {
    await this.favoritesRepository.delete({
      customer: { id: customerId },
      product: { id: productId },
    });
  }

  async getFavorites(customerId: string) {
    const favorites = await this.favoritesRepository.find({
      where: { customer: { id: customerId } },
      relations: ['product'],
      order: { createdAt: 'DESC' },
    });

    return favorites.map((fav) => ({
      id: fav.id,
      productId: fav.product.id,
      product: fav.product,
      createdAt: fav.createdAt,
    }));
  }

  async isFavorite(customerId: string, productId: string) {
    const favorite = await this.favoritesRepository.findOne({
      where: { customer: { id: customerId }, product: { id: productId } },
    });
    return !!favorite;
  }

  // REVIEWS
  async createReview(customerId: string, orderItemId: string, rating: number, comment?: string) {
    const customer = await this.customersRepository.findOne({ where: { id: customerId } });
    const orderItem = await this.orderItemsRepository.findOne({
      where: { id: orderItemId },
      relations: ['product', 'order'],
    });

    if (!customer || !orderItem) {
      throw new Error('Customer or order item not found');
    }

    const review = new Review();
    review.customer = customer;
    review.product = orderItem.product;
    review.orderItem = orderItem;
    review.rating = rating;
    review.comment = comment || null;

    return await this.reviewsRepository.save(review);
  }

  async getProductReviews(productId: string) {
    const reviews = await this.reviewsRepository.find({
      where: { product: { id: productId } },
      relations: ['customer'],
      order: { createdAt: 'DESC' },
    });

    const ratings = reviews.map((r) => r.rating);
    const averageRating = ratings.length > 0 
      ? Math.round((ratings.reduce((a, b) => a + b) / ratings.length) * 10) / 10 
      : 0;

    return {
      productId,
      averageRating,
      totalReviews: reviews.length,
      reviews,
    };
  }

  async getMyReviews(customerId: string) {
    return this.reviewsRepository.find({
      where: { customer: { id: customerId } },
      relations: ['product'],
      order: { createdAt: 'DESC' },
    });
  }

  async deleteReview(reviewId: string) {
    await this.reviewsRepository.delete(reviewId);
  }
}
