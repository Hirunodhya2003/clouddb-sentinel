-- Owner: Member 10
-- CloudDB Sentinel | S.P. Apparel Fabric & Accessories Inventory System
-- ADBMS Concept: Automated Audit Logging (AFTER DELETE Triggers)
-- Preserves full pre-deletion JSON snapshots for compliance & forensics.

USE clouddb_sentinel;

DROP TRIGGER IF EXISTS trg_audit_products_delete;
DROP TRIGGER IF EXISTS trg_audit_inventory_delete;
DROP TRIGGER IF EXISTS trg_audit_sales_delete;
DROP TRIGGER IF EXISTS trg_audit_purchases_delete;
DROP TRIGGER IF EXISTS trg_audit_users_delete;

DELIMITER $$

-- 1. Products Delete Audit
CREATE TRIGGER trg_audit_products_delete
AFTER DELETE ON products
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'products',
        CAST(OLD.product_id AS CHAR),
        'DELETE',
        JSON_OBJECT(
            'product_id', OLD.product_id,
            'product_code', OLD.product_code,
            'product_name', OLD.product_name,
            'category_id', OLD.category_id,
            'base_price', OLD.base_price,
            'status', OLD.status
        ),
        NULL,
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Deleted catalog item ', OLD.product_code, ' - ', OLD.product_name)
    );
END$$

-- 2. Inventory Delete Audit
CREATE TRIGGER trg_audit_inventory_delete
AFTER DELETE ON inventory
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'inventory',
        CAST(OLD.inventory_id AS CHAR),
        'DELETE',
        JSON_OBJECT(
            'inventory_id', OLD.inventory_id,
            'variant_id', OLD.variant_id,
            'quantity_on_hand', OLD.quantity_on_hand,
            'reorder_level', OLD.reorder_level
        ),
        NULL,
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Deleted inventory record #', OLD.inventory_id, ' for variant #', OLD.variant_id)
    );
END$$

-- 3. Sales Delete Audit
CREATE TRIGGER trg_audit_sales_delete
AFTER DELETE ON sales
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'sales',
        CAST(OLD.sale_id AS CHAR),
        'DELETE',
        JSON_OBJECT(
            'sale_id', OLD.sale_id,
            'customer_id', OLD.customer_id,
            'invoice_number', OLD.invoice_number,
            'total_amount', OLD.total_amount,
            'status', OLD.status
        ),
        NULL,
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Deleted sale invoice ', OLD.invoice_number)
    );
END$$

-- 4. Purchases Delete Audit
CREATE TRIGGER trg_audit_purchases_delete
AFTER DELETE ON purchases
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'purchases',
        CAST(OLD.purchase_id AS CHAR),
        'DELETE',
        JSON_OBJECT(
            'purchase_id', OLD.purchase_id,
            'supplier_id', OLD.supplier_id,
            'total_amount', OLD.total_amount,
            'status', OLD.status
        ),
        NULL,
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Deleted purchase order #', OLD.purchase_id)
    );
END$$

-- 5. Users Delete Audit
CREATE TRIGGER trg_audit_users_delete
AFTER DELETE ON users
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'users',
        CAST(OLD.user_id AS CHAR),
        'DELETE',
        JSON_OBJECT(
            'user_id', OLD.user_id,
            'role_id', OLD.role_id,
            'employee_code', OLD.employee_code,
            'email', OLD.email,
            'username', OLD.username
        ),
        NULL,
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Deleted user account ', OLD.username, ' (', OLD.employee_code, ')')
    );
END$$

DELIMITER ;
