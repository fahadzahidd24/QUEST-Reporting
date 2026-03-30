import { useDispatch, useSelector } from "react-redux";
import { User } from "@/interfaces/user.interface";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut } from "lucide-react";
import { setAuth, setToken, setUser } from "@/store/slices/user-slice";
import { useNavigate } from "react-router";
import { Button } from "../ui/button";

const Sidebar = () => {
  const user = useSelector((state: { user: { user: User } }) => state.user.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const handleLogout = () => {
    dispatch(setAuth(false));
    dispatch(setToken(""));
    dispatch(setUser({}));
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }
  return (
      <aside className="w-64 bg-[#3f8e9c] fixed text-white p-6 flex flex-col justify-between min-h-screen">
        <div>
          <img src="/icon.png" alt="Company Logo" className="h-25 mb-1 mx-auto" />
          <nav className="space-y-6">
            <Button onClick={()=> navigate(`/dashboard/${user?.role}`)} className="block py-2 px-4 rounded-md bg-[#fcce56] w-full cursor-pointer hover:bg-[#fcce56]/80">Dashboard</Button>
            {user?.role === "super-admin" && <Button onClick={()=> navigate(`/dashboard/${user?.role}/companies`)} className="block py-2 px-4 rounded-md bg-[#fcce56] w-full cursor-pointer hover:bg-[#fcce56]/80">Companies</Button>}
            {user?.role === "admin" && <Button onClick={()=> navigate(`/dashboard/${user?.role}/company-members`)} className="block py-2 px-4 rounded-md bg-[#fcce56] w-full cursor-pointer hover:bg-[#fcce56]/80">Members</Button>}
            {["chief", "executive", "director"].includes(user?.role || "") && (
              <>
                <Button onClick={() => navigate("/dashboard/tracking")} className="block py-2 px-4 rounded-md bg-[#fcce56] w-full cursor-pointer hover:bg-[#fcce56]/80">App-Open Tracking</Button>
                <Button onClick={() => navigate("/dashboard/sales-tracking")} className="block py-2 px-4 rounded-md bg-[#fcce56] w-full cursor-pointer hover:bg-[#fcce56]/80">Sales Tracking</Button>
              </>
            )}
          </nav>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger className="focus:outline-none flex items-center space-x-2 p-3 bg-[#fcce56] rounded-md cursor-pointer">
            <Avatar className="border border-gray-300 shadow-sm">
              <AvatarImage
                src={`${import.meta.env.VITE_SERVER_URL_PUBLIC}${user?.profilePic}`}
                alt={user?.fullName || "User"}
                className="object-cover"
              />
              <AvatarFallback className="bg-[#fcce56] text-white font-medium">
                {user?.fullName?.charAt(0).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <span>{user?.fullName}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40 bg-white shadow-lg rounded-md">
            <DropdownMenuItem onClick={handleLogout} className="flex items-center space-x-2 cursor-pointer px-3 py-2 hover:bg-gray-100 rounded-md">
              <LogOut  size={16} className="text-red-500" />
              <span className="text-gray-800">Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </aside>
  );
};

export default Sidebar;