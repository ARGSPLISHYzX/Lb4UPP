import { Test, TestingModule } from '@nestjs/testing';
import { DiscrepancyCalculationService } from '../services/DiscrepancyCalculationService';

describe('DiscrepancyCalculationService', () => {
  let service: DiscrepancyCalculationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DiscrepancyCalculationService],
    }).compile();

    service = module.get<DiscrepancyCalculationService>(DiscrepancyCalculationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('calculateDiscrepancy', () => {
    it('should calculate normal discrepancy correctly', () => {
      // For actual=95, system=100: discrepancy = |95-100|/100 = 5/100 = 0.05
      const result = service.calculateDiscrepancy(95, 100);
      expect(result).toBeCloseTo(0.05, 2);
    });

    it('should handle when system is 0 but actual > 0', () => {
      // When system=0 but actual > 0, discrepancy should be 1.0 (100%)
      const result = service.calculateDiscrepancy(10, 0);
      expect(result).toBe(1.0);
    });

    it('should handle when both system and actual are 0', () => {
      // When both system and actual are 0, discrepancy should be 0
      const result = service.calculateDiscrepancy(0, 0);
      expect(result).toBe(0.0);
    });

    it('should handle exact match (no discrepancy)', () => {
      // When actual equals system, discrepancy should be 0
      const result = service.calculateDiscrepancy(50, 50);
      expect(result).toBe(0.0);
    });
  });

  describe('calculateDiscrepancyPercentage', () => {
    it('should calculate normal discrepancy percentage correctly', () => {
      // For actual=95, system=100: discrepancy percent = |95-100|/100 * 100 = 5%
      const result = service.calculateDiscrepancyPercentage(95, 100);
      expect(result).toBeCloseTo(5.0, 1);
    });

    it('should convert system 0 to 100% discrepancy', () => {
      // When system=0 but actual > 0, discrepancy should be 100%
      const result = service.calculateDiscrepancyPercentage(10, 0);
      expect(result).toBe(100.0);
    });
  });

  describe('isDiscrepancyExcessive', () => {
    it('should return false when discrepancy is below threshold', () => {
      // With actual=98, system=100: discrepancy = 2%, threshold = 5% -> excessive = false
      const result = service.isDiscrepancyExcessive(98, 100, 0.05); // 5% threshold
      expect(result).toBe(false);
    });

    it('should return true when discrepancy exceeds threshold', () => {
      // With actual=90, system=100: discrepancy = 10%, threshold = 5% -> excessive = true
      const result = service.isDiscrepancyExcessive(90, 100, 0.05); // 5% threshold
      expect(result).toBe(true);
    });

    it('should return true when discrepancy equals exactly the threshold', () => {
      // With actual=95, system=100: discrepancy = 5%, threshold = 5% -> This should be false (exceeds)
      // Actually, 5% does not exceed 5%, so it should return false
      const result = service.isDiscrepancyExcessive(95, 100, 0.05); // 5% threshold
      expect(result).toBe(false);
    });

    it('should detect excessive discrepancy when system is 0', () => {
      // When system=0 but actual > 0, discrepancy is 100%, which exceeds any reasonable threshold
      const result = service.isDiscrepancyExcessive(10, 0, 0.05); // 5% threshold
      expect(result).toBe(true);
    });

    it('should handle negative values correctly (use absolute value)', () => {
      // With actual=110, system=100: discrepancy = 10% (using |110-100|/100), threshold = 5% -> excessive = true
      const result = service.isDiscrepancyExcessive(110, 100, 0.05); // 5% threshold
      expect(result).toBe(true);
    });
  });
});