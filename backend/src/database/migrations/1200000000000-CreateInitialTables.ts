import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateInitialTables1200000000000 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create roles table
        await queryRunner.createTable(new Table({
            name: 'roles',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'name',
                    type: 'varchar',
                    length: '100',
                    isNullable: false,
                }
            ]
        }));

        // Create users table
        await queryRunner.createTable(new Table({
            name: 'users',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'login',
                    type: 'varchar',
                    length: '255',
                    isNullable: false,
                },
                {
                    name: 'password_hash',
                    type: 'varchar',
                    length: '255',
                    isNullable: false,
                },
                {
                    name: 'role_id',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'created_at',
                    type: 'timestamp',
                    default: 'CURRENT_TIMESTAMP',
                    isNullable: false,
                }
            ]
        }));

        // Create profiles table
        await queryRunner.createTable(new Table({
            name: 'profiles',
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
                    isNullable: true,
                },
                {
                    name: 'full_name',
                    type: 'varchar',
                    length: '255',
                    isNullable: true,
                },
                {
                    name: 'email',
                    type: 'varchar',
                    length: '255',
                    isNullable: true,
                },
                {
                    name: 'phone',
                    type: 'varchar',
                    length: '50',
                    isNullable: true,
                }
            ]
        }));

        // Create warehouses table
        await queryRunner.createTable(new Table({
            name: 'warehouses',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'name',
                    type: 'varchar',
                    length: '255',
                    isNullable: false,
                },
                {
                    name: 'address',
                    type: 'text',
                    isNullable: true,
                }
            ]
        }));

        // Create zones table
        await queryRunner.createTable(new Table({
            name: 'zones',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'warehouse_id',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'name',
                    type: 'varchar',
                    length: '255',
                    isNullable: false,
                }
            ]
        }));

        // Create locations table
        await queryRunner.createTable(new Table({
            name: 'locations',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'zone_id',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'code',
                    type: 'varchar',
                    length: '100',
                    isNullable: false,
                },
                {
                    name: 'type',
                    type: 'varchar',
                    length: '50',
                    isNullable: true,
                }
            ]
        }));

        // Create products table
        await queryRunner.createTable(new Table({
            name: 'products',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'sku',
                    type: 'varchar',
                    length: '100',
                    isNullable: false,
                },
                {
                    name: 'name',
                    type: 'varchar',
                    length: '255',
                    isNullable: false,
                },
                {
                    name: 'category',
                    type: 'varchar',
                    length: '100',
                    isNullable: true,
                },
                {
                    name: 'created_at',
                    type: 'timestamp',
                    default: 'CURRENT_TIMESTAMP',
                    isNullable: false,
                }
            ]
        }));

        // Create batches table
        await queryRunner.createTable(new Table({
            name: 'batches',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'product_id',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'warehouse_id',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'location_id',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'supplier',
                    type: 'varchar',
                    length: '255',
                    isNullable: true,
                },
                {
                    name: 'production_date',
                    type: 'date',
                    isNullable: true,
                },
                {
                    name: 'expiry_date',
                    type: 'date',
                    isNullable: true,
                },
                {
                    name: 'quantity',
                    type: 'integer',
                    default: 0,
                    isNullable: false,
                }
            ]
        }));

        // Create serial_numbers table
        await queryRunner.createTable(new Table({
            name: 'serial_numbers',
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
                    isNullable: true,
                },
                {
                    name: 'value',
                    type: 'varchar',
                    length: '255',
                    isNullable: false,
                }
            ]
        }));

        // Create documents table
        await queryRunner.createTable(new Table({
            name: 'documents',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'type',
                    type: 'varchar',
                    length: '50',
                    isNullable: false,
                },
                {
                    name: 'status',
                    type: 'varchar',
                    length: '50',
                    default: "'draft'",
                    isNullable: false,
                },
                {
                    name: 'created_by',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'created_at',
                    type: 'timestamp',
                    default: 'CURRENT_TIMESTAMP',
                    isNullable: false,
                }
            ]
        }));

        // Create document_items table
        await queryRunner.createTable(new Table({
            name: 'document_items',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'document_id',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'batch_id',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'quantity_expected',
                    type: 'integer',
                    default: 0,
                    isNullable: false,
                },
                {
                    name: 'quantity_actual',
                    type: 'integer',
                    default: 0,
                    isNullable: false,
                }
            ]
        }));

        // Create inventory_check table
        await queryRunner.createTable(new Table({
            name: 'inventory_check',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'warehouse_id',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'started_by',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'completed_by',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'status',
                    type: 'varchar',
                    length: '50',
                    default: "'in_progress'",
                    isNullable: false,
                },
                {
                    name: 'created_at',
                    type: 'timestamp',
                    default: 'CURRENT_TIMESTAMP',
                    isNullable: false,
                },
                {
                    name: 'completed_at',
                    type: 'timestamp',
                    isNullable: true,
                }
            ]
        }));

        // Create inventory_items table
        await queryRunner.createTable(new Table({
            name: 'inventory_items',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'inventory_id',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'product_id',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'location_id',
                    type: 'integer',
                    isNullable: true,
                },
                {
                    name: 'quantity_system',
                    type: 'integer',
                    default: 0,
                    isNullable: false,
                },
                {
                    name: 'quantity_actual',
                    type: 'integer',
                    default: 0,
                    isNullable: false,
                }
            ]
        }));

        // Create system_logs table
        await queryRunner.createTable(new Table({
            name: 'system_logs',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'level',
                    type: 'varchar',
                    length: '20',
                    isNullable: false,
                },
                {
                    name: 'message',
                    type: 'text',
                    isNullable: true,
                },
                {
                    name: 'source',
                    type: 'varchar',
                    length: '255',
                    isNullable: true,
                },
                {
                    name: 'created_at',
                    type: 'timestamp',
                    default: 'CURRENT_TIMESTAMP',
                    isNullable: false,
                }
            ]
        }));

        // Create settings table
        await queryRunner.createTable(new Table({
            name: 'settings',
            columns: [
                {
                    name: 'id',
                    type: 'integer',
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: 'increment',
                },
                {
                    name: 'key',
                    type: 'varchar',
                    length: '255',
                    isNullable: false,
                    isUnique: true,
                },
                {
                    name: 'value',
                    type: 'text',
                    isNullable: true,
                },
                {
                    name: 'description',
                    type: 'text',
                    isNullable: true,
                }
            ]
        }));

        // Create notifications table
        await queryRunner.createTable(new Table({
            name: 'notifications',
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
                    isNullable: true,
                },
                {
                    name: 'channel',
                    type: 'varchar',
                    length: '50',
                    isNullable: true,
                },
                {
                    name: 'message',
                    type: 'text',
                    isNullable: true,
                },
                {
                    name: 'is_read',
                    type: 'boolean',
                    default: false,
                    isNullable: false,
                },
                {
                    name: 'created_at',
                    type: 'timestamp',
                    default: 'CURRENT_TIMESTAMP',
                    isNullable: false,
                }
            ]
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('notifications');
        await queryRunner.dropTable('settings');
        await queryRunner.dropTable('system_logs');
        await queryRunner.dropTable('inventory_items');
        await queryRunner.dropTable('inventory_check');
        await queryRunner.dropTable('document_items');
        await queryRunner.dropTable('documents');
        await queryRunner.dropTable('serial_numbers');
        await queryRunner.dropTable('batches');
        await queryRunner.dropTable('products');
        await queryRunner.dropTable('locations');
        await queryRunner.dropTable('zones');
        await queryRunner.dropTable('warehouses');
        await queryRunner.dropTable('profiles');
        await queryRunner.dropTable('users');
        await queryRunner.dropTable('roles');
    }
}