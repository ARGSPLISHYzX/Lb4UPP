import { MigrationInterface, QueryRunner, TableColumn, TableForeignKey } from 'typeorm';

export class AddRideIdToInventoryItems1200000000009 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add ride_id column to inventory_items
        await queryRunner.addColumn('inventory_items', new TableColumn({
            name: 'ride_id',
            type: 'integer',
            isNullable: true,
        }));

        // Add foreign key constraint
        await queryRunner.createForeignKey('inventory_items', new TableForeignKey({
            columnNames: ['ride_id'],
            referencedTableName: 'rides',
            referencedColumnNames: ['id'],
            onDelete: 'SET NULL',
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn('inventory_items', 'ride_id');
    }
}