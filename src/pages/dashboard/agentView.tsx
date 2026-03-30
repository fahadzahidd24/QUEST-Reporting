/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import { useSelector } from "react-redux";
import { User } from "@/interfaces/user.interface";
import { useNavigate, useParams } from "react-router";
import Select from "react-select";
import { useEffect, useState } from "react";
import { months, years } from "@/utils/dateOptions"; // Import months & years
import axios from "axios";
import { toast } from "sonner";
import { annualPremiumField, reportingApi } from "@/constants/reportingApi";
import { formatNumber } from "@/utils/formatNumber";

const AgentView = () => {
  const user = useSelector(
    (state: { user: { user: User } }) => state.user.user
  );
  const [loading, setLoading] = useState(false);

  const [annualPAS, setAnnualPAS] = useState<any>(null);

  const { id, name, managerId } = useParams();
  const navigate = useNavigate();

  // Get current month & year values
  const currentMonth = months[new Date().getMonth()];
  const currentYear = years.find(y => y.value === String(new Date().getFullYear()));

  // State for selected month & year
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const generateReport = () => {
    navigate(`/report/${name? name : user?.fullName}/${selectedMonth?.value}/${selectedMonth?.label}/${selectedYear?.value}/${id? id: user._id}/${managerId? managerId: ""}`);
  }

  const getAnnualPASForAgent = async () => {
    try {
      setLoading(true);
      const responseAnnualPAS = await axios.post(
              `${import.meta.env.VITE_SERVER_URL}${reportingApi.annualYtdAgent}`,
              {
                userId: id? id: user?._id,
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

  useEffect(()=>{
    getAnnualPASForAgent();
  },[])

  return (
    <div className="ml-64 flex flex-col bg-white p-8 w-full">
      <div className="text-left">
        <h1 className="text-4xl font-bold text-gray-900">
          Hi <span className="text-black">{user?.fullName}</span> 👋🏻,
        </h1>
        <p className="text-lg text-gray-600">
          {user?.role.charAt(0).toUpperCase() + user?.role.slice(1)} at {user?.companyName}
        </p>
      </div>

      {/* Horizontal line */}
      <div className="border-t border-gray-300 mt-4"></div>

      {/* Viewing {name}'s managers */}
      {(id && name) && (
        <div className="text-left mt-2">
          <h1 className="text-xl font-bold text-gray-900">Viewing {name}'s Report</h1>
        </div>
      )}

      <h2 className="text-2xl font-bold text-gray-900 mt-6">Annual Analytics to Date</h2>

      {/* dashboard analytics card  */}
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
      

      <h2 className="text-2xl font-bold text-gray-900 mt-6">Select Month & Year to View Report</h2>
      {/* Month & Year Picker */}
      <div className="mt-6 flex gap-4 items-center">
        <Select
          options={months}
          value={selectedMonth}
          onChange={setSelectedMonth}
          className="w-40"
        />
        <Select
          options={years}
          value={selectedYear}
          onChange={setSelectedYear}
          className="w-40"
        />
      </div>

      {/* Debugging Output (Remove in Production) */}
      <div className="mt-4 text-gray-700">
        Selected Month: <strong>{selectedMonth?.label} ({selectedMonth?.value})</strong>
        <br />
        Selected Year: <strong>{selectedYear?.label}</strong>
      </div>

      {/* Horizontal line */}
      <div className="border-t border-gray-300 mt-4"></div>

      {/* View Report Button */}
      <div className="mt-4">
        <button
          className="px-6 py-3 bg-black text-white font-bold rounded-lg hover:bg-gray-800 transition-all"
          onClick={generateReport}
        >
          View Report
        </button>
      </div>
    </div>
  );
};

export default AgentView;
