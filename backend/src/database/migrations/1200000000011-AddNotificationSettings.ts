import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddNotificationSettings1200000000011 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add inventory_tolerance column
        await queryRunner.addColumn('settings', new TableColumn({
            name: 'inventory_tolerance',
            type: 'decimal',
            precision: 5,
            scale: 4,
            isNullable: true,
            default: 0.05, // Default to 5% tolerance
        }));

        // Add low_stock_threshold column
        await queryRunner.addColumn('settings', new TableColumn({
            name: 'low_stock_threshold',
            type: 'integer',
            isNullable: true,
            default: 10, // Default to 10 units
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn('settings', 'low_stock_threshold');
        await queryRunner.dropColumn('settings', 'inventory_tolerance');
    }
}