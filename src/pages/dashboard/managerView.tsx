/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PersonStanding, FileText } from "lucide-react";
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

const ManagerView = () => {
  const user = useSelector(
    (state: { user: { user: User } }) => state.user.user
  );
  const token = useSelector(
    (state: { user: { token: string } }) => state.user.token
  );
  
  const navigate = useNavigate();
  const { id, name } = useParams();
  const [agents, setAgents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [annualPAS, setAnnualPAS] = useState<any>(null);
  const [showMonthModal, setShowMonthModal] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());


  const fetchAgents = async () => {
    setLoading(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_SERVER_URL}/get-agents`,
        { managerId: id ? id : user._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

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
                agentIds: agents?.map((agent) => agent._id),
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
      fetchAgents();
    }
  }, [agents]);

  const pressRowHandler = (row: any) => {
    navigate(`/dashboard/agent/${row?._id}/${row?.fullName}/${id? id : user._id}`);
  };

  const handleViewBulkReport = () => {
    if (agents.length === 0) {
      toast.error("No agents available", {
        duration: 3000,
        style: { background: "#f44336", color: "#fff" },
      });
      return;
    }

    setShowMonthModal(true);
  };

  const handleGenerateReport = () => {
    if (!selectedMonth) {
      toast.error("Please select a month", {
        duration: 3000,
        style: { background: "#f44336", color: "#fff" },
      });
      return;
    }

    const monthLabel = new Date(
      Number.parseInt(selectedYear, 10),
      Number.parseInt(selectedMonth, 10) - 1
    ).toLocaleString("default", { month: "long" });
    const agentIds = agents.map((agent) => agent._id).join(",");
    const currentManagerId = id ? id : user._id;

    navigate(
      `/bulk-report?month=${selectedMonth}/${selectedYear}&monthlabel=${monthLabel}&yearvalue=${selectedYear}&agentIds=${agentIds}&managerId=${currentManagerId}`
    );
  };

  const months = [
    { value: "1", label: "January" },
    { value: "2", label: "February" },
    { value: "3", label: "March" },
    { value: "4", label: "April" },
    { value: "5", label: "May" },
    { value: "6", label: "June" },
    { value: "7", label: "July" },
    { value: "8", label: "August" },
    { value: "9", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ];
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, index) =>
    (currentYear - 2 + index).toString()
  );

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

      {/* horizontal line */}

      <div className="border-t border-gray-300 mt-4"></div>

      {/* //viewing {name}'s managers */}
      {(id && name) && <div className="text-left mt-2">
        <h1 className="text-xl font-bold text-gray-900">
          Viewing {name}'s agents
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
                  Total Agents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-extrabold">{agents.length}</p>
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

            {agents.length > 0 ? (
              <div className="container py-10 w-full">
                <div className="mb-6 flex items-center justify-between gap-4">
                  <h2 className="text-3xl font-bold text-gray-800">
                    Agents
                  </h2>
                  <Button
                    onClick={handleViewBulkReport}
                    className="flex items-center gap-2 bg-[#3f8e9c] text-white hover:bg-[#367986]"
                  >
                    <FileText className="h-5 w-5" />
                    See All Agents Report
                  </Button>
                </div>
                <DataTable
                  columns={columns}
                  data={agents}
                  onClickRow={pressRowHandler}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center mt-10">
                <p className="text-2xl font-semibold text-gray-800">
                  No agent assigned yet
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {showMonthModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowMonthModal(false);
              setSelectedMonth("");
            }
          }}
        >
          <Card className="relative z-10 w-full max-w-md border-0 bg-white shadow-2xl">
            <CardHeader className="border-b pb-4">
              <CardTitle className="text-2xl font-bold text-gray-800">
                Select Month for Report
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-2">
                <Label htmlFor="year" className="text-sm font-semibold text-gray-700">
                  Year
                </Label>
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger id="year" className="h-11 w-full bg-white">
                    <SelectValue placeholder="Select Year" />
                  </SelectTrigger>
                  <SelectContent className="z-[60] border bg-white shadow-lg">
                    {years.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="month" className="text-sm font-semibold text-gray-700">
                  Month
                </Label>
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger id="month" className="h-11 w-full bg-white">
                    <SelectValue placeholder="Select Month" />
                  </SelectTrigger>
                  <SelectContent className="z-[60] border bg-white shadow-lg">
                    {months.map((month) => (
                      <SelectItem key={month.value} value={month.value}>
                        {month.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-3 border-t pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowMonthModal(false);
                    setSelectedMonth("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleGenerateReport}
                  className="bg-[#3f8e9c] text-white hover:bg-[#367986]"
                >
                  Generate Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ManagerView;
