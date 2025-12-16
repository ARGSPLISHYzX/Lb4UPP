import { IsNumber, IsString, IsDate, Min, IsNotEmpty } from 'class-validator';

export class CreateBatchDto {
  @IsNumber()
  @IsNotEmpty()
  productId: number;

  @IsNumber()
  @IsNotEmpty()
  warehouseId: number;

  @IsNumber()
  @IsNotEmpty()
  locationId: number;

  @IsString()
  @IsNotEmpty()
  supplier: string;

  @IsDate()
  productionDate: Date;

  @IsDate()
  expiryDate: Date;

  @IsNumber()
  @Min(0)
  quantity: number;

  serialNumbers?: string[];
}