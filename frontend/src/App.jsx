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
import CreateProduct from "./pages/products/CreateProduct";
import EditProduct from "./pages/products/EditProduct";
import ProductDetails from "./pages/products/ProductDetails";
import ProductList from "./pages/products/ProductList";
import RolesPage from "./pages/roles/RolesPage";
import SchemaViewer from "./pages/schema-viewer/SchemaViewer";
import SystemSettings from "./pages/settings/SystemSettings";
import UserFormPage from "./pages/users/UserFormpage";
import UserListPage from "./pages/users/UserList";
import UserProfilePage from "./pages/users/UserProfilePage";

function ForbiddenPage() {
  return (
    <main className="app-content">
      <div className="card">
        <h1>403 - Forbidden</h1>
        <p className="card-sub">
          You do not have the required S.P. Apparel role or permission to access this resource.
        </p>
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

        {/* Member 02: products, categories, schema viewer */}
        <Route path="/products" element={<ProductList />} />
        <Route path="/products/new" element={<CreateProduct />} />
        <Route path="/products/:id/edit" element={<EditProduct />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/categories" element={<CategoryList />} />
        <Route path="/categories/new" element={<CreateCategory />} />
        <Route path="/categories/:id/edit" element={<EditCategory />} />
        <Route path="/schema-viewer" element={<SchemaViewer />} />

        <Route path="/customers" element={<CustomerList />} />
        <Route path="/customers/new" element={<CreateCustomer />} />
        <Route path="/customers/:id/edit" element={<EditCustomer />} />
        <Route path="/customers/:id" element={<CustomerDetails />} />
        <Route path="/integrity-check" element={<IntegrityCheck />} />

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
