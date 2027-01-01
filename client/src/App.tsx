import { BrowserRouter, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { ComingSoonPage } from "./pages/ComingSoonPage";
import { DashboardPage } from "./pages/DashboardPage";
import { DocumentTypesPage } from "./pages/DocumentTypesPage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ReportsPage } from "./pages/ReportsPage";
import { RequestDetailsPage } from "./pages/RequestDetailsPage";
import { RequestFormPage } from "./pages/RequestFormPage";
import { RequestsPage } from "./pages/RequestsPage";
import { ResidentDetailsPage } from "./pages/ResidentDetailsPage";
import { ResidentFormPage } from "./pages/ResidentFormPage";
import { ResidentsPage } from "./pages/ResidentsPage";

const upcomingPages = [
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
              <Route path="requests" element={<RequestsPage />} />
              <Route path="requests/new" element={<RequestFormPage />} />
              <Route path="requests/:id" element={<RequestDetailsPage />} />
              <Route path="requests/:id/edit" element={<RequestFormPage key="edit" />} />
              <Route path="document-types" element={<DocumentTypesPage />} />
              <Route path="reports" element={<ReportsPage />} />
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