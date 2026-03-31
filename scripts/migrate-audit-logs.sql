-- Migration to add metadata column to audit_logs table
ALTER TABLE audit_logs ADD COLUMN metadata TEXT AFTER entity_id;
