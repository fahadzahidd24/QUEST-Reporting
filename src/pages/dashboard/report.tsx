/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import "./style.css";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { DownloadIcon } from "lucide-react";
import axios from "axios";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { useParams } from "react-router";

const Report = () => {
  const [loading, setLoading] = useState(false);
  const token = useSelector(
    (state: { user: { token: string } }) => state.user.token
  );
  const {
    name,
    monthvalue,
    monthlabel,
    yearvalue,
    agentId,
    managerId = "",
  } = useParams();
  interface AgentData {
    [x: string]: any;
    weeklyData?: Array<{
      [x: string]: any;
      week: string;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data: Array<any>;
    }>;
  }

  const [agentData, setAgentData] = useState<AgentData>({});

  const fetchAgentReport = async () => {
    try {
      setLoading(true);
      if (managerId) {
        const response = await axios.post(
          `${import.meta.env.VITE_SERVER_URL}/pas/monthly`,
          {
            month: `${monthvalue}/${yearvalue}`,
            agentId: agentId,
            managerId: managerId,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setAgentData(response?.data);
      } else {
        const response = await axios.post(
          `${import.meta.env.VITE_SERVER_URL}/pas/monthly`,
          {
            month: `${monthvalue}/${yearvalue}`,
            agentId: agentId,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setAgentData(response?.data);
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

  useEffect(() => {
    fetchAgentReport();
  }, []);

  const downloadPDF = () => {
    const input = document.getElementById("report-content");
    html2canvas(input, {
      scale: 2,
      backgroundColor: "#ffffff", // Ensures a white background
      ignoreElements: (element) => {
        const styles = window.getComputedStyle(element);
        return (
          styles.color.includes("oklch") ||
          styles.backgroundColor.includes("oklch")
        );
      },
    }).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      pdf.save("Agent_Report.pdf");
    });
  };

  return (
    <div className="p-8 bg-white w-full" id="report-content">
      <div className="flex justify-end mb-4">
        <DownloadIcon onClick={downloadPDF} className="mr-2" />
      </div>

      <h2 className="text-center text-xl font-bold">
        RECRUITER & MANAGEMENT REPORT
      </h2>
      <p className="text-center">
        PACC Report
        {/* (Daily, Weekly, Monthly & Annually) */}
      </p>
      <p className="text-center">
        {monthlabel}, {yearvalue}
      </p>

      {loading ? (
        <div className="flex items-center justify-center mt-10">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {agentData?.monthlyPAS && (
            <div className="mt-4">
              <h3 className="font-bold">OVERALL GOAL ACHIEVEMENT PERCENTAGE</h3>
              <p>
                P: {agentData?.monthlyPAS?.monthlyAchievedPercentageProspecting}
                %
              </p>
              <p>
                A:{" "}
                {agentData?.monthlyPAS?.monthlyAchievedPercentageAppointments}%
              </p>
              <p>
                PR: {agentData?.monthlyPAS?.monthlyAchievedPercentagePresentations}%
              </p>
              <p>
                C: {agentData?.monthlyPAS?.monthlyAchievedPercentageContracts}%
              </p>
              <p>
                APT Ratio:{" "}
                {agentData?.monthlyPAS?.monthlyAPTRatioAchievedPercentage}%
              </p>
              <p>
                PRE Ratio:{" "}
                {
                  agentData?.monthlyPAS
                    ?.monthlyPresentationsRatioAchievedPercentage
                }
                %
              </p>
              <p>
                CON Ratio:{" "}
                {agentData?.monthlyPAS?.monthlyContractsRatioAchievedPercentage}
                %
              </p>
            </div>
          )}

          {agentData?.weeklyData && (
            <div className="mt-4">
              <h3 className="font-bold mb-4">Individual Report of {name}</h3>
            </div>
          )}

          {agentData?.weeklyData && (
            <div className="section-holder">
              <table className="report-table">
                {agentData?.weeklyData?.map((week, index) => (
                  <tr key={index}>
                    <td>
                      <table>
                        <thead>
                          <tr>
                            <th
                              rowSpan={3}
                              className="spacer"
                              style={{ borderBottom: "1px solid #a0a0a0" }}
                            >
                              {week?.week}
                            </th>
                          </tr>
                          <tr>
                            {week?.data?.map((dayData, i) => (
                              <th
                                colSpan={3}
                                className="month-title"
                                key={`day-${i}`}
                              >
                                {dayData?.date} - {dayData?.day}
                              </th>
                            ))}
                          </tr>
                          <tr className="header-row">
                            {week?.data?.map((_, i) => (
                              <React.Fragment key={`headers-${i}`}>
                                <th>Goal</th>
                                <th>Actual</th>
                                <th>% Achieved</th>
                              </React.Fragment>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {[
                            "P",
                            "A",
                            "PR",
                            "C",
                            "APT Ratio",
                            "Pre Ratio",
                            "Con Ratio",
                          ].map((metric, mIdx) => (
                            <tr
                              className={
                                mIdx === 0
                                  ? "b-tb-o"
                                  : mIdx === 4
                                  ? "b-bottom-o"
                                  : mIdx === 4
                                  ? "b-top-o"
                                  : "b-tb-o"
                              }
                              key={`row-${metric}`}
                            >
                              <th>{metric}</th>
                              {week?.data?.map((dayData, i) => (
                                <React.Fragment key={`data-${i}`}>
                                  <td>
                                    {metric == "P" &&
                                      dayData?.prospectingApproach}
                                    {metric == "A" && dayData?.appointmentsKept}
                                    {metric == "PR" &&
                                      dayData?.presentationsHeld}
                                    {metric == "C" &&
                                      dayData?.contractsSigned}
                                    {metric == "APT Ratio" &&
                                      dayData?.APTRatioGoal + "%"}
                                    {metric == "Pre Ratio" &&
                                      dayData?.presentationsRatioGoal + "%"}
                                    {metric == "CON Ratio" &&
                                      dayData?.contractsRatioGoal + "%"}
                                  </td>
                                  <td>
                                    {metric == "P" && dayData?.p_daily}
                                    {metric == "A" && dayData?.a_daily}
                                    {metric == "PR" && dayData?.pr_daily}
                                    {metric == "C" && dayData?.c_daily}
                                    {metric == "APT Ratio" &&
                                      dayData?.APTRatioActual + "%"}
                                    {metric == "Pre Ratio" &&
                                      dayData?.presentationsRatioActual + "%"}
                                    {metric == "CON Ratio" &&
                                      dayData?.contractsRatioActual + "%"}
                                  </td>
                                  <td>
                                    {metric == "P" &&
                                      dayData?.achievedProspecting + "%"}
                                    {metric == "A" &&
                                      dayData?.achievedAppointments + "%"}
                                    {metric == "PR" &&
                                      dayData?.achievedPresentations + "%"}
                                    {metric == "C" &&
                                      dayData?.achievedContracts + "%"}
                                    {metric == "APT Ratio" &&
                                      dayData?.APTRatioAchievedPercentage + "%"}
                                    {metric == "Pre Ratio" &&
                                      dayData?.presentationsRatioAchievedPercentage +
                                        "%"}
                                    {metric == "CON Ratio" &&
                                      dayData?.contractsRatioAchievedPercentage +
                                        "%"}
                                  </td>
                                </React.Fragment>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                ))}
              </table>
            </div>
          )}

          {/* weekly YTD Report */}

          {agentData?.weeklyData && (
            <div className="mt-4">
              <h3 className="font-bold mb-4">Weekly YTD Report of {name}</h3>
            </div>
          )}

          {agentData?.weeklyData && (
            <div className="section-holder">
              <table className="report-table-weekly">
                {agentData?.weeklyData?.map((week, index) => (
                  <tr key={index}>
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
                              // style={{ borderBottom: "1px solid #a0a0a0" }}
                            >
                              {week?.week}
                            </th>
                          </tr>
                          {/* <tr>
                            <th
                              colSpan={3}
                              className="month-title"
                            >
                              {week?.week}
                            </th>
                        </tr> */}
                          <tr className="header-row">
                            {/* {week?.data?.map((_, i) => ( */}
                            <React.Fragment>
                              <th>Goal</th>
                              <th>Actual</th>
                              <th>% Achieved</th>
                            </React.Fragment>
                            {/* ))} */}
                          </tr>
                        </thead>
                        <tbody>
                          {[
                            "P",
                            "A",
                            "PR",
                            "C",
                            "APT Ratio",
                            "Pre Ratio",
                            "CON Ratio",
                          ].map((metric, mIdx) => (
                            <tr
                              className={
                                mIdx === 0
                                  ? "b-tb-o"
                                  : mIdx === 4
                                  ? "b-bottom-o"
                                  : mIdx === 4
                                  ? "b-top-o"
                                  : "b-tb-o"
                              }
                              key={`row-${metric}`}
                            >
                              <th>{metric}</th>
                              {/* {week?.data?.map((dayData, i) => ( */}
                              <React.Fragment>
                                <td>
                                  {metric == "P" &&
                                    week?.weekGoals?.weeklyGoalProspecting}
                                  {metric == "A" &&
                                    week?.weekGoals?.weeklyGoalAppointments}
                                  {metric == "PR" &&
                                    week?.weekGoals?.weeklyGoalPresentations}
                                  {metric == "C" &&
                                    week?.weekGoals?.weeklyGoalContracts}
                                  {metric == "APT Ratio" &&
                                    week?.weeklyAPTRatio?.weeklyAPTRatioGoal +
                                      "%"}
                                  {metric == "Pre Ratio" &&
                                    week?.weeklyPresentationsRatio
                                      ?.weeklyPresentationsRatioGoal + "%"}
                                  {metric == "CON Ratio" &&
                                    week?.weeklyContractsRatio
                                      ?.weeklyContractsRatioGoal + "%"}
                                </td>
                                <td>
                                  {metric == "P" &&
                                    week?.weekAchievements
                                      ?.weeklyAchievementProspecting}
                                  {metric == "A" &&
                                    week?.weekAchievements
                                      ?.weeklyAchievementAppointments}
                                  {metric == "PR" &&
                                    week?.weekAchievements
                                      ?.weeklyAchievementPresentations}
                                  {metric == "C" &&
                                    week?.weekAchievements
                                      ?.weeklyAchievementContracts}
                                  {metric == "APT Ratio" &&
                                    week?.weeklyAPTRatio?.weeklyAPTRatioActual +
                                      "%"}
                                  {metric == "Pre Ratio" &&
                                    week?.weeklyPresentationsRatio
                                      ?.weeklyPresentationsRatioActual + "%"}
                                  {metric == "CON Ratio" &&
                                    week?.weeklyContractsRatio
                                      ?.weeklyContractsRatioActual + "%"}
                                </td>

                                <td>
                                  {metric == "P" &&
                                    week?.weekAchievedPercentage
                                      ?.weeklyAchievedPercentageProspecting +
                                      "%"}
                                  {metric == "A" &&
                                    week?.weekAchievedPercentage
                                      ?.weeklyAchievedPercentageAppointments +
                                      "%"}
                                  {metric == "PR" &&
                                    week?.weekAchievedPercentage
                                      ?.weeklyAchievedPercentagePresentations +
                                      "%"}
                                  {metric == "C" &&
                                    week?.weekAchievedPercentage
                                      ?.weeklyAchievedPercentageContracts + "%"}
                                  {metric == "APT Ratio" &&
                                    week?.weeklyAPTRatio
                                      ?.weeklyAPTRatioAchievedPercentage + "%"}
                                  {metric == "Pre Ratio" &&
                                    week?.weeklyPresentationsRatio
                                      ?.weeklyPresentationsRatioAchievedPercentage +
                                      "%"}
                                  {metric == "CON Ratio" &&
                                    week?.weeklyContractsRatio
                                      ?.weeklyContractsRatioAchievedPercentage +
                                      "%"}
                                </td>
                              </React.Fragment>
                              {/* ))} */}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                ))}
              </table>
            </div>
          )}

          {/* monthly YTD report  */}

          {agentData?.monthlyPAS && (
            <div className="mt-4">
              <h3 className="font-bold mb-4">Monthly YTD Report of {name}</h3>
            </div>
          )}

          {agentData?.monthlyPAS && (
            <div className="section-holder">
              <table className="report-table-weekly">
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
                          <React.Fragment>
                            <th>Goal</th>
                            <th>Actual</th>
                            <th>% Achieved</th>
                          </React.Fragment>
                        </tr>
                      </thead>
                      <tbody>
                        {["P", "A", "PR", "C", "APT Ratio", "Pre Ratio", "CON Ratio"].map(
                          (metric, mIdx) => (
                            <tr
                              className={
                                mIdx === 0
                                  ? "b-tb-o"
                                  : mIdx === 4
                                  ? "b-bottom-o"
                                  : mIdx === 4
                                  ? "b-top-o"
                                  : "b-tb-o"
                              }
                              key={`row-${metric}`}
                            >
                              <th>{metric}</th>
                              <React.Fragment>
                                <td>
                                  {metric == "P" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyGoalProspecting}
                                  {metric == "A" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyGoalAppointments}
                                  {metric == "PR" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyGoalPresentations}
                                  {metric == "C" &&
                                    agentData?.monthlyPAS?.monthlyGoalContracts}
                                  {metric == "APT Ratio" &&
                                    agentData?.monthlyPAS?.monthlyAPTRatioGoal +
                                      "%"}
                                  {metric == "Pre Ratio" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyPresentationsRatioGoal + "%"}
                                  {metric == "CON Ratio" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyContractsRatioGoal + "%"}
                                </td>
                                <td>
                                  {metric == "P" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyAchievementProspecting}
                                  {metric == "A" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyAchievementAppointments}
                                  {metric == "PR" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyAchievementPresentations}
                                  {metric == "C" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyAchievementContracts}
                                  {metric == "APT Ratio" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyAPTRatioActual + "%"}
                                  {metric == "Pre Ratio" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyPresentationsRatioActual + "%"}
                                  {metric == "CON Ratio" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyContractsRatioActual + "%"}
                                </td>

                                <td>
                                  {metric == "P" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyAchievedPercentageProspecting +
                                      "%"}
                                  {metric == "A" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyAchievedPercentageAppointments +
                                      "%"}
                                  {metric == "PR" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyAchievedPercentagePresentations +
                                      "%"}
                                  {metric == "C" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyAchievedPercentageContracts +
                                      "%"}
                                  {metric == "APT Ratio" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyAPTRatioAchievedPercentage + "%"}
                                  {metric == "Pre Ratio" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyPresentationsRatioAchievedPercentage +
                                      "%"}
                                  {metric == "CON Ratio" &&
                                    agentData?.monthlyPAS
                                      ?.monthlyContractsRatioAchievedPercentage +
                                      "%"}
                                </td>
                              </React.Fragment>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </td>
                </tr>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Report;
