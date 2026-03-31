ALTER TABLE orders ADD COLUMN address_id BIGINT AFTER user_id;
ALTER TABLE orders ADD CONSTRAINT fk_orders_address FOREIGN KEY (address_id) REFERENCES addresses(id) ON DELETE SET NULL;
