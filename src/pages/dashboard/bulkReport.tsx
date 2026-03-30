/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import { Fragment, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useSelector } from "react-redux";
import axios from "axios";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { ArrowLeft, FileDown, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";

import "./style.css";
import { reportingApi } from "@/constants/reportingApi";
import { BulkReportResponse } from "@/interfaces/reporting.interface";
import { formatNumber } from "@/utils/formatNumber";

const BulkReport = () => {
  const [loading, setLoading] = useState(false);
  const [bulkData, setBulkData] = useState<BulkReportResponse>({});
  const [error, setError] = useState<string | null>(null);
  const token = useSelector(
    (state: { user: { token: string } }) => state.user.token
  );
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const month = searchParams.get("month");
  const monthlabel = searchParams.get("monthlabel");
  const yearvalue = searchParams.get("yearvalue");
  const agentIds = searchParams.get("agentIds");
  const managerId = searchParams.get("managerId");

  const calcPresentationRatioGoal = (presentations: number, appointments: number) => {
    if (!appointments) {
      return 0;
    }
    return Math.floor((presentations / appointments) * 100) || 0;
  };

  const calcPresentationRatioActual = (presentationsActual: number, appointmentsActual: number) => {
    if (!appointmentsActual) {
      return 0;
    }
    const ratio = presentationsActual / appointmentsActual;
    if (!Number.isFinite(ratio) || ratio === 0) {
      return 0;
    }
    return Math.ceil(ratio * 100);
  };

  const calcSalesRatioGoal = (sales: number, presentations: number) => {
    if (!presentations) {
      return 0;
    }
    return Math.floor((sales / presentations) * 100) || 0;
  };

  const calcSalesRatioActual = (salesActual: number, presentationsActual: number) => {
    if (!presentationsActual) {
      return 0;
    }
    const ratio = salesActual / presentationsActual;
    if (!Number.isFinite(ratio) || ratio === 0) {
      return 0;
    }
    return Math.ceil(ratio * 100);
  };

  const calcRatioAchievedPercentage = (goal: number, actual: number) => {
    if (!goal) {
      return 0;
    }
    const percentage = (actual / goal) * 100;
    if (!Number.isFinite(percentage)) {
      return 0;
    }
    return Math.round(percentage);
  };

  const fetchBulkReport = async () => {
    if (!month || !agentIds || !managerId) {
      const message = "Missing required parameters";
      setError(message);
      toast.error(message, {
        duration: 3000,
        style: { background: "#f44336", color: "#fff" },
      });
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await axios.post<BulkReportResponse>(
        `${import.meta.env.VITE_SERVER_URL}${reportingApi.monthlyBulkReport}`,
        {
          agentIds: agentIds.split(","),
          month,
          managerId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setBulkData(response.data || {});
    } catch (requestError) {
      const message =
        (axios.isAxiosError(requestError) && requestError.response?.data?.message) ||
        "Something went wrong";
      setError(message);
      toast.error(message, {
        duration: 3000,
        style: { background: "#f44336", color: "#fff" },
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBulkReport();
  }, []);

  const downloadPDF = () => {
    const input = document.getElementById("bulk-report-content");
    if (!input) {
      return;
    }

    html2canvas(input, {
      scale: 2,
      backgroundColor: "#ffffff",
      ignoreElements: (element) => {
        const styles = window.getComputedStyle(element);
        return (
          styles.color.includes("oklch") ||
          styles.backgroundColor.includes("oklch")
        );
      },
    }).then((canvas) => {
      const imageData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imageWidth = 210;
      const pageHeight = 297;
      const imageHeight = (canvas.height * imageWidth) / canvas.width;
      let heightLeft = imageHeight;
      let position = 0;

      pdf.addImage(imageData, "PNG", 0, position, imageWidth, imageHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imageHeight;
        pdf.addPage();
        pdf.addImage(imageData, "PNG", 0, position, imageWidth, imageHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Bulk_Report_${monthlabel}_${yearvalue}.pdf`);
    });
  };

  const downloadCSV = () => {
    if (!bulkData.reports?.length) {
      return;
    }

    const rows: string[][] = [];

    bulkData.reports.forEach((agent, agentIndex) => {
      rows.push(["QUEST REPORTING BULK REPORT"]);
      rows.push([`${monthlabel}, ${yearvalue}`]);
      rows.push([`Agent: ${agent.agentName}${agent.email ? ` (${agent.email})` : ""}`]);
      rows.push([]);

      if (agent.monthlyPAS) {
        rows.push(["OVERALL GOAL ACHIEVEMENT PERCENTAGE"]);
        rows.push(["Metric", "% Achieved"]);
        rows.push(["P (Prospecting)", `${agent.monthlyPAS?.monthlyAchievedPercentageProspecting || 0}%`]);
        rows.push(["A (Appointments)", `${agent.monthlyPAS?.monthlyAchievedPercentageAppointments || 0}%`]);
        rows.push(["P (Presentations)", `${agent.monthlyPAS?.monthlyAchievedPercentagePresentations || 0}%`]);
        rows.push(["S (Sales)", `${agent.monthlyPAS?.monthlyAchievedPercentageSales || 0}%`]);
        rows.push(["Appointment Ratio", `${agent.monthlyPAS?.monthlyAPTRatioAchievedPercentage || 0}%`]);
        rows.push([
          "Presentation Ratio",
          `${calcRatioAchievedPercentage(
            calcPresentationRatioGoal(
              Number(agent.monthlyPAS?.monthlyGoalPresentations || 0),
              Number(agent.monthlyPAS?.monthlyGoalAppointments || 0)
            ),
            calcPresentationRatioActual(
              Number(agent.monthlyPAS?.monthlyAchievementPresentations || 0),
              Number(agent.monthlyPAS?.monthlyAchievementAppointments || 0)
            )
          )}%`,
        ]);
        rows.push([
          "Sales Ratio",
          `${calcRatioAchievedPercentage(
            calcSalesRatioGoal(
              Number(agent.monthlyPAS?.monthlyGoalSales || 0),
              Number(agent.monthlyPAS?.monthlyGoalPresentations || 0)
            ),
            calcSalesRatioActual(
              Number(agent.monthlyPAS?.monthlyAchievementSales || 0),
              Number(agent.monthlyPAS?.monthlyAchievementPresentations || 0)
            )
          )}%`,
        ]);
        rows.push([]);
      }

      if (agent.monthlyPAS) {
        rows.push([`Monthly YTD Report of ${agent.agentName}`]);
        rows.push(["Metric", "Goal", "Actual", "% Achieved"]);
        rows.push(["P (Prospecting)", `${agent.monthlyPAS?.monthlyGoalProspecting || 0}`, `${agent.monthlyPAS?.monthlyAchievementProspecting || 0}`, `${agent.monthlyPAS?.monthlyAchievedPercentageProspecting || 0}%`]);
        rows.push(["A (Appointments)", `${agent.monthlyPAS?.monthlyGoalAppointments || 0}`, `${agent.monthlyPAS?.monthlyAchievementAppointments || 0}`, `${agent.monthlyPAS?.monthlyAchievedPercentageAppointments || 0}%`]);
        rows.push(["P (Presentations)", `${agent.monthlyPAS?.monthlyGoalPresentations || 0}`, `${agent.monthlyPAS?.monthlyAchievementPresentations || 0}`, `${agent.monthlyPAS?.monthlyAchievedPercentagePresentations || 0}%`]);
        rows.push(["S (Sales)", `${agent.monthlyPAS?.monthlyGoalSales || 0}`, `${agent.monthlyPAS?.monthlyAchievementSales || 0}`, `${agent.monthlyPAS?.monthlyAchievedPercentageSales || 0}%`]);
        rows.push(["Appointment Ratio", `${agent.monthlyPAS?.monthlyAPTRatioGoal || 0}%`, `${agent.monthlyPAS?.monthlyAPTRatioActual || 0}%`, `${agent.monthlyPAS?.monthlyAPTRatioAchievedPercentage || 0}%`]);
        rows.push([
          "Presentation Ratio",
          `${calcPresentationRatioGoal(Number(agent.monthlyPAS?.monthlyGoalPresentations || 0), Number(agent.monthlyPAS?.monthlyGoalAppointments || 0))}%`,
          `${calcPresentationRatioActual(Number(agent.monthlyPAS?.monthlyAchievementPresentations || 0), Number(agent.monthlyPAS?.monthlyAchievementAppointments || 0))}%`,
          `${calcRatioAchievedPercentage(
            calcPresentationRatioGoal(Number(agent.monthlyPAS?.monthlyGoalPresentations || 0), Number(agent.monthlyPAS?.monthlyGoalAppointments || 0)),
            calcPresentationRatioActual(Number(agent.monthlyPAS?.monthlyAchievementPresentations || 0), Number(agent.monthlyPAS?.monthlyAchievementAppointments || 0))
          )}%`,
        ]);
        rows.push([
          "Sales Ratio",
          `${calcSalesRatioGoal(Number(agent.monthlyPAS?.monthlyGoalSales || 0), Number(agent.monthlyPAS?.monthlyGoalPresentations || 0))}%`,
          `${calcSalesRatioActual(Number(agent.monthlyPAS?.monthlyAchievementSales || 0), Number(agent.monthlyPAS?.monthlyAchievementPresentations || 0))}%`,
          `${calcRatioAchievedPercentage(
            calcSalesRatioGoal(Number(agent.monthlyPAS?.monthlyGoalSales || 0), Number(agent.monthlyPAS?.monthlyGoalPresentations || 0)),
            calcSalesRatioActual(Number(agent.monthlyPAS?.monthlyAchievementSales || 0), Number(agent.monthlyPAS?.monthlyAchievementPresentations || 0))
          )}%`,
        ]);
        rows.push([]);
      }

      if (agent.weeklyData) {
        rows.push([`Weekly YTD Report of ${agent.agentName}`]);
        agent.weeklyData.forEach((week: any) => {
          rows.push([week.week || "Week"]);
          rows.push(["Metric", "Goal", "Actual", "% Achieved"]);
          rows.push(["P (Prospecting)", `${week?.weekGoals?.weeklyGoalProspecting || 0}`, `${week?.weekAchievements?.weeklyAchievementProspecting || 0}`, `${week?.weekAchievedPercentage?.weeklyAchievedPercentageProspecting || 0}%`]);
          rows.push(["A (Appointments)", `${week?.weekGoals?.weeklyGoalAppointments || 0}`, `${week?.weekAchievements?.weeklyAchievementAppointments || 0}`, `${week?.weekAchievedPercentage?.weeklyAchievedPercentageAppointments || 0}%`]);
          rows.push(["P (Presentations)", `${week?.weekGoals?.weeklyGoalPresentations || 0}`, `${week?.weekAchievements?.weeklyAchievementPresentations || 0}`, `${week?.weekAchievedPercentage?.weeklyAchievedPercentagePresentations || 0}%`]);
          rows.push(["S (Sales)", `${week?.weekGoals?.weeklyGoalSales || 0}`, `${week?.weekAchievements?.weeklyAchievementSales || 0}`, `${week?.weekAchievedPercentage?.weeklyAchievedPercentageSales || 0}%`]);
          rows.push(["Appointment Ratio", `${week?.weeklyAPTRatio?.weeklyAPTRatioGoal || 0}%`, `${week?.weeklyAPTRatio?.weeklyAPTRatioActual || 0}%`, `${week?.weeklyAPTRatio?.weeklyAPTRatioAchievedPercentage || 0}%`]);
          rows.push([
            "Presentation Ratio",
            `${calcPresentationRatioGoal(Number(week?.weekGoals?.weeklyGoalPresentations || 0), Number(week?.weekGoals?.weeklyGoalAppointments || 0))}%`,
            `${calcPresentationRatioActual(Number(week?.weekAchievements?.weeklyAchievementPresentations || 0), Number(week?.weekAchievements?.weeklyAchievementAppointments || 0))}%`,
            `${calcRatioAchievedPercentage(
              calcPresentationRatioGoal(Number(week?.weekGoals?.weeklyGoalPresentations || 0), Number(week?.weekGoals?.weeklyGoalAppointments || 0)),
              calcPresentationRatioActual(Number(week?.weekAchievements?.weeklyAchievementPresentations || 0), Number(week?.weekAchievements?.weeklyAchievementAppointments || 0))
            )}%`,
          ]);
          rows.push([
            "Sales Ratio",
            `${calcSalesRatioGoal(Number(week?.weekGoals?.weeklyGoalSales || 0), Number(week?.weekGoals?.weeklyGoalPresentations || 0))}%`,
            `${calcSalesRatioActual(Number(week?.weekAchievements?.weeklyAchievementSales || 0), Number(week?.weekAchievements?.weeklyAchievementPresentations || 0))}%`,
            `${calcRatioAchievedPercentage(
              calcSalesRatioGoal(Number(week?.weekGoals?.weeklyGoalSales || 0), Number(week?.weekGoals?.weeklyGoalPresentations || 0)),
              calcSalesRatioActual(Number(week?.weekAchievements?.weeklyAchievementSales || 0), Number(week?.weekAchievements?.weeklyAchievementPresentations || 0))
            )}%`,
          ]);
          rows.push([]);
        });
      }

      if (agent.weeklyData) {
        rows.push([`Individual Report of ${agent.agentName}`]);
        agent.weeklyData.forEach((week: any) => {
          rows.push([week.week || "Week"]);
          const dateHeaders = ["Metric"];
          week.data?.forEach((dayData: any) => {
            dateHeaders.push(`${dayData.date} - ${dayData.day} (Goal)`);
            dateHeaders.push(`${dayData.date} - ${dayData.day} (Actual)`);
            dateHeaders.push(`${dayData.date} - ${dayData.day} (% Achieved)`);
          });
          rows.push(dateHeaders);

          const metricRows = [
            {
              label: "P (Prospecting)",
              goal: (dayData: any) => dayData?.prospectingApproach || 0,
              actual: (dayData: any) => dayData?.p_daily || 0,
              achieved: (dayData: any) => `${dayData?.achievedProspecting || 0}%`,
            },
            {
              label: "A (Appointments)",
              goal: (dayData: any) => dayData?.appointmentsKept || 0,
              actual: (dayData: any) => dayData?.a_daily || 0,
              achieved: (dayData: any) => `${dayData?.achievedAppointments || 0}%`,
            },
            {
              label: "P (Presentations)",
              goal: (dayData: any) => dayData?.presentationsHeld || 0,
              actual: (dayData: any) => dayData?.pr_daily || 0,
              achieved: (dayData: any) => `${dayData?.achievedPresentations || 0}%`,
            },
            {
              label: "S (Sales)",
              goal: (dayData: any) => dayData?.salesSubmitted || 0,
              actual: (dayData: any) => dayData?.s_daily?.length || 0,
              achieved: (dayData: any) => `${dayData?.achievedSales || 0}%`,
            },
          ];

          metricRows.forEach((metric) => {
            const row = [metric.label];
            week.data?.forEach((dayData: any) => {
              row.push(`${metric.goal(dayData)}`);
              row.push(`${metric.actual(dayData)}`);
              row.push(metric.achieved(dayData));
            });
            rows.push(row);
          });

          rows.push([]);
        });
      }

      if (agentIndex < bulkData.reports!.length - 1) {
        rows.push([]);
        rows.push(["========================================"]);
        rows.push([]);
      }
    });

    const csvContent = rows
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
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Bulk_Report_${monthlabel}_${yearvalue}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="w-full bg-white p-8" id="bulk-report-content">
        <div className="mb-4 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 rounded bg-gray-600 px-3 py-2 text-white transition-colors hover:bg-gray-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          <div className="flex gap-4">
            <button
              onClick={downloadPDF}
              className="flex items-center gap-2 rounded bg-blue-600 px-3 py-2 text-white transition-colors hover:bg-blue-700"
              title="Download PDF"
            >
              <FileDown className="h-4 w-4" />
              PDF
            </button>
            <button
              onClick={downloadCSV}
              className="flex items-center gap-2 rounded bg-green-600 px-3 py-2 text-white transition-colors hover:bg-green-700"
              title="Download CSV"
            >
              <FileSpreadsheet className="h-4 w-4" />
              CSV
            </button>
          </div>
        </div>

        <h2 className="text-center text-xl font-bold">QUEST REPORTING BULK REPORT</h2>
        <p className="text-center">PAPS Report</p>
        {monthlabel && yearvalue && (
          <p className="text-center">
            {monthlabel}, {yearvalue}
          </p>
        )}

        {error ? (
          <div className="mt-10 flex flex-col items-center justify-center">
            <p className="mb-4 text-xl text-red-600">{error}</p>
            <button
              onClick={() => navigate(-1)}
              className="rounded bg-gray-600 px-4 py-2 text-white hover:bg-gray-700"
            >
              Go Back
            </button>
          </div>
        ) : loading ? (
          <div className="mt-10 flex items-center justify-center">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          </div>
        ) : (
          <>
            {bulkData.reports && bulkData.reports.length > 0 ? (
              bulkData.reports.map((agent, agentIndex) => {
                const monthlyPAS = agent.monthlyPAS as Record<string, any> | undefined;
                const weeklyData = agent.weeklyData as any[] | undefined;
                const agentName = agent.agentName;

                return (
                  <div
                    key={agent.agentId || agentIndex}
                    className={agentIndex > 0 ? "mt-12 border-t-4 border-gray-400 pt-8" : ""}
                  >
                    {agentIndex > 0 && (
                      <div className="mb-8">
                        <h2 className="text-center text-2xl font-bold text-gray-700">
                          --- Next Agent ---
                        </h2>
                      </div>
                    )}

                    {monthlyPAS && (
                      <div className="mt-4">
                        <h3 className="font-bold">OVERALL GOAL ACHIEVEMENT PERCENTAGE</h3>
                        <p>P: {monthlyPAS.monthlyAchievedPercentageProspecting || 0}%</p>
                        <p>A: {monthlyPAS.monthlyAchievedPercentageAppointments || 0}%</p>
                        <p>P: {monthlyPAS.monthlyAchievedPercentagePresentations || 0}%</p>
                        <p>S: {monthlyPAS.monthlyAchievedPercentageSales || 0}%</p>
                        <p>Appointment Ratio: {monthlyPAS.monthlyAPTRatioAchievedPercentage || 0}%</p>
                        <p>
                          Presentation Ratio:{" "}
                          {calcRatioAchievedPercentage(
                            calcPresentationRatioGoal(
                              Number(monthlyPAS.monthlyGoalPresentations || 0),
                              Number(monthlyPAS.monthlyGoalAppointments || 0)
                            ),
                            calcPresentationRatioActual(
                              Number(monthlyPAS.monthlyAchievementPresentations || 0),
                              Number(monthlyPAS.monthlyAchievementAppointments || 0)
                            )
                          )}
                          %
                        </p>
                        <p>
                          Sales Ratio:{" "}
                          {calcRatioAchievedPercentage(
                            calcSalesRatioGoal(
                              Number(monthlyPAS.monthlyGoalSales || 0),
                              Number(monthlyPAS.monthlyGoalPresentations || 0)
                            ),
                            calcSalesRatioActual(
                              Number(monthlyPAS.monthlyAchievementSales || 0),
                              Number(monthlyPAS.monthlyAchievementPresentations || 0)
                            )
                          )}
                          %
                        </p>
                      </div>
                    )}

                    {monthlyPAS && (
                      <div className="mt-4">
                        <h3 className="mb-4 font-bold">Monthly YTD Report of {agentName}</h3>
                      </div>
                    )}

                    {monthlyPAS && (
                      <div className="section-holder">
                        <table className="report-table-weekly">
                          <tbody>
                            <tr>
                              <td>
                                <table>
                                  <thead>
                                    <tr>
                                      <th
                                        rowSpan={3}
                                        className="spacer"
                                        style={{
                                          borderBottom: "1px solid #a0a0a0",
                                          backgroundColor: "#b4b4b4",
                                          fontSize: "14px",
                                        }}
                                      >
                                        {monthlabel}, {yearvalue}
                                      </th>
                                    </tr>
                                    <tr className="header-row">
                                      <th>Goal</th>
                                      <th>Actual</th>
                                      <th>% Achieved</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {["P", "A", "P", "S", "Appointment Ratio", "Presentation Ratio", "Sales Ratio"].map(
                                      (metric, index) => (
                                        <tr
                                          className={
                                            index === 0
                                              ? "b-tb-o"
                                              : index === 4
                                                ? "b-bottom-o"
                                                : index === 5
                                                  ? "b-tb-o"
                                                  : index === 6
                                                    ? "b-top-o"
                                                    : "b-tb-o"
                                          }
                                          key={`monthly-${metric}-${index}-${agentIndex}`}
                                        >
                                          <th>{metric}</th>
                                          <td>
                                            {metric === "P" && index === 0 && formatNumber(monthlyPAS.monthlyGoalProspecting as number)}
                                            {metric === "A" && formatNumber(monthlyPAS.monthlyGoalAppointments as number)}
                                            {metric === "P" && index === 2 && formatNumber(monthlyPAS.monthlyGoalPresentations as number)}
                                            {metric === "S" && formatNumber(monthlyPAS.monthlyGoalSales as number)}
                                            {metric === "Appointment Ratio" && `${monthlyPAS.monthlyAPTRatioGoal || 0}%`}
                                            {metric === "Presentation Ratio" &&
                                              `${calcPresentationRatioGoal(Number(monthlyPAS.monthlyGoalPresentations || 0), Number(monthlyPAS.monthlyGoalAppointments || 0))}%`}
                                            {metric === "Sales Ratio" &&
                                              `${calcSalesRatioGoal(Number(monthlyPAS.monthlyGoalSales || 0), Number(monthlyPAS.monthlyGoalPresentations || 0))}%`}
                                          </td>
                                          <td>
                                            {metric === "P" && index === 0 && formatNumber(monthlyPAS.monthlyAchievementProspecting as number)}
                                            {metric === "A" && formatNumber(monthlyPAS.monthlyAchievementAppointments as number)}
                                            {metric === "P" && index === 2 && formatNumber(monthlyPAS.monthlyAchievementPresentations as number)}
                                            {metric === "S" && formatNumber(monthlyPAS.monthlyAchievementSales as number)}
                                            {metric === "Appointment Ratio" && `${monthlyPAS.monthlyAPTRatioActual || 0}%`}
                                            {metric === "Presentation Ratio" &&
                                              `${calcPresentationRatioActual(Number(monthlyPAS.monthlyAchievementPresentations || 0), Number(monthlyPAS.monthlyAchievementAppointments || 0))}%`}
                                            {metric === "Sales Ratio" &&
                                              `${calcSalesRatioActual(Number(monthlyPAS.monthlyAchievementSales || 0), Number(monthlyPAS.monthlyAchievementPresentations || 0))}%`}
                                          </td>
                                          <td>
                                            {metric === "P" && index === 0 && `${monthlyPAS.monthlyAchievedPercentageProspecting || 0}%`}
                                            {metric === "A" && `${monthlyPAS.monthlyAchievedPercentageAppointments || 0}%`}
                                            {metric === "P" && index === 2 && `${monthlyPAS.monthlyAchievedPercentagePresentations || 0}%`}
                                            {metric === "S" && `${monthlyPAS.monthlyAchievedPercentageSales || 0}%`}
                                            {metric === "Appointment Ratio" && `${monthlyPAS.monthlyAPTRatioAchievedPercentage || 0}%`}
                                            {metric === "Presentation Ratio" &&
                                              `${calcRatioAchievedPercentage(
                                                calcPresentationRatioGoal(Number(monthlyPAS.monthlyGoalPresentations || 0), Number(monthlyPAS.monthlyGoalAppointments || 0)),
                                                calcPresentationRatioActual(Number(monthlyPAS.monthlyAchievementPresentations || 0), Number(monthlyPAS.monthlyAchievementAppointments || 0))
                                              )}%`}
                                            {metric === "Sales Ratio" &&
                                              `${calcRatioAchievedPercentage(
                                                calcSalesRatioGoal(Number(monthlyPAS.monthlyGoalSales || 0), Number(monthlyPAS.monthlyGoalPresentations || 0)),
                                                calcSalesRatioActual(Number(monthlyPAS.monthlyAchievementSales || 0), Number(monthlyPAS.monthlyAchievementPresentations || 0))
                                              )}%`}
                                          </td>
                                        </tr>
                                      )
                                    )}
                                  </tbody>
                                </table>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    )}

                    {weeklyData && (
                      <div className="mt-4">
                        <h3 className="mb-4 font-bold">Weekly YTD Report of {agentName}</h3>
                      </div>
                    )}

                    {weeklyData && (
                      <div className="section-holder">
                        <table className="report-table-weekly">
                          <tbody>
                            {weeklyData.map((week, weekIndex) => (
                              <tr key={`weekly-${weekIndex}-${agentIndex}`}>
                                <td>
                                  <table>
                                    <thead>
                                      <tr>
                                        <th
                                          rowSpan={3}
                                          className="spacer"
                                          style={{
                                            borderBottom: "1px solid #a0a0a0",
                                            backgroundColor: "#b4b4b4",
                                            fontSize: "14px",
                                          }}
                                        >
                                          {week?.week}
                                        </th>
                                      </tr>
                                      <tr className="header-row">
                                        <th>Goal</th>
                                        <th>Actual</th>
                                        <th>% Achieved</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {["P", "A", "P", "S", "Appointment Ratio", "Presentation Ratio", "Sales Ratio"].map(
                                        (metric, index) => (
                                          <tr
                                            className={
                                              index === 0
                                                ? "b-tb-o"
                                                : index === 4
                                                  ? "b-bottom-o"
                                                  : index === 5
                                                    ? "b-tb-o"
                                                    : index === 6
                                                      ? "b-top-o"
                                                      : "b-tb-o"
                                            }
                                            key={`weekly-row-${metric}-${index}-${weekIndex}-${agentIndex}`}
                                          >
                                            <th>{metric}</th>
                                            <td>
                                              {metric === "P" && index === 0 && formatNumber(week?.weekGoals?.weeklyGoalProspecting as number)}
                                              {metric === "A" && formatNumber(week?.weekGoals?.weeklyGoalAppointments as number)}
                                              {metric === "P" && index === 2 && formatNumber(week?.weekGoals?.weeklyGoalPresentations as number)}
                                              {metric === "S" && formatNumber(week?.weekGoals?.weeklyGoalSales as number)}
                                              {metric === "Appointment Ratio" && `${week?.weeklyAPTRatio?.weeklyAPTRatioGoal || 0}%`}
                                              {metric === "Presentation Ratio" &&
                                                `${calcPresentationRatioGoal(Number(week?.weekGoals?.weeklyGoalPresentations || 0), Number(week?.weekGoals?.weeklyGoalAppointments || 0))}%`}
                                              {metric === "Sales Ratio" &&
                                                `${calcSalesRatioGoal(Number(week?.weekGoals?.weeklyGoalSales || 0), Number(week?.weekGoals?.weeklyGoalPresentations || 0))}%`}
                                            </td>
                                            <td>
                                              {metric === "P" && index === 0 && formatNumber(week?.weekAchievements?.weeklyAchievementProspecting as number)}
                                              {metric === "A" && formatNumber(week?.weekAchievements?.weeklyAchievementAppointments as number)}
                                              {metric === "P" && index === 2 && formatNumber(week?.weekAchievements?.weeklyAchievementPresentations as number)}
                                              {metric === "S" && formatNumber(week?.weekAchievements?.weeklyAchievementSales as number)}
                                              {metric === "Appointment Ratio" && `${week?.weeklyAPTRatio?.weeklyAPTRatioActual || 0}%`}
                                              {metric === "Presentation Ratio" &&
                                                `${calcPresentationRatioActual(Number(week?.weekAchievements?.weeklyAchievementPresentations || 0), Number(week?.weekAchievements?.weeklyAchievementAppointments || 0))}%`}
                                              {metric === "Sales Ratio" &&
                                                `${calcSalesRatioActual(Number(week?.weekAchievements?.weeklyAchievementSales || 0), Number(week?.weekAchievements?.weeklyAchievementPresentations || 0))}%`}
                                            </td>
                                            <td>
                                              {metric === "P" && index === 0 && `${week?.weekAchievedPercentage?.weeklyAchievedPercentageProspecting || 0}%`}
                                              {metric === "A" && `${week?.weekAchievedPercentage?.weeklyAchievedPercentageAppointments || 0}%`}
                                              {metric === "P" && index === 2 && `${week?.weekAchievedPercentage?.weeklyAchievedPercentagePresentations || 0}%`}
                                              {metric === "S" && `${week?.weekAchievedPercentage?.weeklyAchievedPercentageSales || 0}%`}
                                              {metric === "Appointment Ratio" && `${week?.weeklyAPTRatio?.weeklyAPTRatioAchievedPercentage || 0}%`}
                                              {metric === "Presentation Ratio" &&
                                                `${calcRatioAchievedPercentage(
                                                  calcPresentationRatioGoal(Number(week?.weekGoals?.weeklyGoalPresentations || 0), Number(week?.weekGoals?.weeklyGoalAppointments || 0)),
                                                  calcPresentationRatioActual(Number(week?.weekAchievements?.weeklyAchievementPresentations || 0), Number(week?.weekAchievements?.weeklyAchievementAppointments || 0))
                                                )}%`}
                                              {metric === "Sales Ratio" &&
                                                `${calcRatioAchievedPercentage(
                                                  calcSalesRatioGoal(Number(week?.weekGoals?.weeklyGoalSales || 0), Number(week?.weekGoals?.weeklyGoalPresentations || 0)),
                                                  calcSalesRatioActual(Number(week?.weekAchievements?.weeklyAchievementSales || 0), Number(week?.weekAchievements?.weeklyAchievementPresentations || 0))
                                                )}%`}
                                            </td>
                                          </tr>
                                        )
                                      )}
                                    </tbody>
                                  </table>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {weeklyData && (
                      <div className="mt-4">
                        <h3 className="mb-4 font-bold">Individual Report of {agentName}</h3>
                      </div>
                    )}

                    {weeklyData && (
                      <div className="section-holder">
                        <table className="report-table">
                          <tbody>
                            {weeklyData.map((week, weekIndex) => (
                              <tr key={`individual-${weekIndex}-${agentIndex}`}>
                                <td>
                                  <table>
                                    <thead>
                                      <tr>
                                        <th rowSpan={3} className="spacer" style={{ borderBottom: "1px solid #a0a0a0" }}>
                                          {week?.week}
                                        </th>
                                      </tr>
                                      <tr>
                                        {week?.data?.map((dayData: any, dayIndex: number) => (
                                          <th
                                            colSpan={3}
                                            className="month-title"
                                            key={`day-${dayIndex}-${agentIndex}`}
                                          >
                                            {dayData?.date} - {dayData?.day}
                                          </th>
                                        ))}
                                      </tr>
                                      <tr className="header-row">
                                        {week?.data?.map((_: any, dayIndex: number) => (
                                          <Fragment key={`headers-${dayIndex}-${agentIndex}`}>
                                            <th key={`header-goal-${dayIndex}-${agentIndex}`}>Goal</th>
                                            <th key={`header-actual-${dayIndex}-${agentIndex}`}>Actual</th>
                                            <th key={`header-achieved-${dayIndex}-${agentIndex}`}>% Achieved</th>
                                          </Fragment>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {["P", "A", "P", "S", "Appointment Ratio", "Presentation Ratio", "Sales Ratio"].map(
                                        (metric, index) => (
                                          <tr
                                            className={
                                              index === 0
                                                ? "b-tb-o"
                                                : index === 4
                                                  ? "b-bottom-o"
                                                  : index === 5
                                                    ? "b-tb-o"
                                                    : index === 6
                                                      ? "b-top-o"
                                                      : "b-tb-o"
                                            }
                                            key={`individual-row-${metric}-${index}-${weekIndex}-${agentIndex}`}
                                          >
                                            <th>{metric}</th>
                                            {week?.data?.map((dayData: any, dayIndex: number) => (
                                              <Fragment key={`cells-${dayIndex}-${metric}-${agentIndex}`}>
                                                <td key={`goal-${dayIndex}-${metric}-${agentIndex}`}>
                                                  {metric === "P" && index === 0 && formatNumber(dayData?.prospectingApproach)}
                                                  {metric === "A" && formatNumber(dayData?.appointmentsKept)}
                                                  {metric === "P" && index === 2 && formatNumber(dayData?.presentationsHeld)}
                                                  {metric === "S" && formatNumber(dayData?.salesSubmitted)}
                                                  {metric === "Appointment Ratio" && `${dayData?.APTRatioGoal || 0}%`}
                                                  {metric === "Presentation Ratio" &&
                                                    `${calcPresentationRatioGoal(Number(dayData?.presentationsHeld || 0), Number(dayData?.appointmentsKept || 0))}%`}
                                                  {metric === "Sales Ratio" &&
                                                    `${calcSalesRatioGoal(Number(dayData?.salesSubmitted || 0), Number(dayData?.presentationsHeld || 0))}%`}
                                                </td>
                                                <td key={`actual-${dayIndex}-${metric}-${agentIndex}`}>
                                                  {metric === "P" && index === 0 && formatNumber(dayData?.p_daily)}
                                                  {metric === "A" && formatNumber(dayData?.a_daily)}
                                                  {metric === "P" && index === 2 && formatNumber(dayData?.pr_daily)}
                                                  {metric === "S" && formatNumber(dayData?.s_daily?.length)}
                                                  {metric === "Appointment Ratio" && `${dayData?.APTRatioActual || 0}%`}
                                                  {metric === "Presentation Ratio" &&
                                                    `${calcPresentationRatioActual(Number(dayData?.pr_daily || 0), Number(dayData?.a_daily || 0))}%`}
                                                  {metric === "Sales Ratio" &&
                                                    `${calcSalesRatioActual(Number(dayData?.s_daily?.length || 0), Number(dayData?.pr_daily || 0))}%`}
                                                </td>
                                                <td key={`achieved-${dayIndex}-${metric}-${agentIndex}`}>
                                                  {metric === "P" && index === 0 && `${dayData?.achievedProspecting || 0}%`}
                                                  {metric === "A" && `${dayData?.achievedAppointments || 0}%`}
                                                  {metric === "P" && index === 2 && `${dayData?.achievedPresentations || 0}%`}
                                                  {metric === "S" && `${dayData?.achievedSales || 0}%`}
                                                  {metric === "Appointment Ratio" && `${dayData?.APTRatioAchievedPercentage || 0}%`}
                                                  {metric === "Presentation Ratio" &&
                                                    `${calcRatioAchievedPercentage(
                                                      calcPresentationRatioGoal(Number(dayData?.presentationsHeld || 0), Number(dayData?.appointmentsKept || 0)),
                                                      calcPresentationRatioActual(Number(dayData?.pr_daily || 0), Number(dayData?.a_daily || 0))
                                                    )}%`}
                                                  {metric === "Sales Ratio" &&
                                                    `${calcRatioAchievedPercentage(
                                                      calcSalesRatioGoal(Number(dayData?.salesSubmitted || 0), Number(dayData?.presentationsHeld || 0)),
                                                      calcSalesRatioActual(Number(dayData?.s_daily?.length || 0), Number(dayData?.pr_daily || 0))
                                                    )}%`}
                                                </td>
                                              </Fragment>
                                            ))}
                                          </tr>
                                        )
                                      )}
                                    </tbody>
                                  </table>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="mt-10 flex items-center justify-center">
                <p className="text-xl text-gray-600">No data available</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default BulkReport;
