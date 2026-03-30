import { useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { FileDown, FileSpreadsheet, Loader2, Search } from "lucide-react";
import * as XLSX from "xlsx";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { reportingApi } from "@/constants/reportingApi";
import {
  SalesTrackingAgent,
  SalesTrackingResponse,
} from "@/interfaces/reporting.interface";
import { User } from "@/interfaces/user.interface";
import { formatNumber } from "@/utils/formatNumber";

const months = [
  { value: "01", label: "January" },
  { value: "02", label: "February" },
  { value: "03", label: "March" },
  { value: "04", label: "April" },
  { value: "05", label: "May" },
  { value: "06", label: "June" },
  { value: "07", label: "July" },
  { value: "08", label: "August" },
  { value: "09", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 5 }, (_, index) => currentYear - 2 + index);

const SalesTracking = () => {
  const user = useSelector(
    (state: { user: { user: User } }) => state.user.user
  );
  const token = useSelector(
    (state: { user: { token: string } }) => state.user.token
  );

  const [loading, setLoading] = useState(false);
  const [month, setMonth] = useState("");
  const [year, setYear] = useState(String(currentYear));
  const [data, setData] = useState<SalesTrackingResponse | null>(null);
  const [hasFetched, setHasFetched] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isAllowed = ["chief", "executive", "director"].includes(user?.role || "");

  const fetchSalesTracking = async () => {
    if (!month || !year) {
      toast.error("Please select month and year", {
        duration: 3000,
        style: { background: "#f44336", color: "#fff" },
      });
      return;
    }

    try {
      setLoading(true);
      setHasFetched(true);
      const response = await axios.get<SalesTrackingResponse>(
        `${import.meta.env.VITE_SERVER_URL}${reportingApi.salesTrackingAllAgents}`,
        {
          params: { month: `${month}/${year}` },
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );
      setData(response.data);
    } catch (error: unknown) {
      setData(null);
      const message =
        axios.isAxiosError(error) && error.response?.data?.message
          ? error.response.data.message
          : "Failed to load sales tracking data";
      toast.error(message, {
        duration: 3000,
        style: { background: "#f44336", color: "#fff" },
      });
    } finally {
      setLoading(false);
    }
  };

  const allAgents = data?.agents ?? [];
  const searchLower = searchQuery.trim().toLowerCase();
  const agents = searchLower
    ? allAgents.filter(
        (agent) =>
          agent.email.toLowerCase().includes(searchLower) ||
          agent.fullName.toLowerCase().includes(searchLower)
      )
    : allAgents;

  const buildExportMatrix = (): (string | number)[][] => {
    if (!agents.length) {
      return [];
    }

    const header: (string | number)[] = [
      "No",
      "EMAIL",
      "FULL NAME",
      "SALES TARGET (RM)",
      "TOTAL 'P'",
      "TOTAL 'A'",
      "TOTAL 'P' (PR)",
      "TOTAL 'S'",
      "ACTUAL SALES (RM)",
    ];

    const rows: (string | number)[][] = agents.map((agent: SalesTrackingAgent) => [
      agent.no,
      agent.email,
      agent.fullName,
      formatNumber(agent.salesTarget),
      formatNumber(agent.totalP),
      formatNumber(agent.totalA),
      formatNumber(agent.totalPr),
      formatNumber(agent.totalS),
      formatNumber(agent.actualSales),
    ]);

    return [header, ...rows];
  };

  const downloadCSV = () => {
    const matrix = buildExportMatrix();
    if (matrix.length === 0) {
      toast.error("No data to export", {
        duration: 3000,
        style: { background: "#f44336", color: "#fff" },
      });
      return;
    }

    const csvContent = matrix
      .map((row) =>
        row
          .map((cell) => {
            const value = String(cell ?? "");
            if (value.includes(",") || value.includes('"') || value.includes("\n")) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
          })
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `sales_tracking_${month}_${year}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);

    toast.success("CSV downloaded", {
      duration: 2000,
      style: { background: "#4caf50", color: "#fff" },
    });
  };

  const downloadXLSX = () => {
    const matrix = buildExportMatrix();
    if (matrix.length === 0) {
      toast.error("No data to export", {
        duration: 3000,
        style: { background: "#f44336", color: "#fff" },
      });
      return;
    }

    const worksheet = XLSX.utils.aoa_to_sheet(matrix);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sales Tracking");
    XLSX.writeFile(workbook, `sales_tracking_${month}_${year}.xlsx`);

    toast.success("Excel file downloaded", {
      duration: 2000,
      style: { background: "#4caf50", color: "#fff" },
    });
  };

  if (!isAllowed) {
    return (
      <div className="ml-64 flex w-full flex-col bg-white p-8">
        <p className="text-red-600">
          You do not have access to Sales Tracking. Only Chiefs, Executives, and Directors can view this page.
        </p>
      </div>
    );
  }

  return (
    <div className="ml-64 flex w-full flex-col bg-white p-8">
      <h1 className="mb-6 text-2xl font-semibold text-gray-800">Sales Tracking</h1>

      <Card className="mb-8 max-w-2xl">
        <CardHeader>
          <CardTitle>Select month and year</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="sales-month">Month</Label>
              <select
                id="sales-month"
                value={month}
                onChange={(event) => setMonth(event.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#2d5a3d] focus:ring-2 focus:ring-[#2d5a3d]"
              >
                <option value="">Select month</option>
                {months.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sales-year">Year</Label>
              <select
                id="sales-year"
                value={year}
                onChange={(event) => setYear(event.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#2d5a3d] focus:ring-2 focus:ring-[#2d5a3d]"
              >
                {years.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Button
            onClick={fetchSalesTracking}
            disabled={loading}
            className="border border-gray-300 bg-white text-gray-900 hover:bg-gray-100"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              "Load sales tracking"
            )}
          </Button>
        </CardContent>
      </Card>

      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-10 w-10 animate-spin text-[#3771c1]" />
        </div>
      )}

      {!loading && hasFetched && (
        <>
          {data && (
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <div className="relative min-w-[200px] max-w-sm flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search by Email or name..."
                  className="w-full rounded-md border border-gray-300 py-2 pr-3 pl-9 text-sm focus:border-[#2d5a3d] focus:ring-2 focus:ring-[#2d5a3d]"
                />
              </div>
            </div>
          )}

          {searchQuery.trim() && data && (
            <p className="mb-2 text-sm text-gray-600">
              Showing {agents.length} of {allAgents.length} agents
            </p>
          )}

          {agents.length > 0 && (
            <div className="mb-4 flex justify-end gap-3">
              <Button
                onClick={downloadCSV}
                className="flex items-center gap-2 bg-green-600 text-white hover:bg-green-700"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Export CSV
              </Button>
              <Button
                onClick={downloadXLSX}
                className="flex items-center gap-2 bg-emerald-700 text-white hover:bg-emerald-800"
              >
                <FileDown className="h-4 w-4" />
                Export XLSX
              </Button>
            </div>
          )}

          <div className="overflow-x-auto rounded-none border border-black">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-black text-white">
                  <th className="whitespace-nowrap border border-black px-3 py-2 text-left font-semibold">No</th>
                  <th className="whitespace-nowrap border border-black px-3 py-2 text-left font-semibold">EMAIL</th>
                  <th className="whitespace-nowrap border border-black px-3 py-2 text-left font-semibold">FULL NAME</th>
                  <th className="whitespace-nowrap border border-black px-3 py-2 text-left font-semibold">SALES TARGET (RM)</th>
                  <th className="whitespace-nowrap border border-black px-3 py-2 text-left font-semibold">TOTAL &apos;P&apos;</th>
                  <th className="whitespace-nowrap border border-black px-3 py-2 text-left font-semibold">TOTAL &apos;A&apos;</th>
                  <th className="whitespace-nowrap border border-black px-3 py-2 text-left font-semibold">TOTAL &apos;P&apos; (PR)</th>
                  <th className="whitespace-nowrap border border-black px-3 py-2 text-left font-semibold">TOTAL &apos;S&apos;</th>
                  <th className="whitespace-nowrap border border-black px-3 py-2 text-left font-semibold">ACTUAL SALES (RM)</th>
                </tr>
              </thead>
              <tbody>
                {agents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="border border-black px-4 py-8 text-center text-gray-500"
                    >
                      No agents for this month.
                    </td>
                  </tr>
                ) : (
                  agents.map((agent, index) => (
                    <tr
                      key={`${agent.email}-${index}`}
                      className={index % 2 === 1 ? "bg-gray-50" : "bg-white"}
                    >
                      <td className="whitespace-nowrap border border-black px-3 py-2 text-gray-800">
                        {agent.no}
                      </td>
                      <td className="whitespace-nowrap border border-black px-3 py-2 font-medium text-gray-800">
                        {agent.email}
                      </td>
                      <td className="whitespace-nowrap border border-black px-3 py-2 text-gray-800">
                        {agent.fullName}
                      </td>
                      <td className="whitespace-nowrap border border-black px-3 py-2 text-gray-800">
                        {formatNumber(agent.salesTarget)}
                      </td>
                      <td className="whitespace-nowrap border border-black px-3 py-2 text-gray-800">
                        {formatNumber(agent.totalP)}
                      </td>
                      <td className="whitespace-nowrap border border-black px-3 py-2 text-gray-800">
                        {formatNumber(agent.totalA)}
                      </td>
                      <td className="whitespace-nowrap border border-black px-3 py-2 text-gray-800">
                        {formatNumber(agent.totalPr)}
                      </td>
                      <td className="whitespace-nowrap border border-black px-3 py-2 text-gray-800">
                        {formatNumber(agent.totalS)}
                      </td>
                      <td className="whitespace-nowrap border border-black px-3 py-2 text-gray-800">
                        {formatNumber(agent.actualSales)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default SalesTracking;
