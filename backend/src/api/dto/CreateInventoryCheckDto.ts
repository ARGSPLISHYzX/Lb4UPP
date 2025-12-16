import { IsNumber, IsNotEmpty } from 'class-validator';

export class CreateInventoryCheckDto {
  @IsNumber()
  @IsNotEmpty()
  warehouseId: number;
}