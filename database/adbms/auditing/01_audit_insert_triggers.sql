-- Owner: Member 10
-- CloudDB Sentinel | S.P. Apparel Fabric & Accessories Inventory System
-- ADBMS Concept: Automated Audit Logging (AFTER INSERT Triggers)
-- Captures structured JSON snapshots on core fabric/accessories business tables.

USE clouddb_sentinel;

DROP TRIGGER IF EXISTS trg_audit_products_insert;
DROP TRIGGER IF EXISTS trg_audit_inventory_insert;
DROP TRIGGER IF EXISTS trg_audit_sales_insert;
DROP TRIGGER IF EXISTS trg_audit_purchases_insert;
DROP TRIGGER IF EXISTS trg_audit_users_insert;

DELIMITER $$

-- 1. Products (Fabric & Accessories Catalog)
CREATE TRIGGER trg_audit_products_insert
AFTER INSERT ON products
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'products',
        CAST(NEW.product_id AS CHAR),
        'INSERT',
        NULL,
        JSON_OBJECT(
            'product_id', NEW.product_id,
            'product_code', NEW.product_code,
            'product_name', NEW.product_name,
            'category_id', NEW.category_id,
            'base_price', NEW.base_price,
            'status', NEW.status
        ),
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Created catalog item ', NEW.product_code, ' - ', NEW.product_name)
    );
END$$

-- 2. Inventory (Fabric Rolls & Accessories Stock)
CREATE TRIGGER trg_audit_inventory_insert
AFTER INSERT ON inventory
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'inventory',
        CAST(NEW.inventory_id AS CHAR),
        'INSERT',
        NULL,
        JSON_OBJECT(
            'inventory_id', NEW.inventory_id,
            'variant_id', NEW.variant_id,
            'quantity_on_hand', NEW.quantity_on_hand,
            'reorder_level', NEW.reorder_level
        ),
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Initialized stock record for variant #', NEW.variant_id, ' qty=', NEW.quantity_on_hand)
    );
END$$

-- 3. Sales (Apparel & Accessory Dispatch / Orders)
CREATE TRIGGER trg_audit_sales_insert
AFTER INSERT ON sales
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'sales',
        CAST(NEW.sale_id AS CHAR),
        'INSERT',
        NULL,
        JSON_OBJECT(
            'sale_id', NEW.sale_id,
            'customer_id', NEW.customer_id,
            'invoice_number', NEW.invoice_number,
            'total_amount', NEW.total_amount,
            'status', NEW.status
        ),
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Recorded sale invoice ', NEW.invoice_number, ' total=', NEW.total_amount)
    );
END$$

-- 4. Purchases (Supplier Fabric & Trim Procurement)
CREATE TRIGGER trg_audit_purchases_insert
AFTER INSERT ON purchases
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'purchases',
        CAST(NEW.purchase_id AS CHAR),
        'INSERT',
        NULL,
        JSON_OBJECT(
            'purchase_id', NEW.purchase_id,
            'supplier_id', NEW.supplier_id,
            'total_amount', NEW.total_amount,
            'status', NEW.status
        ),
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Created purchase order #', NEW.purchase_id, ' for supplier #', NEW.supplier_id)
    );
END$$

-- 5. Users (RBAC Account Provisioning — excludes password_hash for security)
CREATE TRIGGER trg_audit_users_insert
AFTER INSERT ON users
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'users',
        CAST(NEW.user_id AS CHAR),
        'INSERT',
        NULL,
        JSON_OBJECT(
            'user_id', NEW.user_id,
            'role_id', NEW.role_id,
            'employee_code', NEW.employee_code,
            'email', NEW.email,
            'username', NEW.username,
            'is_active', NEW.is_active
        ),
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Provisioned user account ', NEW.username, ' (', NEW.employee_code, ')')
    );
END$$

DELIMITER ;
