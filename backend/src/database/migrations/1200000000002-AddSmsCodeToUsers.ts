import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddSmsCodeToUsers1200000000002 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn('users', new TableColumn({
            name: 'sms_code',
            type: 'text',
            isNullable: true,
        }));

        await queryRunner.addColumn('users', new TableColumn({
            name: 'sms_code_expires_at',
            type: 'timestamp',
            isNullable: true,
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn('users', 'sms_code_expires_at');
        await queryRunner.dropColumn('users', 'sms_code');
    }
}