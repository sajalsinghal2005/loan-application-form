import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import type { LoanApplication } from "../../types";
import { 
  TrendingUp, 
  Clock, 
  XCircle, 
  CheckCircle2, 
  Search, 
  Filter, 
  Calendar,
  ExternalLink,
  Loader2
} from "lucide-react";
import toast from "react-hot-toast";

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  useEffect(() => {
    // Read all loan applications across all users in real-time
    const unsubscribe = onSnapshot(
      collection(db, "loanApplications"),
      (snapshot) => {
        const appsList: LoanApplication[] = [];
        snapshot.forEach((doc) => {
          appsList.push(doc.data() as LoanApplication);
        });
        
        // Sort by updatedAt descending
        appsList.sort((a, b) => {
          const tA = a.updatedAt?.seconds || 0;
          const tB = b.updatedAt?.seconds || 0;
          return tB - tA;
        });

        setApplications(appsList);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore admin listener error:", error);
        toast.error("Failed to load global loan applications database.");
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  // Calculate dynamic metrics
  const totalVolume = applications.reduce((acc, app) => acc + (app.approvedAmount || 0), 0);
  const pendingCount = applications.filter((app) => app.status === "under_review").length;
  const approvedCount = applications.filter((app) => app.status === "approved").length;
  const rejectedCount = applications.filter((app) => app.status === "rejected").length;
  const draftCount = applications.filter((app) => app.status === "draft").length;

  // Filter application list
  const filteredApps = applications.filter((app) => {
    const fullName = `${app.personalInfo?.firstName || ""} ${app.personalInfo?.lastName || ""}`.toLowerCase();
    const pan = (app.kyc?.pan || "").toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) || pan.includes(searchTerm.toLowerCase()) || app.id.includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" ? true : app.status === statusFilter;
    const matchesType = typeFilter === "all" ? true : app.loanType === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Calculate metrics for SVG Bar Chart (Loan Type volumes)
  const typeCounts = {
    "Personal Loan": applications.filter((app) => app.loanType === "Personal Loan").length,
    "Home Loan": applications.filter((app) => app.loanType === "Home Loan").length,
    "Business Loan": applications.filter((app) => app.loanType === "Business Loan").length,
  };
  const maxCount = Math.max(...Object.values(typeCounts), 1);

  // Status breakdown percentages
  const totalCount = applications.length || 1;
  const statusPercentages = {
    approved: Math.round((approvedCount / totalCount) * 100),
    pending: Math.round((pendingCount / totalCount) * 100),
    rejected: Math.round((rejectedCount / totalCount) * 100),
    draft: Math.round((draftCount / totalCount) * 100),
  };

  return (
    <div className="space-y-8">
      {/* Metric Cards Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1 */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition flex items-center gap-4">
          <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-500 shrink-0">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400">Approved Volume</p>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-1">
              ₹{totalVolume.toLocaleString()}
            </h3>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition flex items-center gap-4">
          <div className="p-4 bg-cyan-500/10 rounded-2xl text-cyan-500 shrink-0">
            <Clock className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400">Review Workload</p>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-1">
              {pendingCount} Pending
            </h3>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition flex items-center gap-4">
          <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-500 shrink-0">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400">Sanctioned Accounts</p>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-1">
              {approvedCount} Closed
            </h3>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition flex items-center gap-4">
          <div className="p-4 bg-red-500/10 rounded-2xl text-red-500 shrink-0">
            <XCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400">Disapprovals</p>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-1">
              {rejectedCount} Rejected
            </h3>
          </div>
        </div>
      </div>

      {/* SVG Charts Panels */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Bar Chart: Loan Type allocation */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6">
            Allocations by Loan Product
          </h3>
          <div className="space-y-4">
            {Object.entries(typeCounts).map(([type, count]) => {
              const widthPct = Math.max((count / maxCount) * 100, 3);
              const colors: Record<string, string> = {
                "Personal Loan": "from-amber-400 to-orange-400",
                "Home Loan": "from-cyan-400 to-blue-400",
                "Business Loan": "from-emerald-400 to-teal-400",
              };
              return (
                <div key={type} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <span>{type}</span>
                    <span className="font-bold text-slate-850 dark:text-cyan-400">{count} requests</span>
                  </div>
                  <div className="h-4 w-full bg-slate-100 rounded-full dark:bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className={`h-full bg-gradient-to-r ${colors[type]} rounded-full transition-all duration-500`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Doughnut representation: status distribution */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition flex flex-col justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
            Underwriting Funnel Metrics
          </h3>
          
          <div className="flex items-center justify-around gap-6">
            {/* Visual Mini SVG Pie Chart */}
            <div className="relative h-28 w-28 shrink-0">
              <svg viewBox="0 0 36 36" className="h-full w-full circular-chart">
                <path
                  className="circle-bg text-slate-100 dark:text-slate-800"
                  strokeDasharray="100, 100"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="circle text-emerald-500"
                  strokeDasharray={`${statusPercentages.approved}, 100`}
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-black text-slate-800 dark:text-slate-100">{statusPercentages.approved}%</span>
                <span className="text-[8px] text-slate-400 uppercase font-bold tracking-widest">Approve</span>
              </div>
            </div>

            {/* Legend Indicators */}
            <div className="text-xs space-y-2 flex-grow max-w-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 dark:text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0"></span>
                  Approved
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{approvedCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 dark:text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shrink-0 animate-pulse"></span>
                  In Audit Review
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{pendingCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 dark:text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500 shrink-0"></span>
                  Decline Disapproved
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{rejectedCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 dark:text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500 shrink-0"></span>
                  Form Drafts
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{draftCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Applications ledger table */}
      <div className="rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900 transition overflow-hidden">
        {/* Table Search & Filters bar */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-50/50 dark:bg-slate-900/30">
          <div className="relative w-full md:w-80 shrink-0">
            <Search className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none h-full w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Name, PAN, or Reference ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 text-xs border border-slate-200 bg-white placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-400 dark:border-slate-750 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Status Filter */}
            <div className="flex items-center gap-1.5 w-full sm:w-auto">
              <Filter className="h-4 w-4 text-slate-400 shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full sm:w-auto rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-cyan-400 dark:border-slate-750 dark:bg-slate-950"
              >
                <option value="all">All Status Categories</option>
                <option value="draft">Drafts</option>
                <option value="under_review">Under Review Queue</option>
                <option value="approved">Approved Sanctions</option>
                <option value="rejected">Decline Disapprovals</option>
              </select>
            </div>

            {/* Loan Product Filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full sm:w-auto rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-cyan-400 dark:border-slate-750 dark:bg-slate-950"
            >
              <option value="all">All Loan Products</option>
              <option value="Personal Loan">Personal Loan Only</option>
              <option value="Home Loan">Home Loan Only</option>
              <option value="Business Loan">Business Loan Only</option>
            </select>
          </div>
        </div>

        {/* Ledger Grid */}
        <div className="overflow-x-auto">
          {filteredApps.length === 0 ? (
            <div className="text-center py-12 p-8 text-xs text-slate-400">
              No matching loan applications found under the current search filter parameters.
            </div>
          ) : (
            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800 text-left text-xs font-semibold">
              <thead className="bg-slate-50/50 dark:bg-slate-950/20 text-slate-400 select-none uppercase tracking-wider text-[9px] font-bold">
                <tr>
                  <th className="px-6 py-4">Applicant Name & Reference</th>
                  <th className="px-6 py-4">Loan Product</th>
                  <th className="px-6 py-4">Financial Overview</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Updated Date</th>
                  <th className="px-6 py-4 text-right">Audit Worksheet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                {filteredApps.map((app) => {
                  const applicantName = `${app.personalInfo?.firstName || ""} ${app.personalInfo?.lastName || ""}`;
                  const formattedDate = app.updatedAt?.seconds 
                    ? new Date(app.updatedAt.seconds * 1000).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric"
                      })
                    : "Draft Date";

                  // Extract primary financial metrics dynamically
                  let financialMetric = "N/A";
                  if (app.employment?.employmentType === "salaried") {
                    financialMetric = `Salary: ₹${app.employment.monthlySalary?.toLocaleString()}/mo`;
                  } else if (app.employment?.employmentType === "business") {
                    financialMetric = `Turnover: ₹${app.employment.annualTurnover?.toLocaleString()}/yr`;
                  } else if (app.employment?.employmentType === "self-employed") {
                    financialMetric = `Income: ₹${app.employment.monthlyIncome?.toLocaleString()}/mo`;
                  }

                  const statusColors: Record<string, string> = {
                    draft: "bg-amber-500/10 text-amber-500 border-amber-500/25",
                    under_review: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20 animate-pulse",
                    approved: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
                    rejected: "bg-red-500/10 text-red-500 border-red-500/20",
                  };

                  const statusLabels: Record<string, string> = {
                    draft: "Draft",
                    under_review: "Pending Audit",
                    approved: "Sanctioned",
                    rejected: "Declined",
                  };

                  return (
                    <tr
                      key={app.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition cursor-pointer"
                      onClick={() => navigate(`/admin/application/${app.id}`)}
                    >
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-800 dark:text-slate-100">{applicantName || "Incomplete Draft"}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">{app.id}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-350">{app.loanType || "Product Pending"}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-350">{financialMetric}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full border text-[10px] font-bold ${statusColors[app.status]}`}>
                          {statusLabels[app.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {formattedDate}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/admin/application/${app.id}`);
                          }}
                          className="p-2 bg-slate-100 hover:bg-cyan-500 hover:text-black rounded-xl text-slate-450 dark:bg-slate-800 dark:text-cyan-400 dark:hover:bg-cyan-500 dark:hover:text-black transition"
                          title="Open Worksheet"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
