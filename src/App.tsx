import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import Login from "./pages/auth/login";
import { Toaster } from "./components/ui/sonner";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { setAuth, setToken, setUser } from "./store/slices/user-slice";
import UnprotectedRoute from "./guard/unprotected-route";
import ProtectedRoute from "./guard/protected-route";
import Page404 from "./pages/NotFound/page404";
import DashboardLayout from "./pages/dashboard/layout";
import DirectorView from "./pages/dashboard/directorView";
import ExecutiveView from "./pages/dashboard/executiveView";
import { User } from "./interfaces/user.interface";
import ManagerView from "./pages/dashboard/managerView";
import AgentView from "./pages/dashboard/agentView";
import Report from "./pages/dashboard/report";
import BulkReport from "./pages/dashboard/bulkReport";
import SuperAdmin from "./pages/dashboard/superAdmin";
import SuperAdminCompanies from "./pages/dashboard/superAdminCompanies";
import Admin from "./pages/dashboard/admin";
import CompanyMembers from "./pages/dashboard/companyMembers";
import ChiefView from "./pages/dashboard/chiefView";
import Tracking from "./pages/dashboard/tracking";
import SalesTracking from "./pages/dashboard/salesTracking";

function App() {
  const dispatch = useDispatch();
  const user = useSelector((state: { user: { user: User } }) => state.user.user);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    if (token && user) {
      dispatch(setToken(token));
      dispatch(setAuth(true));
      dispatch(setUser(JSON.parse(user)));
    }
  }, [dispatch]);

  return (
    <>
      <Toaster />
      <BrowserRouter>
        <Routes>
          {/* Unprotected Routes */}
          <Route element={<UnprotectedRoute />}>
            <Route path="/login" element={<Login />} />
          </Route>

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Navigate to={`/dashboard/${user?.role}`} replace />} />
            <Route path="/report/:name/:monthvalue/:monthlabel/:yearvalue/:agentId/:managerId" element={<Report />} />
            <Route path="/report/:name/:monthvalue/:monthlabel/:yearvalue/:agentId" element={<Report />} />
            <Route path="/bulk-report" element={<BulkReport />} />

            {/* Dashboard as Parent Route */}
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<p>Welcome to Dashboard</p>} />
              <Route path="chief" element={<ChiefView />} />
              <Route path="director" element={<DirectorView />} />
              <Route path="director/:id/:name" element={<DirectorView />} />
              <Route path="executive" element={<ExecutiveView />} />
              <Route path="executive/:id/:name" element={<ExecutiveView />} />
              <Route path="manager" element={<ManagerView />} />
              <Route path="manager/:id/:name" element={<ManagerView />} />
              <Route path="agent" element={<AgentView />} />
              <Route path="agent/:id/:name/:managerId" element={<AgentView />} />
              <Route path="super-admin" element={<SuperAdmin />} />
              <Route path="super-admin/companies" element={<SuperAdminCompanies />} />
              <Route path="admin" element={<Admin />} />
              <Route path="admin/company-members" element={<CompanyMembers />} />
              <Route path="tracking" element={<Tracking />} />
              <Route path="sales-tracking" element={<SalesTracking />} />
            </Route>
          </Route>

          {/* Catch-All Route */}
          <Route path="*" element={<Page404 />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
