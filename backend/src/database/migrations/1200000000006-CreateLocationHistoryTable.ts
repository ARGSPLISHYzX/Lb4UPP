import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateLocationHistoryTable1200000000006 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: 'location_history',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'batch_id',
                    type: 'integer',
                    isNullable: false,
                },
                {
                    name: 'from_location_id',
                    type: 'integer',
                    isNullable: true, // Can be null if moving from external location
                },
                {
                    name: 'to_location_id',
                    type: 'integer',
                    isNullable: false,
                },
                {
                    name: 'moved_at',
                    type: 'timestamptz',
                    default: 'CURRENT_TIMESTAMP',
                }
            ],
            foreignKeys: [
                {
                    columnNames: ['batch_id'],
                    referencedTableName: 'batches',
                    referencedColumnNames: ['id'],
                    onDelete: 'CASCADE',
                },
                {
                    columnNames: ['from_location_id'],
                    referencedTableName: 'locations',
                    referencedColumnNames: ['id'],
                    onDelete: 'SET NULL',
                },
                {
                    columnNames: ['to_location_id'],
                    referencedTableName: 'locations',
                    referencedColumnNames: ['id'],
                    onDelete: 'CASCADE',
                }
            ]
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('location_history');
    }
}