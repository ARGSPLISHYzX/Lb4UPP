import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddIsExpiredToBatches1200000000005 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn('batches', new TableColumn({
            name: 'is_expired',
            type: 'boolean',
            default: false,
            isNullable: false,
        }));

        // Update the is_expired field based on expiry_date
        await queryRunner.query(
            `UPDATE batches SET is_expired = (expiry_date < CURRENT_DATE)`
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn('batches', 'is_expired');
    }
}