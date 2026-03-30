/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { PersonStanding } from "lucide-react";
import { User } from "@/interfaces/user.interface";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { ColumnDef } from "@tanstack/react-table";
import { useNavigate, useParams } from "react-router";
import { annualPremiumField, reportingApi } from "@/constants/reportingApi";
import { formatNumber } from "@/utils/formatNumber";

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
  //  {
  //   accessorKey: "utcCode",
  //   header: "UTC Code",
  //   cell: ({ row }) => (
  //     <span className="text-gray-600">{row.original.utcCode}</span>
  //   ),
  // },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => (
      <span className="uppercase text-gray-700 font-medium bg-gray-100 px-3 py-1 rounded-lg shadow-sm">
        {row.original.role}
      </span>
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

const DirectorView = () => {
  const user = useSelector(
    (state: { user: { user: User } }) => state.user.user
  );
  const token = useSelector(
    (state: { user: { token: string } }) => state.user.token
  );
  const navigate = useNavigate();
  const [executives, setExecutives] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [agents, setAgents] = useState<User[]>([]);
  const [annualPAS, setAnnualPAS] = useState<any>(null);
  const { id, name } = useParams();
  console.log("name", name);

  const fetchExecutives = async () => {
    setLoading(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_SERVER_URL}/get-executives`,
        { directorId: id ? id : user._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setExecutives(response?.data?.executives);
      if(response?.data?.agents?.length > 0){
        setAgents(response?.data?.agents);
      }
    } catch (error) {
      toast.error(
        (axios.isAxiosError(error) && error.response?.data?.message) ||
          "Something went wrong",
        { duration: 3000, style: { background: "#f44336", color: "#fff" } }
      );
    } finally {
      setLoading(false);
    }
  };

  const getAnnualPASForAgent = async () => {
    try {
      setLoading(true);
      const responseAnnualPAS = await axios.post(
              `${import.meta.env.VITE_SERVER_URL}${reportingApi.annualYtdAgents}`,
              {
                agentIds: agents,
              },{
                headers: {
                  Authorization: `Bearer ${user?.token}`,
                },
              }
            );
            setAnnualPAS(responseAnnualPAS?.data?.pas);
    } catch (error) {
      console.error("Error fetching annual PAS data:", error);
      toast.error(
        (axios.isAxiosError(error) && error.response?.data?.message) ||
          "Something went wrong",
        { duration: 3000, style: { background: "#f44336", color: "#fff" } }
      );
    }finally{
      setLoading(false);
    }
  }

  useEffect(() => {
    if(agents.length > 0){ 
      getAnnualPASForAgent();
    }else{
    fetchExecutives();
    }
  }, [agents]);


  const pressRowHandler = (row: any) => {
    console.log("row", row);
    navigate(`/dashboard/executive/${row?._id}/${row?.fullName}`);
  };

  return (
    <div className="ml-64 flex flex-col bg-white p-8 w-full">
      <div className="text-left">
        <h1 className="text-4xl font-bold text-gray-900">
          Hi <span className="text-black">{user?.fullName}</span> 👋🏻,
        </h1>
        <p className="text-lg text-gray-600">
          {user?.role.charAt(0).toUpperCase() + user?.role.slice(1)} at{" "}
          {user?.companyName}
        </p>
      </div>
      <div className="border-t border-gray-300 mt-4"></div>

        {/* //viewing {name}'s managers */}
        {(id && name) && <div className="text-left mt-2">
        <h1 className="text-xl font-bold text-gray-900">
          Viewing {name}'s executives
        </h1>
      </div>}

      <div className="flex flex-col bg-white p-8 w-full">
        {loading ? (
          <div className="flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            <Card className="bg-gradient-to-r from-[#3f8e9c] to-[#629def] shadow-xl p-6 rounded-xl mb-8 w-[40%] text-white">
              <CardHeader className="flex items-center space-x-3">
                <PersonStanding className="text-white" size={32} />
                <CardTitle className="text-xl font-bold">
                  Total Executives
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-extrabold">{executives.length}</p>
              </CardContent>
            </Card>

              {/* dashboard analytics card  */}
              <h2 className="text-2xl font-bold text-gray-900 mt-6">Annual Analytics to Date</h2>
      <div className="grid grid-cols-1 gap-4 mt-4 md:grid-cols-2 xl:grid-cols-5">
        <div className="bg-[#3f8e9c] rounded-lg shadow-md p-6">
          <h2 className="text-lg font-bold text-white mb-2">Sales (RM) Total</h2>
          {loading ? (
            <div className="flex items-center justify-start">
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          ) : (
            <p className="text-2xl font-bold text-white ">RM {formatNumber(annualPAS?.[annualPremiumField])}</p>
          )}
        </div>
        <div className="bg-[#3f8e9c] rounded-lg shadow-md p-6">
          <h2 className="text-lg font-bold text-white mb-2"># of Prospecting</h2>
          {loading ? (
            <div className="flex items-center justify-start">
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          ) : (
            <p className="text-2xl font-bold text-white ">{formatNumber(annualPAS?.p_yearly)}</p>
          )}
        </div>
        <div className="bg-[#3f8e9c] rounded-lg shadow-md p-6">
          <h2 className="text-lg font-bold text-white mb-2"># of Appointments</h2>
          {loading ? (
            <div className="flex items-center justify-start">
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          ) : (
            <p className="text-2xl font-bold text-white ">{formatNumber(annualPAS?.a_yearly)}</p>
          )}
        </div>
        <div className="bg-[#3f8e9c] rounded-lg shadow-md p-6">
          <h2 className="text-lg font-bold text-white mb-2"># of Presentations</h2>
          {loading ? (
            <div className="flex items-center justify-start">
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          ) : (
            <p className="text-2xl font-bold text-white ">{formatNumber(annualPAS?.pr_yearly)}</p>
          )}
        </div>
        <div className="bg-[#3f8e9c] rounded-lg shadow-md p-6">
          <h2 className="text-lg font-bold text-white mb-2"># of Contracts</h2>
          {loading ? (
            <div className="flex items-center justify-start">
            <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          ) : (
            <p className="text-2xl font-bold text-white ">{formatNumber(annualPAS?.c_yearly)}</p>
          )}
        </div>
      </div>

            {executives.length > 0 ? (
              <div className="container py-10 w-full">
                <h2 className="text-3xl font-bold text-gray-800 mb-6">
                  Executives
                </h2>
                <DataTable
                  columns={columns}
                  data={executives}
                  onClickRow={pressRowHandler}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center mt-10">
                <p className="text-2xl font-semibold text-gray-800">
                  No executives assigned to you yet
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DirectorView;
