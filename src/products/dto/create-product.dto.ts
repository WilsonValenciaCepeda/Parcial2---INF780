import { IsString, IsOptional, IsNumber, Min, MaxLength, MinLength, IsBoolean, IsInt } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  price: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  stock?: number = 0;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}