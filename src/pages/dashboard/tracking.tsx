import { useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { FileDown, FileSpreadsheet, Loader2, Search } from "lucide-react";
import * as XLSX from "xlsx";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { reportingApi } from "@/constants/reportingApi";
import {
  TrackingAgent,
  TrackingResponse,
} from "@/interfaces/reporting.interface";
import { User } from "@/interfaces/user.interface";
import { formatNumber } from "@/utils/formatNumber";

const monthAbbr = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDateHeader(dateStr: string): string {
  const [day, month] = dateStr.split("/");
  const monthIndex = Number.parseInt(month || "1", 10) - 1;
  return `${day}-${monthAbbr[monthIndex] || "Jan"}`;
}

const Tracking = () => {
  const user = useSelector(
    (state: { user: { user: User } }) => state.user.user
  );
  const token = useSelector(
    (state: { user: { token: string } }) => state.user.token
  );

  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [data, setData] = useState<TrackingResponse | null>(null);
  const [hasFetched, setHasFetched] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isAllowed = ["chief", "executive", "director"].includes(user?.role || "");

  const fetchTracking = async () => {
    if (!fromDate || !toDate) {
      toast.error("Please select both start and end date", {
        duration: 3000,
        style: { background: "#f44336", color: "#fff" },
      });
      return;
    }

    const [fromYear, fromMonth, fromDay] = fromDate.split("-");
    const [toYear, toMonth, toDay] = toDate.split("-");
    const from = `${fromDay}/${fromMonth}/${fromYear}`;
    const to = `${toDay}/${toMonth}/${toYear}`;

    try {
      setLoading(true);
      setHasFetched(true);
      const response = await axios.get<TrackingResponse>(
        `${import.meta.env.VITE_SERVER_URL}${reportingApi.trackingAllAgents}`,
        {
          params: { from, to },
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
          : "Failed to load tracking data";
      toast.error(message, {
        duration: 3000,
        style: { background: "#f44336", color: "#fff" },
      });
    } finally {
      setLoading(false);
    }
  };

  const dates = data?.dates ?? [];
  const allAgents = data?.agents ?? [];
  const totalDaysInRange = dates.length;
  const searchLower = searchQuery.trim().toLowerCase();
  const agents = searchLower
    ? allAgents.filter(
        (agent) =>
          agent.email.toLowerCase().includes(searchLower) ||
          agent.fullName.toLowerCase().includes(searchLower)
      )
    : allAgents;

  const buildExportMatrix = (): (string | number)[][] => {
    if (!dates.length || !agents.length) {
      return [];
    }

    const header: (string | number)[] = [
      "EMAIL",
      "FULL NAME",
      "UPLINE NAME",
      ...dates.map(formatDateHeader),
      "TOTAL DAYS",
      "ACTUAL",
    ];

    const rows: (string | number)[][] = agents.map((agent: TrackingAgent) => {
      const trackingByDate = Object.fromEntries(
        agent.tracking.map((entry) => [entry.date, entry.opened])
      );
      const totalOpened = dates.reduce(
        (sum, date) => sum + Number(trackingByDate[date] ?? 0),
        0
      );
      const actualPercentage =
        totalDaysInRange > 0
          ? Math.round((totalOpened / totalDaysInRange) * 100)
          : 0;

      return [
        agent.email,
        agent.fullName,
        agent.uplineName,
        ...dates.map((date) => Number(trackingByDate[date] ?? 0)),
        totalOpened,
        `${actualPercentage}%`,
      ];
    });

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
    link.download = `tracking_${fromDate}_to_${toDate}.csv`;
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
    XLSX.utils.book_append_sheet(workbook, worksheet, "Tracking");
    XLSX.writeFile(workbook, `tracking_${fromDate}_to_${toDate}.xlsx`);

    toast.success("Excel file downloaded", {
      duration: 2000,
      style: { background: "#4caf50", color: "#fff" },
    });
  };

  if (!isAllowed) {
    return (
      <div className="ml-64 flex w-full flex-col bg-white p-8">
        <p className="text-red-600">
          You do not have access to Tracking. Only Chiefs, Executives, and Directors can view this page.
        </p>
      </div>
    );
  }

  return (
    <div className="ml-64 flex w-full flex-col bg-white p-8">
      <div className="mb-6 text-left">
        <h1 className="text-4xl font-bold text-gray-900">
          Hi <span className="text-black">{user?.fullName}</span> 👋🏻,
        </h1>
        <p className="text-lg text-gray-600">
          {user?.role?.charAt(0).toUpperCase()}
          {user?.role?.slice(1)} at {user?.companyName}
        </p>
      </div>

      <div className="mb-6 border-t border-gray-300" />

      <Card className="mb-8 shadow-md">
        <CardHeader>
          <CardTitle className="text-xl text-gray-800">App-open tracking</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <Label htmlFor="from">Start date</Label>
              <Input
                id="from"
                type="date"
                value={fromDate}
                onChange={(event) => setFromDate(event.target.value)}
                className="w-[180px]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="to">End date</Label>
              <Input
                id="to"
                type="date"
                value={toDate}
                onChange={(event) => setToDate(event.target.value)}
                className="w-[180px]"
              />
            </div>
            <Button
              onClick={fetchTracking}
              disabled={loading}
              className="border-gray-300 bg-gray-900 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </>
              ) : (
                "Load tracking"
              )}
            </Button>
          </div>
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

          <div className="overflow-x-auto rounded-md border border-gray-300">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-[#2d5a3d] text-white">
                  <th className="whitespace-nowrap border border-gray-300 px-3 py-2 text-left font-semibold">EMAIL</th>
                  <th className="whitespace-nowrap border border-gray-300 px-3 py-2 text-left font-semibold">FULL NAME</th>
                  <th className="whitespace-nowrap border border-gray-300 px-3 py-2 text-left font-semibold">UPLINE NAME</th>
                  {dates.map((date) => (
                    <th
                      key={date}
                      className="whitespace-nowrap border border-gray-300 px-2 py-2 text-center font-semibold"
                    >
                      {formatDateHeader(date)}
                    </th>
                  ))}
                  <th className="whitespace-nowrap border border-gray-300 px-3 py-2 text-center font-semibold">TOTAL DAYS</th>
                  <th className="whitespace-nowrap border border-gray-300 px-3 py-2 text-center font-semibold">ACTUAL</th>
                </tr>
              </thead>
              <tbody>
                {agents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={dates.length + 5}
                      className="border border-gray-300 px-4 py-8 text-center text-gray-500"
                    >
                      No agents in this date range.
                    </td>
                  </tr>
                ) : (
                  agents.map((agent, index) => {
                    const trackingByDate = Object.fromEntries(
                      agent.tracking.map((entry) => [entry.date, entry.opened])
                    );
                    const totalOpened = dates.reduce(
                      (sum, date) => sum + Number(trackingByDate[date] ?? 0),
                      0
                    );
                    const actualPercentage =
                      totalDaysInRange > 0
                        ? Math.round((totalOpened / totalDaysInRange) * 100)
                        : 0;

                    return (
                      <tr
                        key={`${agent.email}-${index}`}
                        className={index % 2 === 1 ? "bg-gray-50" : "bg-white"}
                      >
                        <td className="whitespace-nowrap border border-gray-300 px-3 py-2 font-medium text-gray-800">
                          {agent.email}
                        </td>
                        <td className="whitespace-nowrap border border-gray-300 px-3 py-2 text-gray-800">
                          {agent.fullName}
                        </td>
                        <td className="whitespace-nowrap border border-gray-300 px-3 py-2 text-gray-700">
                          {agent.uplineName}
                        </td>
                        {dates.map((date) => (
                          <td
                            key={date}
                            className="whitespace-nowrap border border-gray-300 px-2 py-2 text-center"
                          >
                            {formatNumber(trackingByDate[date] as number | undefined)}
                          </td>
                        ))}
                        <td className="whitespace-nowrap border border-gray-300 px-3 py-2 text-center font-medium">
                          {formatNumber(totalOpened)}
                        </td>
                        <td className="whitespace-nowrap border border-gray-300 px-3 py-2 text-center font-medium">
                          {actualPercentage}%
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default Tracking;
