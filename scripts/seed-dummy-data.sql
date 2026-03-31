-- Seed Categories
INSERT INTO categories (name, description) VALUES 
('Antibiotics', 'Medicines that destroy or slow down the growth of bacteria.'),
('Analgesics', 'Medicines used to achieve relief from pain.'),
('Vitamins & Supplements', 'Products intended to supplement the diet.'),
('Dermatologicals', 'Medicines for skin conditions.'),
('Cardiovascular', 'Medicines for heart and blood pressure.');

-- Seed Subcategories
INSERT INTO categories (name, parent_id, description) 
SELECT 'Penicillins', id, 'A group of antibiotics derived from Penicillium fungi.' 
FROM categories WHERE name = 'Antibiotics';

INSERT INTO categories (name, parent_id, description) 
SELECT 'NSAIDs', id, 'Nonsteroidal anti-inflammatory drugs to reduce pain and inflammation.' 
FROM categories WHERE name = 'Analgesics';

-- Seed Medicines
INSERT INTO medicines (name, generic_name, brand, manufacturer, category_id, barcode, sku, dosage_form, strength, prescription_required, price, description, created_by, updated_by)
SELECT 'Amoxicillin 500mg', 'Amoxicillin', 'Amoxil', 'GSK', id, '1000001', 'AMOX-500', 'Capsules', '500mg', 1, 15.50, 'Standard antibiotic for bacterial infections.', 1, 1 
FROM categories WHERE name = 'Penicillins';

INSERT INTO medicines (name, generic_name, brand, manufacturer, category_id, barcode, sku, dosage_form, strength, prescription_required, price, description, created_by, updated_by)
SELECT 'Paracetamol 500mg', 'Paracetamol', 'Panadol', 'GSK', id, '1000002', 'PARA-500', 'Tablets', '500mg', 0, 5.00, 'Common pain reliever and fever reducer.', 1, 1 
FROM categories WHERE name = 'Analgesics';

INSERT INTO medicines (name, generic_name, brand, manufacturer, category_id, barcode, sku, dosage_form, strength, prescription_required, price, description, created_by, updated_by)
SELECT 'Vitamin C 1000mg', 'Ascorbic Acid', 'Cebion', 'Merck', id, '1000003', 'VITC-1000', 'Effervescent Tablets', '1000mg', 0, 12.00, 'Immune system support.', 1, 1 
FROM categories WHERE name = 'Vitamins & Supplements';

INSERT INTO medicines (name, generic_name, brand, manufacturer, category_id, barcode, sku, dosage_form, strength, prescription_required, price, description, created_by, updated_by)
SELECT 'Ibuprofen 400mg', 'Ibuprofen', 'Advil', 'Pfizer', id, '1000004', 'IBU-400', 'Tablets', '400mg', 0, 8.50, 'Effective for inflammation and moderate pain.', 1, 1 
FROM categories WHERE name = 'NSAIDs';

-- Seed Inventory (Branch ID 1 is Main Branch)
INSERT INTO inventory (branch_id, medicine_id, quantity)
SELECT 1, id, 250 FROM medicines WHERE sku = 'AMOX-500';

INSERT INTO inventory (branch_id, medicine_id, quantity)
SELECT 1, id, 1200 FROM medicines WHERE sku = 'PARA-500';

INSERT INTO inventory (branch_id, medicine_id, quantity)
SELECT 1, id, 45 FROM medicines WHERE sku = 'VITC-1000'; -- Low stock example

INSERT INTO inventory (branch_id, medicine_id, quantity)
SELECT 1, id, 0 FROM medicines WHERE sku = 'IBU-400'; -- Out of stock example
