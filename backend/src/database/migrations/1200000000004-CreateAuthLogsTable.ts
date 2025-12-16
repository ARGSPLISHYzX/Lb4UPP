import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateAuthLogsTable1200000000004 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: 'auth_logs',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'user_id',
                    type: 'integer',
                    isNullable: true, // User ID may not be known on failed login attempts
                },
                {
                    name: 'ip',
                    type: 'inet', // PostgreSQL-specific type for IP addresses
                    isNullable: true,
                },
                {
                    name: 'timestamp',
                    type: 'timestamptz', // PostgreSQL-specific type for timezone-aware timestamps
                    default: 'CURRENT_TIMESTAMP',
                },
                {
                    name: 'success',
                    type: 'boolean',
                    isNullable: false,
                }
            ],
            foreignKeys: [
                {
                    columnNames: ['user_id'],
                    referencedTableName: 'users',
                    referencedColumnNames: ['id'],
                    onDelete: 'CASCADE',
                }
            ]
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('auth_logs');
    }
}