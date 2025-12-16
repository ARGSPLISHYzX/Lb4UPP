import { Injectable } from '@nestjs/common';

@Injectable()
export class DiscrepancyCalculationService {
  
  /**
   * Calculates discrepancy percentage between actual and system quantities
   * @param actualQuantity The actual quantity counted during inventory
   * @param systemQuantity The quantity recorded in the system
   * @returns Discrepancy percentage as a decimal value (e.g., 0.05 for 5%)
   */
  calculateDiscrepancy(actualQuantity: number, systemQuantity: number): number {
    if (systemQuantity === 0) {
      // If system quantity is 0 but there's an actual quantity, discrepancy is 100% (1.0)
      return actualQuantity > 0 ? 1.0 : 0.0;
    }
    
    // Calculate discrepancy as: |actual - system| / system
    const discrepancy = Math.abs(actualQuantity - systemQuantity) / systemQuantity;
    return discrepancy;
  }
  
  /**
   * Converts the discrepancy ratio to percentage for display
   * @param actualQuantity The actual quantity counted during inventory
   * @param systemQuantity The quantity recorded in the system
   * @returns Discrepancy percentage as a number (e.g., 5.0 for 5%)
   */
  calculateDiscrepancyPercentage(actualQuantity: number, systemQuantity: number): number {
    return this.calculateDiscrepancy(actualQuantity, systemQuantity) * 100;
  }
  
  /**
   * Checks if discrepancy exceeds a given threshold
   * @param actualQuantity The actual quantity counted during inventory
   * @param systemQuantity The quantity recorded in the system
   * @param threshold Threshold value (e.g., 0.05 for 5%)
   * @returns True if discrepancy exceeds threshold, false otherwise
   */
  isDiscrepancyExcessive(actualQuantity: number, systemQuantity: number, threshold: number): boolean {
    const discrepancy = this.calculateDiscrepancy(actualQuantity, systemQuantity);
    return discrepancy > threshold;
  }
}