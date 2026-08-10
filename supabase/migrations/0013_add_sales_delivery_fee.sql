-- Migration: Add delivery_fee to sales table
-- Date: 2026-08-10

ALTER TABLE sales ADD COLUMN IF NOT EXISTS delivery_fee NUMERIC DEFAULT 0;
