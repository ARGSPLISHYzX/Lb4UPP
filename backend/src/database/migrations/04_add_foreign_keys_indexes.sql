-- Add foreign key constraints
ALTER TABLE profiles ADD CONSTRAINT fk_profiles_user_id FOREIGN KEY (user_id) REFERENCES users(id);
ALTER TABLE users ADD CONSTRAINT fk_users_role_id FOREIGN KEY (role_id) REFERENCES roles(id);
ALTER TABLE zones ADD CONSTRAINT fk_zones_warehouse_id FOREIGN KEY (warehouse_id) REFERENCES warehouses(id);
ALTER TABLE locations ADD CONSTRAINT fk_locations_zone_id FOREIGN KEY (zone_id) REFERENCES zones(id);
ALTER TABLE batches ADD CONSTRAINT fk_batches_product_id FOREIGN KEY (product_id) REFERENCES products(id);
ALTER TABLE batches ADD CONSTRAINT fk_batches_warehouse_id FOREIGN KEY (warehouse_id) REFERENCES warehouses(id);
ALTER TABLE batches ADD CONSTRAINT fk_batches_location_id FOREIGN KEY (location_id) REFERENCES locations(id);
ALTER TABLE serial_numbers ADD CONSTRAINT fk_serial_numbers_batch_id FOREIGN KEY (batch_id) REFERENCES batches(id);
ALTER TABLE documents ADD CONSTRAINT fk_documents_created_by FOREIGN KEY (created_by) REFERENCES users(id);
ALTER TABLE document_items ADD CONSTRAINT fk_document_items_document_id FOREIGN KEY (document_id) REFERENCES documents(id);
ALTER TABLE document_items ADD CONSTRAINT fk_document_items_batch_id FOREIGN KEY (batch_id) REFERENCES batches(id);
ALTER TABLE inventory_check ADD CONSTRAINT fk_inventory_check_warehouse_id FOREIGN KEY (warehouse_id) REFERENCES warehouses(id);
ALTER TABLE inventory_check ADD CONSTRAINT fk_inventory_check_started_by FOREIGN KEY (started_by) REFERENCES users(id);
ALTER TABLE inventory_check ADD CONSTRAINT fk_inventory_check_completed_by FOREIGN KEY (completed_by) REFERENCES users(id);
ALTER TABLE inventory_items ADD CONSTRAINT fk_inventory_items_inventory_id FOREIGN KEY (inventory_id) REFERENCES inventory_check(id);
ALTER TABLE inventory_items ADD CONSTRAINT fk_inventory_items_product_id FOREIGN KEY (product_id) REFERENCES products(id);
ALTER TABLE inventory_items ADD CONSTRAINT fk_inventory_items_location_id FOREIGN KEY (location_id) REFERENCES locations(id);
ALTER TABLE notifications ADD CONSTRAINT fk_notifications_user_id FOREIGN KEY (user_id) REFERENCES users(id);

-- Add unique indexes
CREATE UNIQUE INDEX idx_serial_numbers_value ON serial_numbers(value);
CREATE UNIQUE INDEX idx_batches_composite ON batches(product_id, warehouse_id, location_id, production_date);