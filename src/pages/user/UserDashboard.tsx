import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase";
import { useAuthStore } from "../../store/useAuthStore";
import { useLoanStore } from "../../store/loanStore";
import type { LoanApplication } from "../../types";
import { 
  PlusCircle, 
  FileText, 
  Clock, 
  CheckCircle2, 
  ChevronRight,
  TrendingUp,
  Percent,
  Calendar,
  ShieldAlert,
  Loader2
} from "lucide-react";
import toast from "react-hot-toast";

export const UserDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuthStore();
  const { loadApplication, resetStore } = useLoanStore();
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Real-time listener for user's applications
    const q = query(
      collection(db, "loanApplications"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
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
        console.error("Firestore dashboard listener error:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const handleStartNewApplication = () => {
    resetStore();
    navigate("/");
  };

  const handleResumeDraft = (app: LoanApplication) => {
    loadApplication(app);
    toast.success("Active draft reloaded! Let's complete it.");
    
    // Direct them to the correct step based on draft progress
    const stepRoutes: Record<number, string> = {
      1: "/",
      2: "/personal-info",
      3: "/kyc",
      4: "/address",
      5: "/employment",
      6: "/co-applicant",
      7: "/documents",
      8: "/review",
    };
    
    navigate(stepRoutes[app.step] || "/");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  const activeApp = applications[0]; // Fetch the most recent application

  // Calculate EMI: Monthly EMI = [P x R x (1+R)^N]/[(1+R)^N-1]
  const calculateEMI = (principal: number, annualRate: number, tenureMonths: number) => {
    const monthlyRate = annualRate / 12 / 100;
    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) / (Math.pow(1 + monthlyRate, tenureMonths) - 1);
    return Math.round(emi);
  };

  return (
    <div className="space-y-8">
      {/* Dynamic Greetings Card */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 to-slate-950 p-6 md:p-8 border border-slate-800 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Welcome back, <span className="text-cyan-400">{profile?.fullName || "Applicant"}</span>!
          </h1>
          <p className="text-xs text-slate-400 mt-2 max-w-xl">
            Monitor the real-time underwriting lifecycle of your active loan applications, update financial files, or request new credit allocations with 256-bit secure processing.
          </p>
        </div>
        {!activeApp || activeApp.status === "rejected" ? (
          <button
            onClick={handleStartNewApplication}
            className="flex items-center gap-2 rounded-xl bg-cyan-400 hover:bg-cyan-500 px-6 py-3.5 text-xs font-bold text-black shadow-lg shadow-cyan-400/10 transition-all shrink-0 active:scale-95"
          >
            <PlusCircle className="h-4.5 w-4.5" />
            Apply For Credit
          </button>
        ) : null}
      </div>

      {/* Case 1: No Applications Registered */}
      {applications.length === 0 && (
        <div className="text-center py-12 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-8 flex flex-col items-center">
          <div className="p-4 bg-slate-100 rounded-3xl text-slate-400 mb-4 dark:bg-slate-900 dark:text-slate-500">
            <FileText className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">No active applications found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md">
            You currently have no active drafts or submitted loan requests. Launch a new session below to explore customized borrowing options.
          </p>
          <button
            onClick={handleStartNewApplication}
            className="mt-6 flex items-center gap-2 rounded-xl bg-cyan-400 hover:bg-cyan-500 px-6 py-3.5 text-xs font-bold text-black shadow-md transition-all"
          >
            <PlusCircle className="h-4 w-4" />
            Start Onboarding Form
          </button>
        </div>
      )}

      {/* Case 2: Active Draft Application */}
      {activeApp && activeApp.status === "draft" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900 transition-colors duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5 mb-5 dark:border-slate-800">
            <div>
              <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-3 py-1 rounded-full text-xs font-bold select-none uppercase tracking-wider">
                Application Draft
              </span>
              <h2 className="text-lg font-bold text-slate-800 dark:text-white mt-3">
                Complete your {activeApp.loanType} Application
              </h2>
            </div>
            
            <button
              onClick={() => handleResumeDraft(activeApp)}
              className="flex items-center gap-2 rounded-xl bg-cyan-400 hover:bg-cyan-500 px-6 py-3.5 text-xs font-bold text-black shadow-md transition-all shrink-0 self-start sm:self-center"
            >
              Resume Onboarding
              <ChevronRight className="h-4.5 w-4.5" />
            </button>
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-2">
              <span>Form Progress Tracker</span>
              <span className="font-bold text-slate-600 dark:text-cyan-400">
                {Math.round((activeApp.step / 9) * 100)}% Complete
              </span>
            </div>
            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden dark:bg-slate-800">
              <div
                style={{ width: `${(activeApp.step / 9) * 100}%` }}
                className="h-full bg-gradient-to-r from-amber-400 to-orange-400 rounded-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* Case 3: Submitted / Under Review */}
      {activeApp && activeApp.status === "under_review" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900 transition-colors duration-200">
          <div className="border-b border-slate-100 pb-5 mb-5 dark:border-slate-800">
            <span className="bg-cyan-500/10 text-cyan-500 border border-cyan-500/20 px-3 py-1 rounded-full text-xs font-bold select-none uppercase tracking-wider">
              Under Review
            </span>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mt-3">
              Onboarding Audit Lifecycle
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Your {activeApp.loanType} has been secured. Our digital underwriters are validating credit registry entries.
            </p>
          </div>

          {/* Stepper Timeline */}
          <div className="relative pl-8 space-y-8 before:absolute before:inset-y-1 before:left-3.5 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
            {/* Step 1 */}
            <div className="relative">
              <span className="absolute -left-8 flex h-7.5 w-7.5 items-center justify-center rounded-full bg-emerald-500 text-white shadow">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Digital Submission Complete</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Files verified and parsed securely in Firestore.</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <span className="absolute -left-8 flex h-7.5 w-7.5 items-center justify-center rounded-full bg-cyan-400 text-black shadow animate-pulse">
                <Clock className="h-5 w-5" />
              </span>
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Biometric & KYC Document Audit</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Validating federal Aadhaar and PAN checksum records.</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative">
              <span className="absolute -left-8 flex h-7.5 w-7.5 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-400">
                <Clock className="h-4 w-4" />
              </span>
              <div>
                <h4 className="text-xs font-semibold text-slate-400">Credit Bureau Underwriting Risk Review</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">System check on credit score and debt obligation parameters.</p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="relative">
              <span className="absolute -left-8 flex h-7.5 w-7.5 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-400">
                <Clock className="h-4 w-4" />
              </span>
              <div>
                <h4 className="text-xs font-semibold text-slate-400">Credit Saction Letter Issuance</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Approved allocations will receive formal bank credit letters.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Case 4: Pre-Approved Loan Sanction */}
      {activeApp && activeApp.status === "approved" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900 transition-colors duration-200">
          <div className="border-b border-slate-100 pb-5 mb-5 dark:border-slate-800">
            <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-bold select-none uppercase tracking-wider">
              Application Approved 🎉
            </span>
            <h2 className="text-xl font-black text-slate-800 dark:text-cyan-400 mt-3">
              Congratulations! Your Credit Sanction is Ready
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Your {activeApp.loanType} proposal has been approved by the credit committee on custom terms.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Limit Card */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60 shadow-inner flex items-center gap-4">
              <div className="p-3.5 bg-emerald-500/10 rounded-xl text-emerald-500 shrink-0">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Approved Credit Limit</p>
                <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
                  ₹{activeApp.approvedAmount?.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Interest Rate */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60 shadow-inner flex items-center gap-4">
              <div className="p-3.5 bg-cyan-500/10 rounded-xl text-cyan-500 dark:text-cyan-400 shrink-0">
                <Percent className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Interest Rate (P.A.)</p>
                <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
                  {activeApp.interestRate}% <span className="text-xs font-normal text-slate-400">Reducing</span>
                </p>
              </div>
            </div>

            {/* Duration */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/60 shadow-inner flex items-center gap-4">
              <div className="p-3.5 bg-amber-500/10 rounded-xl text-amber-500 shrink-0">
                <Calendar className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Tenure Allotment</p>
                <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
                  {activeApp.tenure} <span className="text-xs font-normal text-slate-400">Months</span>
                </p>
              </div>
            </div>
          </div>

          {/* EMI summary details */}
          {activeApp.approvedAmount && activeApp.interestRate && activeApp.tenure && (
            <div className="mt-6 p-5 rounded-2xl bg-cyan-500/5 border border-cyan-500/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  Calculated Equated Monthly Installment (EMI)
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Monthly obligations: ₹{calculateEMI(activeApp.approvedAmount, activeApp.interestRate, activeApp.tenure).toLocaleString()} / month.
                </p>
              </div>
              <div className="px-5 py-2.5 bg-cyan-400 rounded-xl text-black font-extrabold text-lg select-none w-max">
                ₹{calculateEMI(activeApp.approvedAmount, activeApp.interestRate, activeApp.tenure).toLocaleString()} / mo
              </div>
            </div>
          )}

          {activeApp.remarks && (
            <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800 text-xs text-slate-400">
              <strong>Partner Bank Comments:</strong> &ldquo;{activeApp.remarks}&rdquo;
            </div>
          )}
        </div>
      )}

      {/* Case 5: Rejected */}
      {activeApp && activeApp.status === "rejected" && (
        <div className="rounded-3xl border border-red-500/30 bg-red-500/5 p-6 shadow-xl dark:border-red-900/30 dark:bg-red-950/5">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-red-500/10 rounded-2xl text-red-500 shrink-0">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <span className="bg-red-500/15 text-red-500 border border-red-500/20 px-3 py-1 rounded-full text-[10px] font-bold select-none uppercase tracking-wider">
                Application Declined
              </span>
              <h2 className="text-lg font-bold text-slate-800 dark:text-white mt-3">
                {activeApp.loanType} Proposal Disapproved
              </h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed max-w-2xl">
                We regret to inform you that our underwriting system and credit evaluation committee could not approve your credit request at this time.
              </p>
              {activeApp.remarks && (
                <div className="mt-4 p-4 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700 dark:bg-slate-900 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                  Decline Remarks: &ldquo;{activeApp.remarks}&rdquo;
                </div>
              )}
              <div className="mt-6 flex flex-wrap gap-4">
                <button
                  onClick={handleStartNewApplication}
                  className="rounded-xl bg-slate-800 px-5 py-3 text-xs font-bold text-white hover:bg-slate-700 transition dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  Submit Alternative Proposal
                </button>
                <a
                  href="mailto:support@loanpro.ai"
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50 transition dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
                >
                  Appeal Underwriting Decision
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
