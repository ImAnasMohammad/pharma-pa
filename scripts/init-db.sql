-- RBAC System
CREATE TABLE IF NOT EXISTS roles (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(100) UNIQUE NOT NULL,
 description TEXT,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS permissions (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(150) UNIQUE NOT NULL,
 description TEXT
);

CREATE TABLE IF NOT EXISTS role_permissions (
 role_id BIGINT,
 permission_id BIGINT,
 PRIMARY KEY (role_id, permission_id),
 FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
 FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

-- Branch System
CREATE TABLE IF NOT EXISTS branches (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(200),
 address TEXT,
 phone VARCHAR(20),
 city VARCHAR(100),
 state VARCHAR(100),
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users
CREATE TABLE IF NOT EXISTS users (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(200),
 email VARCHAR(200) UNIQUE,
 phone VARCHAR(20) UNIQUE,
 password_hash TEXT,
 role_id BIGINT,
 branch_id BIGINT,
 google_id VARCHAR(255),
 is_active BOOLEAN DEFAULT TRUE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY (role_id) REFERENCES roles(id),
 FOREIGN KEY (branch_id) REFERENCES branches(id)
);

-- Categories
CREATE TABLE IF NOT EXISTS categories (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(200),
 parent_id BIGINT NULL,
 description TEXT,
 image_url TEXT,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (parent_id) REFERENCES categories(id)
);

-- Medicines
CREATE TABLE IF NOT EXISTS medicines (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(255),
 generic_name VARCHAR(255),
 brand VARCHAR(255),
 manufacturer VARCHAR(255),
 category_id BIGINT,
 barcode VARCHAR(150),
 sku VARCHAR(150),
 dosage_form VARCHAR(100),
 strength VARCHAR(100),
 prescription_required BOOLEAN,
 price DECIMAL(10,2) NOT NULL,
 image_url TEXT,
 description TEXT,
 created_by BIGINT,
 updated_by BIGINT,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY (category_id) REFERENCES categories(id),
 FOREIGN KEY (created_by) REFERENCES users(id),
 INDEX idx_barcode(barcode)
);

-- Suppliers
CREATE TABLE IF NOT EXISTS suppliers (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(200),
 contact_person VARCHAR(200),
 phone VARCHAR(20),
 address TEXT
);

-- Medicine Batch Table
CREATE TABLE IF NOT EXISTS medicine_batches (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 medicine_id BIGINT,
 batch_number VARCHAR(100),
 expiry_date DATE,
 purchase_price DECIMAL(10,2),
 quantity INT,
 supplier_id BIGINT,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (medicine_id) REFERENCES medicines(id),
 FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
);

-- Inventory
CREATE TABLE IF NOT EXISTS inventory (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 branch_id BIGINT,
 medicine_id BIGINT,
 quantity INT,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 FOREIGN KEY (branch_id) REFERENCES branches(id),
 FOREIGN KEY (medicine_id) REFERENCES medicines(id)
);

-- Orders
CREATE TABLE IF NOT EXISTS orders (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT,
 branch_id BIGINT,
 order_type ENUM('online','walkin'),
 total_amount DECIMAL(10,2),
 status VARCHAR(50),
 created_by BIGINT,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(id),
 FOREIGN KEY (branch_id) REFERENCES branches(id)
);

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 order_id BIGINT,
 medicine_id BIGINT,
 quantity INT,
 price DECIMAL(10,2),
 FOREIGN KEY (order_id) REFERENCES orders(id),
 FOREIGN KEY (medicine_id) REFERENCES medicines(id)
);

-- Delivery Partners
CREATE TABLE IF NOT EXISTS delivery_partners (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(150),
 api_key TEXT,
 api_secret TEXT,
 is_active BOOLEAN DEFAULT TRUE
);

-- Shipments
CREATE TABLE IF NOT EXISTS shipments (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 order_id BIGINT,
 delivery_partner_id BIGINT,
 tracking_id VARCHAR(150),
 awb_code VARCHAR(150),
 status VARCHAR(50),
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (order_id) REFERENCES orders(id),
 FOREIGN KEY (delivery_partner_id) REFERENCES delivery_partners(id)
);

-- Homepage Sliders
CREATE TABLE IF NOT EXISTS sliders (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 title VARCHAR(200),
 subtitle VARCHAR(200),
 image_url TEXT,
 redirect_url TEXT,
 display_order INT,
 is_active BOOLEAN DEFAULT TRUE
);

-- Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT,
 action VARCHAR(100),
 entity_type VARCHAR(100),
 entity_id BIGINT,
 metadata TEXT,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Seed Initial Roles
INSERT INTO roles (name, description) VALUES 
('Admin', 'Full system access'),
('Manager', 'Management access to branches and inventory'),
('Employee', 'Staff access for billing and stock management'),
('DeliveryPartner', 'Logistics access for shipments'),
('Customer', 'Frontend ordering access')
ON DUPLICATE KEY UPDATE name=name;

-- Seed Permissions
INSERT INTO permissions (name, description) VALUES
('manage_medicines', 'Create, update, and delete medicines'),
('view_inventory', 'View stock levels across branches'),
('manage_inventory', 'Update stock and handle batch entries'),
('manage_orders', 'Process and update order statuses'),
('manage_users', 'Handle user accounts and role assignments'),
('view_reports', 'Access analytics and sales reports'),
('manage_delivery', 'Assign and track shipments')
ON DUPLICATE KEY UPDATE name=name;

-- Link Permissions to Roles
-- Admin gets everything (handled in code logic too, but good for DB parity)
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p WHERE r.name = 'Admin';

-- Manager permissions
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.name = 'Manager' AND p.name IN ('manage_medicines', 'view_inventory', 'manage_inventory', 'manage_orders', 'view_reports');

-- Employee permissions
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.name = 'Employee' AND p.name IN ('view_inventory', 'manage_inventory', 'manage_orders');

-- Seed Sample Branch
INSERT INTO branches (name, address, city, state) 
VALUES ('Main Branch', '123 Pharma St', 'New York', 'NY')
ON DUPLICATE KEY UPDATE name=name;

