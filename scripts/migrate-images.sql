-- Migration to add image_url columns to categories and medicines tables
ALTER TABLE categories ADD COLUMN image_url TEXT AFTER description;
ALTER TABLE medicines ADD COLUMN image_url TEXT AFTER price;
