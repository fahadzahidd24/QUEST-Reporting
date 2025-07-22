import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { User } from "@/interfaces/user.interface";
import { Loader2 } from "lucide-react";
import { DataTable } from "@/components/ui/data-table";
import { ColumnDef } from "@tanstack/react-table";

const columns: ColumnDef<User>[] = [
  {
    accessorKey: "fullName",
    header: "Name",
    cell: ({ row }) => (
      <span className="font-semibold text-gray-800">
        {row.original.fullName}
      </span>
    ),
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => (
      <span className="text-gray-600">{row.original.email}</span>
    ),
  },
  {
    accessorKey: "companyName",
    header: "Company",
    cell: ({ row }) => (
      <span className="text-gray-700">{row.original.companyName}</span>
    ),
  },
];
const SuperAdminCompanies = () => {
  const user = useSelector(
    (state: { user: { user: User } }) => state.user.user
  );
  const token = useSelector(
    (state: { user: { token: string } }) => state.user.token
  );
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState([]);

  console.log("companies", companies);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${import.meta.env.VITE_SERVER_URL}/admin/get-companies`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("response", response.data);
      setCompanies(response?.data?.admins);
    } catch (error) {
      console.error("Error fetching companies:", error);
      toast.error(
        (axios.isAxiosError(error) && error.response?.data?.message) ||
          "Something went wrong",
        { duration: 3000, style: { background: "#f44336", color: "#fff" } }
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  return (
    <div className="ml-64 flex flex-col bg-white p-8 w-full">
      <div className="text-left mb-6">
        <h1 className="text-4xl font-bold text-gray-900">
          Hi <span className="text-black">{user?.fullName}</span> 👋🏻,
        </h1>
        <p className="text-lg text-gray-600">
          {user?.role.charAt(0).toUpperCase() + user?.role.slice(1)} at QUEST
        </p>
      </div>

      <div className="border-t border-gray-300 mb-5"></div>
      <div className="flex justify-center">
        {loading ? (
          <div className="flex items-center justify-center">
            <Loader2 className="animate-spin text-gray-500" size={24} />
          </div>
        ) : (
          <div className="flex flex-col w-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-10">
              Companies
            </h2>
            {companies?.length > 0 ? <DataTable
              columns={columns}
              data={companies}
              // onClickRow={pressRowHandler}
            />: (
              <div className="flex items-center justify-center">
                <p className="text-gray-500">No company found</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SuperAdminCompanies;
