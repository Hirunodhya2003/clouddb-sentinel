-- Owner: Member 10
-- CloudDB Sentinel | S.P. Apparel Fabric & Accessories Inventory System
-- ADBMS Audit Trigger Verification & Immutability Test Suite

USE clouddb_sentinel;

-- Set session actor for audit attribution
SET @app_current_user_id = 1;

-- 1. Verify all expected audit triggers exist in information_schema
SELECT
    TRIGGER_NAME,
    EVENT_MANIPULATION,
    EVENT_OBJECT_TABLE,
    ACTION_TIMING
FROM information_schema.TRIGGERS
WHERE TRIGGER_SCHEMA = 'clouddb_sentinel'
  AND TRIGGER_NAME LIKE 'trg_audit_%'
ORDER BY EVENT_OBJECT_TABLE, ACTION_TIMING, EVENT_MANIPULATION;

-- 2. Test INSERT -> UPDATE -> DELETE trigger chain on products (inside a rolled-back test or clean test row)
START TRANSACTION;

INSERT INTO categories (category_name, description)
VALUES ('Audit Test Fabric Category', 'Temporary category for audit trigger verification')
ON DUPLICATE KEY UPDATE description = VALUES(description);

SET @test_cat_id = (SELECT category_id FROM categories WHERE category_name = 'Audit Test Fabric Category' LIMIT 1);

INSERT INTO products (product_code, product_name, category_id, description, base_price, status)
VALUES ('SPA-AUD-TEST-001', 'Cotton Interlock 180 GSM Audit Sample', @test_cat_id, 'Audit verification sample', 1250.00, 'active');

SET @test_prod_id = LAST_INSERT_ID();

UPDATE products
SET base_price = 1390.00, status = 'inactive'
WHERE product_id = @test_prod_id;

DELETE FROM products
WHERE product_id = @test_prod_id;

-- Inspect the 3 audit records generated automatically by triggers
SELECT
    audit_id,
    table_name,
    record_id,
    action_type,
    old_values,
    new_values,
    changed_by,
    db_user,
    summary,
    created_at
FROM audit_logs
WHERE table_name = 'products'
  AND record_id = CAST(@test_prod_id AS CHAR)
ORDER BY audit_id ASC;

ROLLBACK;

-- 3. Summary breakdown of audit events by table and action type
SELECT
    table_name,
    action_type,
    COUNT(*) AS event_count,
    MAX(created_at) AS latest_event
FROM audit_logs
GROUP BY table_name, action_type
ORDER BY event_count DESC;
