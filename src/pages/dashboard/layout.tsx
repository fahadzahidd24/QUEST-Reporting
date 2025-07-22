import Sidebar from "@/components/common/Sidebar";
import { Outlet, useLocation } from "react-router";

const DashboardLayout = () => {
  // get url using react router
  const route = useLocation();
  console.log({route: route.pathname});
  return (
    <>
     <div className="min-h-screen bg-white flex">
      <Sidebar />
      <Outlet />
     </div>
    </>
  );
};

export default DashboardLayout;
