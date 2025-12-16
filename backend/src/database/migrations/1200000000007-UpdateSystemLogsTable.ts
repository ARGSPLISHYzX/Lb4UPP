import { MigrationInterface, QueryRunner, TableColumn, TableForeignKey } from 'typeorm';

export class UpdateSystemLogsTable1200000000007 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add user_id column
        await queryRunner.addColumn('system_logs', new TableColumn({
            name: 'user_id',
            type: 'integer',
            isNullable: true,
        }));

        // Add additional_data column
        await queryRunner.addColumn('system_logs', new TableColumn({
            name: 'additional_data',
            type: 'json',
            isNullable: true,
        }));

        // Add foreign key for user_id
        await queryRunner.createForeignKey('system_logs', new TableForeignKey({
            columnNames: ['user_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'SET NULL',
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn('system_logs', 'additional_data');
        await queryRunner.dropColumn('system_logs', 'user_id');
    }
}