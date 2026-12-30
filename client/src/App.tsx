import { BrowserRouter, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { ComingSoonPage } from "./pages/ComingSoonPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";

const upcomingPages = [
  { path: "residents/*", title: "Residents" },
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