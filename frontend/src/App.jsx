import { Navigate, Route, Routes } from "react-router-dom";

import "./App.css";

import ErrorBoundary from "./components/common/ErrorBoundary";
import AppLayout from "./layouts/MainLayout";
import LoginPage from "./pages/auth/Login";
import ProtectedRoute from "./pages/auth/ProtectedRoute";
import SignUp from "./pages/auth/SignUp";
import AuditLogDetails from "./pages/audit-logs/AuditLogDetails";
import AuditLogList from "./pages/audit-logs/AuditLogList";
import CategoryList from "./pages/categories/CategoryList";
import CreateCategory from "./pages/categories/CreateCategory";
import EditCategory from "./pages/categories/EditCategory";
import CustomerDetails from "./pages/customers/CustomerDetails";
import CustomerList from "./pages/customers/CustomerList";
import CreateCustomer from "./pages/customers/CreateCustomer";
import EditCustomer from "./pages/customers/EditCustomer";
import Dashboard from "./pages/dashboard/Dashboard";
import BackupManagement from "./pages/database-admin/BackupManagement";
import DatabaseAdmin from "./pages/database-admin/DatabaseAdmin";
import RecoveryTest from "./pages/database-admin/RecoveryTest";
import IntegrityCheck from "./pages/integrity-check/IntegrityCheck";
import InventoryDetails from "./pages/inventory/InventoryDetails";
import InventoryHistory from "./pages/inventory/InventoryHistory";
import InventoryList from "./pages/inventory/InventoryList";
import LowStockItems from "./pages/inventory/LowStockItems";
import CreateProduct from "./pages/products/CreateProduct";
import EditProduct from "./pages/products/EditProduct";
import ProductDetails from "./pages/products/ProductDetails";
import ProductList from "./pages/products/ProductList";
import PurchaseList from "./pages/purchases/PurchaseList";
import RolesPage from "./pages/roles/RolesPage";
import SchemaViewer from "./pages/schema-viewer/SchemaViewer";
import SystemSettings from "./pages/settings/SystemSettings";
import StockAdjustment from "./pages/stock-movements/StockAdjustment";
import StockMovementList from "./pages/stock-movements/StockMovementList";
import StockReturn from "./pages/stock-movements/StockReturn";
import CreateSupplier from "./pages/suppliers/CreateSupplier";
import EditSupplier from "./pages/suppliers/EditSupplier";
import SupplierList from "./pages/suppliers/SupplierList";
import UserFormPage from "./pages/users/UserFormpage";
import UserListPage from "./pages/users/UserList";
import MyProfile from "./pages/users/MyProfile";
import UserProfilePage from "./pages/users/UserProfilePage";
import CreateVariant from "./pages/variants/CreateVariant";
import EditVariant from "./pages/variants/EditVariant";
import VariantDetails from "./pages/variants/VariantDetails";
import VariantList from "./pages/variants/VariantList";

function ForbiddenPage() {
  return (
    <main className="app-content" style={{ maxWidth: 560, margin: "48px auto" }}>
      <div className="card" style={{ display: "grid", gap: "14px" }}>
        <h1 style={{ margin: 0 }}>403 - Forbidden</h1>
        <p className="card-sub" style={{ margin: 0 }}>
          You do not have the required S.P. Apparel role or permission to access this resource.
        </p>
        <div className="m10-actions">
          <a className="btn-primary" href="/dashboard">Return to Dashboard</a>
          <a className="btn-secondary" href="/login">Switch Account</a>
        </div>
      </div>
    </main>
  );
}

function guard(permission, element) {
  return <ProtectedRoute permission={permission}>{element}</ProtectedRoute>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/403" element={<ForbiddenPage />} />

        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Fabric & Accessories Inventory Suite */}
          <Route path="/inventory" element={<InventoryList />} />
          <Route path="/inventory/low-stock" element={<LowStockItems />} />
          <Route path="/inventory/history" element={<InventoryHistory />} />
          <Route path="/inventory/:id" element={<InventoryDetails />} />

          <Route path="/products" element={<ProductList />} />
          <Route path="/products/new" element={<CreateProduct />} />
          <Route path="/products/:id/edit" element={<EditProduct />} />
          <Route path="/products/:id" element={<ProductDetails />} />

          <Route path="/variants" element={<VariantList />} />
          <Route path="/variants/new" element={<CreateVariant />} />
          <Route path="/variants/:id/edit" element={<EditVariant />} />
          <Route path="/variants/:id" element={<VariantDetails />} />

          <Route path="/categories" element={<CategoryList />} />
          <Route path="/categories/new" element={<CreateCategory />} />
          <Route path="/categories/:id/edit" element={<EditCategory />} />

          <Route path="/stock-movements" element={<StockMovementList />} />
          <Route path="/stock-adjustments" element={<StockAdjustment />} />
          <Route path="/stock-returns" element={<StockReturn />} />

          <Route path="/schema-viewer" element={<SchemaViewer />} />
          <Route path="/integrity-check" element={<IntegrityCheck />} />

          {/* Suppliers & Buyers (Export Apparel Partners) */}
          <Route path="/suppliers" element={<SupplierList />} />
          <Route path="/suppliers/new" element={<CreateSupplier />} />
          <Route path="/suppliers/:id/edit" element={<EditSupplier />} />
          <Route path="/purchases" element={<PurchaseList />} />

          <Route path="/buyers" element={<CustomerList />} />
          <Route path="/buyers/new" element={<CreateCustomer />} />
          <Route path="/buyers/:id/edit" element={<EditCustomer />} />
          <Route path="/buyers/:id" element={<CustomerDetails />} />
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/customers/new" element={<CreateCustomer />} />
          <Route path="/customers/:id/edit" element={<EditCustomer />} />
          <Route path="/customers/:id" element={<CustomerDetails />} />

          {/* Access Control & Own Profile */}
          <Route path="/profile" element={<MyProfile />} />
          <Route path="/users" element={guard("user:read", <UserListPage />)} />
          <Route path="/users/new" element={guard("user:create", <UserFormPage />)} />
          <Route path="/users/:id" element={guard("user:read", <UserProfilePage />)} />
          <Route path="/users/:id/edit" element={guard("user:update", <UserFormPage />)} />
          <Route path="/roles" element={guard("role:read", <RolesPage />)} />

          {/* Member 10: Auditing, Backup & Recovery, System Settings */}
          <Route path="/audit-logs" element={guard("VIEW_AUDIT_LOGS", <AuditLogList />)} />
          <Route path="/audit-logs/:id" element={guard("VIEW_AUDIT_LOGS", <AuditLogDetails />)} />
          <Route path="/database-admin" element={guard("MANAGE_SETTINGS", <DatabaseAdmin />)} />
          <Route path="/database-admin/backups" element={guard("MANAGE_SETTINGS", <BackupManagement />)} />
          <Route path="/database-admin/recovery-tests" element={guard("MANAGE_SETTINGS", <RecoveryTest />)} />
          <Route path="/settings" element={guard("MANAGE_SETTINGS", <SystemSettings />)} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}
