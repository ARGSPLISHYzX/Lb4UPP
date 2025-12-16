import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddPhoneAnd2faSecretToUsers1200000000001 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn('users', new TableColumn({
            name: 'phone',
            type: 'text',
            isNullable: true,
        }));

        await queryRunner.addColumn('users', new TableColumn({
            name: '2fa_secret',
            type: 'text',
            isNullable: true,
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn('users', '2fa_secret');
        await queryRunner.dropColumn('users', 'phone');
    }
}