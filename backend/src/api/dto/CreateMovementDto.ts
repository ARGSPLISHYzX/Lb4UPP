import { IsNumber, IsNotEmpty, Min } from 'class-validator';

export class CreateMovementDto {
  @IsNumber()
  @IsNotEmpty()
  batchId: number;

  @IsNumber()
  @IsNotEmpty()
  fromLocationId: number;

  @IsNumber()
  @IsNotEmpty()
  toLocationId: number;
}