-- Owner: Member 10
-- CloudDB Sentinel | S.P. Apparel Fabric & Accessories Inventory System
-- ADBMS Concept: Automated Audit Logging (AFTER UPDATE Triggers)
-- Captures before/after JSON diffs on core business & security tables.

USE clouddb_sentinel;

DROP TRIGGER IF EXISTS trg_audit_products_update;
DROP TRIGGER IF EXISTS trg_audit_inventory_update;
DROP TRIGGER IF EXISTS trg_audit_sales_update;
DROP TRIGGER IF EXISTS trg_audit_purchases_update;
DROP TRIGGER IF EXISTS trg_audit_users_update;

DELIMITER $$

-- 1. Products Update Audit
CREATE TRIGGER trg_audit_products_update
AFTER UPDATE ON products
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'products',
        CAST(NEW.product_id AS CHAR),
        'UPDATE',
        JSON_OBJECT(
            'product_code', OLD.product_code,
            'product_name', OLD.product_name,
            'category_id', OLD.category_id,
            'base_price', OLD.base_price,
            'status', OLD.status
        ),
        JSON_OBJECT(
            'product_code', NEW.product_code,
            'product_name', NEW.product_name,
            'category_id', NEW.category_id,
            'base_price', NEW.base_price,
            'status', NEW.status
        ),
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Updated catalog item ', NEW.product_code, ' (price ', OLD.base_price, ' -> ', NEW.base_price, ')')
    );
END$$

-- 2. Inventory Quantity & Reorder Threshold Update Audit
CREATE TRIGGER trg_audit_inventory_update
AFTER UPDATE ON inventory
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'inventory',
        CAST(NEW.inventory_id AS CHAR),
        'UPDATE',
        JSON_OBJECT(
            'variant_id', OLD.variant_id,
            'quantity_on_hand', OLD.quantity_on_hand,
            'reorder_level', OLD.reorder_level
        ),
        JSON_OBJECT(
            'variant_id', NEW.variant_id,
            'quantity_on_hand', NEW.quantity_on_hand,
            'reorder_level', NEW.reorder_level
        ),
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT(
            'Inventory changed for variant #', NEW.variant_id,
            ': qty ', OLD.quantity_on_hand, ' -> ', NEW.quantity_on_hand
        )
    );
END$$

-- 3. Sales Status / Total Update Audit
CREATE TRIGGER trg_audit_sales_update
AFTER UPDATE ON sales
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'sales',
        CAST(NEW.sale_id AS CHAR),
        'UPDATE',
        JSON_OBJECT(
            'invoice_number', OLD.invoice_number,
            'total_amount', OLD.total_amount,
            'status', OLD.status
        ),
        JSON_OBJECT(
            'invoice_number', NEW.invoice_number,
            'total_amount', NEW.total_amount,
            'status', NEW.status
        ),
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Updated sale ', NEW.invoice_number, ' status ', OLD.status, ' -> ', NEW.status)
    );
END$$

-- 4. Purchases Status / Total Update Audit
CREATE TRIGGER trg_audit_purchases_update
AFTER UPDATE ON purchases
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'purchases',
        CAST(NEW.purchase_id AS CHAR),
        'UPDATE',
        JSON_OBJECT(
            'supplier_id', OLD.supplier_id,
            'total_amount', OLD.total_amount,
            'status', OLD.status
        ),
        JSON_OBJECT(
            'supplier_id', NEW.supplier_id,
            'total_amount', NEW.total_amount,
            'status', NEW.status
        ),
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Updated purchase #', NEW.purchase_id, ' status ', OLD.status, ' -> ', NEW.status)
    );
END$$

-- 5. Users Role / Active Flag Update Audit (never logs password_hash)
CREATE TRIGGER trg_audit_users_update
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
    INSERT INTO audit_logs (
        table_name, record_id, action_type, old_values, new_values,
        changed_by, db_user, summary
    )
    VALUES (
        'users',
        CAST(NEW.user_id AS CHAR),
        'UPDATE',
        JSON_OBJECT(
            'role_id', OLD.role_id,
            'email', OLD.email,
            'is_active', OLD.is_active
        ),
        JSON_OBJECT(
            'role_id', NEW.role_id,
            'email', NEW.email,
            'is_active', NEW.is_active
        ),
        @app_current_user_id,
        CURRENT_USER(),
        CONCAT('Updated user ', NEW.username, ' (role ', OLD.role_id, ' -> ', NEW.role_id, ')')
    );
END$$

DELIMITER ;
