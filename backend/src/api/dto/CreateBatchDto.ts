import { IsNumber, IsString, IsDate, IsOptional, Min } from 'class-validator';

export class CreateBatchDto {
  @IsNumber()
  productId: number;

  @IsNumber()
  warehouseId: number;

  @IsNumber()
  locationId: number;

  @IsString()
  supplier: string;

  @IsDate()
  productionDate: Date;

  @IsDate()
  expiryDate: Date;

  @IsNumber()
  @Min(0)
  quantity: number;
}