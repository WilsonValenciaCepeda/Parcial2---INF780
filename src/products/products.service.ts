import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const existingProduct = await this.productsRepository.findOne({
      where: { name: createProductDto.name },
      withDeleted: true,
    });

    if (existingProduct) {
      throw new ConflictException(`El producto con nombre "${createProductDto.name}" ya existe`);
    }

    const product = this.productsRepository.create(createProductDto);
    return this.productsRepository.save(product);
  }

  async findAll(page: number = 1, limit: number = 10, search?: string, isActive?: boolean): Promise<{ data: Product[]; meta: any }> {
    // Validar limit máximo
    if (limit > 100) {
      throw new BadRequestException('Limit no puede superar 100');
    }

    const skip = (page - 1) * limit;
    
    const where: any = {};
    
    if (search) {
      where.name = Like(`%${search}%`);
    }
    
    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [data, total] = await this.productsRepository.findAndCount({
      where,
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data,
      meta: {
        page,
        limit,
        total,
        lastPage: total === 0 ? 1 : Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productsRepository.findOne({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException(`Producto con ID "${id}" no encontrado`);
    }

    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);

    if (updateProductDto.name && updateProductDto.name !== product.name) {
      const existingProduct = await this.productsRepository.findOne({
        where: { name: updateProductDto.name },
        withDeleted: true,
      });
      if (existingProduct) {
        throw new ConflictException(`El nombre "${updateProductDto.name}" ya está en uso`);
      }
    }

    const updatedProduct = {
      ...product,
      ...updateProductDto,
    };

    return this.productsRepository.save(updatedProduct);
  }

  async remove(id: string): Promise<void> {
    const product = await this.findOne(id);
    await this.productsRepository.softDelete(id);
  }
}