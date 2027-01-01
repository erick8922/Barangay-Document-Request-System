import { BrowserRouter, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { ComingSoonPage } from "./pages/ComingSoonPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ResidentDetailsPage } from "./pages/ResidentDetailsPage";
import { ResidentFormPage } from "./pages/ResidentFormPage";
import { ResidentsPage } from "./pages/ResidentsPage";

const upcomingPages = [
  { path: "requests/*", title: "Document Requests" },
  { path: "document-types", title: "Document Types" },
  { path: "reports", title: "Reports" },
  { path: "users", title: "User Management" },
  { path: "settings", title: "Settings" },
];

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<DashboardPage />} />
              <Route path="residents" element={<ResidentsPage />} />
              <Route path="residents/new" element={<ResidentFormPage />} />
              <Route path="residents/:id" element={<ResidentDetailsPage />} />
              <Route path="residents/:id/edit" element={<ResidentFormPage key="edit" />} />
              {upcomingPages.map((page) => (
                <Route
                  key={page.path}
                  path={page.path}
                  element={<ComingSoonPage title={page.title} />}
                />
              ))}
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}