import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { MovementService } from '../services/MovementService';
import { CreateMovementDto } from '../dto/CreateMovementDto';

@Controller('api')
export class MovementController {
  constructor(private readonly movementService: MovementService) {}

  @Post('movements')
  @HttpCode(HttpStatus.CREATED)
  async createMovement(@Body() createMovementDto: CreateMovementDto): Promise<any> {
    return this.movementService.createMovement(createMovementDto);
  }
}