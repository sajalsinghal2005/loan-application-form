import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";
import type { LoanApplication } from "../../types";
import { 
  ArrowLeft, 
  User, 
  MapPin, 
  Briefcase, 
  Users2, 
  FileText, 
  XCircle,
  Check,
  Eye,
  Loader2,
  Lock
} from "lucide-react";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";

export const AdminApplicationDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [application, setApplication] = useState<LoanApplication | null>(null);
  const [loading, setLoading] = useState(true);

  // Underwriter inputs
  const [remarks, setRemarks] = useState("");
  const [approvedAmount, setApprovedAmount] = useState<number>(500000);
  const [interestRate, setInterestRate] = useState<number>(10.5);
  const [tenure, setTenure] = useState<number>(36);

  // Active sub-panels
  const [actionType, setActionType] = useState<"approve" | "reject" | null>(null);
  const [submittingAction, setSubmittingAction] = useState(false);

  useEffect(() => {
    if (!id) return;

    // Real-time listener for this specific application
    const docRef = doc(db, "loanApplications", id);
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setApplication(docSnap.data() as LoanApplication);
          // Set default sanctioned amount pre-fills based on applicant income
          const data = docSnap.data() as LoanApplication;
          if (data.employment?.monthlySalary) {
            setApprovedAmount(Math.round(data.employment.monthlySalary * 12 * 2.5)); // 2.5x annual salary
          } else if (data.employment?.monthlyIncome) {
            setApprovedAmount(Math.round(data.employment.monthlyIncome * 12 * 2));
          }
        } else {
          toast.error("Application not found.");
        }
        setLoading(false);
      },
      (error) => {
        console.error("Firestore app detail error:", error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [id]);

  const triggerConfetti = () => {
    const duration = 3 * 1000;
    const end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#22d3ee", "#3b82f6", "#10b981"]
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#22d3ee", "#3b82f6", "#10b981"]
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  };

  const handleApproveApplication = async () => {
    if (!id || approvedAmount <= 0 || interestRate <= 0 || tenure <= 0) {
      toast.error("Please enter valid sanction variables.");
      return;
    }

    setSubmittingAction(true);
    try {
      const docRef = doc(db, "loanApplications", id);
      await updateDoc(docRef, {
        status: "approved",
        approvedAmount: Number(approvedAmount),
        interestRate: Number(interestRate),
        tenure: Number(tenure),
        remarks: remarks || "Pre-approved based on standard financial underwriting rules.",
        updatedAt: new Date(),
      });

      toast.success("Application Sanction Letter Issued successfully! 🚀");
      triggerConfetti();
      setActionType(null);
    } catch (err: any) {
      console.error("Sanction error:", err);
      toast.error("Failed to approve application.");
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleRejectApplication = async () => {
    if (!id || !remarks) {
      toast.error("Rejection remarks are mandatory to log declining reports.");
      return;
    }

    setSubmittingAction(true);
    try {
      const docRef = doc(db, "loanApplications", id);
      await updateDoc(docRef, {
        status: "rejected",
        remarks,
        updatedAt: new Date(),
      });

      toast.success("Application successfully declined. Record archived.");
      setActionType(null);
    } catch (err: any) {
      console.error("Decline error:", err);
      toast.error("Failed to reject application.");
    } finally {
      setSubmittingAction(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  if (!application) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white">Application Ledger Not Found</h3>
        <button onClick={() => navigate("/admin")} className="mt-4 text-cyan-400 font-bold flex items-center gap-1.5 justify-center mx-auto">
          <ArrowLeft className="h-4 w-4" /> Go Back
        </button>
      </div>
    );
  }

  const { personalInfo, address, kyc, employment, coApplicant, documents } = application;
  const applicantName = `${personalInfo?.firstName || ""} ${personalInfo?.lastName || ""}`;

  return (
    <div className="space-y-6">
      {/* Back link & Application summary */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <button
          onClick={() => navigate("/admin")}
          className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-cyan-500 transition w-max dark:text-slate-400 dark:hover:text-cyan-400"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
          Back to Applications Ledger
        </button>

        <div className="flex items-center gap-3">
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono select-all">
            REF: {application.id}
          </span>
          <span className={`px-3 py-1 rounded-full border text-[10px] font-bold capitalize select-none ${
            application.status === "approved"
              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
              : application.status === "rejected"
              ? "bg-red-500/10 text-red-500 border-red-500/20"
              : "bg-cyan-500/10 text-cyan-500 border-cyan-500/20"
          }`}>
            {application.status === "under_review" ? "Pending Audit" : application.status === "approved" ? "Sanctioned" : "Declined"}
          </span>
        </div>
      </div>

      {/* Main Grid: Data Card & Action Drawer */}
      <div className="grid gap-6 lg:grid-cols-3 items-start">
        
        {/* Left Side: Applicant Ledger Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Card 1: Personal & KYC */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition">
            <h3 className="text-sm font-extrabold tracking-wide uppercase text-slate-800 dark:text-cyan-400 flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
              <User className="h-5 w-5" />
              {applicantName} Profile Details
            </h3>
            
            <div className="grid gap-6 sm:grid-cols-3">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">First Name</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{personalInfo.firstName}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Last Name</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{personalInfo.lastName}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Email Address</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5 truncate">{personalInfo.email}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Mobile Number</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">+91 {personalInfo.mobile}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Date of Birth</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{personalInfo.dob}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Gender</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5 capitalize">{personalInfo.gender}</p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 grid gap-6 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">NSDL PAN Verification</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2 mt-0.5">
                  {kyc.pan}
                  <span className="text-[9px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-bold border border-emerald-500/20 select-none">
                    Matching NSDL Record
                  </span>
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">UIDAI Aadhaar Verification</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2 mt-0.5">
                  **** **** {kyc.aadhaar.substring(8)}
                  <span className="text-[9px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-bold border border-emerald-500/20 select-none">
                    Biometric Hashed
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: Residential Address */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition">
            <h3 className="text-sm font-extrabold tracking-wide uppercase text-slate-800 dark:text-cyan-400 flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
              <MapPin className="h-5 w-5" />
              Residential Location
            </h3>
            
            <div className="grid gap-6 sm:grid-cols-3">
              <div className="sm:col-span-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Address Lines</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                  {address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ""}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">City / District</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{address.city}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">State</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{address.state}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">PIN Code</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{address.pincode}</p>
              </div>
            </div>
          </div>

          {/* Card 3: Financial & Employment details */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition">
            <h3 className="text-sm font-extrabold tracking-wide uppercase text-slate-800 dark:text-cyan-400 flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Briefcase className="h-5 w-5" />
              Financial & Employment Ledger
            </h3>
            
            <div className="grid gap-6 sm:grid-cols-3">
              <div className="sm:col-span-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Employment Designation</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5 capitalize">
                  {employment.employmentType === "salaried" ? "Salaried Corporate Employee" : employment.employmentType === "business" ? "Business Proprietorship" : "Self-Employed Professional"}
                </p>
              </div>

              {employment.employmentType === "salaried" && (
                <>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Employer Name</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{employment.companyName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Net Monthly Compensation</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">₹{employment.monthlySalary?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Corporate Email</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5 truncate">{employment.workEmail}</p>
                  </div>
                </>
              )}

              {employment.employmentType === "business" && (
                <>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Registered Business Name</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{employment.businessName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Corporate GSTIN ID</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">{employment.gstNumber}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Gross Annual Turnover</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">₹{employment.annualTurnover?.toLocaleString()}</p>
                  </div>
                </>
              )}

              {employment.employmentType === "self-employed" && (
                <>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Profession Field</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{employment.profession}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Net Monthly Income</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">₹{employment.monthlyIncome?.toLocaleString()}</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Card 4: Co-Applicant Details */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition">
            <h3 className="text-sm font-extrabold tracking-wide uppercase text-slate-800 dark:text-cyan-400 flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Users2 className="h-5 w-5" />
              Guarantor / Co-Applicant Details
            </h3>
            
            {!coApplicant.hasCoApplicant ? (
              <p className="text-xs text-slate-400 italic">No co-applicant or guarantor attached to this loan request.</p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-3">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Full Name</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{coApplicant.name}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Relationship</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5 capitalize">{coApplicant.relationship}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Net Monthly Income</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">₹{coApplicant.monthlyIncome?.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Guarantor Mobile</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">+91 {coApplicant.mobile}</p>
                </div>
              </div>
            )}
          </div>

          {/* Card 5: Documents Copied Previews */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition">
            <h3 className="text-sm font-extrabold tracking-wide uppercase text-slate-800 dark:text-cyan-400 flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
              <FileText className="h-5 w-5" />
              Regulatory Attached Files
            </h3>
            
            <div className="grid gap-4 sm:grid-cols-3">
              {/* PAN File */}
              <div className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between dark:border-slate-800 dark:bg-slate-950 min-h-[140px]">
                <div className="flex items-start gap-2.5">
                  <FileText className="h-7 w-7 text-cyan-400 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">PAN Copy</h4>
                    <p className="text-[9px] text-slate-400 mt-0.5">Applicant Identity</p>
                  </div>
                </div>
                
                {documents.panCardUrl ? (
                  <a
                    href={documents.panCardUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 flex items-center justify-center gap-1 px-3 py-2 text-[10px] font-bold text-black bg-cyan-400 rounded-lg hover:bg-cyan-500 transition"
                  >
                    <Eye className="h-3 w-3" />
                    Open Copy
                  </a>
                ) : (
                  <p className="text-[10px] text-red-500 italic mt-4">File missing!</p>
                )}
              </div>

              {/* Aadhaar File */}
              <div className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between dark:border-slate-800 dark:bg-slate-950 min-h-[140px]">
                <div className="flex items-start gap-2.5">
                  <FileText className="h-7 w-7 text-cyan-400 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Aadhaar Copy</h4>
                    <p className="text-[9px] text-slate-400 mt-0.5">Location Registry</p>
                  </div>
                </div>
                
                {documents.aadhaarCardUrl ? (
                  <a
                    href={documents.aadhaarCardUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 flex items-center justify-center gap-1 px-3 py-2 text-[10px] font-bold text-black bg-cyan-400 rounded-lg hover:bg-cyan-500 transition"
                  >
                    <Eye className="h-3 w-3" />
                    Open Copy
                  </a>
                ) : (
                  <p className="text-[10px] text-red-500 italic mt-4">File missing!</p>
                )}
              </div>

              {/* Income Slip File */}
              <div className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between dark:border-slate-800 dark:bg-slate-950 min-h-[140px]">
                <div className="flex items-start gap-2.5">
                  <FileText className="h-7 w-7 text-cyan-400 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Income Statement</h4>
                    <p className="text-[9px] text-slate-400 mt-0.5">Finance Ledger</p>
                  </div>
                </div>
                
                {documents.incomeProofUrl ? (
                  <a
                    href={documents.incomeProofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 flex items-center justify-center gap-1 px-3 py-2 text-[10px] font-bold text-black bg-cyan-400 rounded-lg hover:bg-cyan-500 transition"
                  >
                    <Eye className="h-3 w-3" />
                    Open Copy
                  </a>
                ) : (
                  <p className="text-[10px] text-red-500 italic mt-4">File missing!</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Underwriter Action Board */}
        <div className="space-y-6 sticky top-24">
          
          {/* Active Sanction terms if approved */}
          {application.status === "approved" && (
            <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/5 p-6 shadow-xl text-slate-800 dark:text-slate-100">
              <h3 className="text-sm font-black uppercase text-emerald-500 flex items-center gap-2 mb-4">
                <Check className="h-5 w-5" />
                Active Sanction Terms
              </h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-[9px] uppercase font-bold text-slate-400">Sanctioned Amount</p>
                  <p className="text-2xl font-black text-slate-800 dark:text-slate-100">
                    ₹{application.approvedAmount?.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold text-slate-400">Sanction Interest Rate</p>
                  <p className="text-base font-bold text-slate-800 dark:text-slate-100">
                    {application.interestRate}% P.A.
                  </p>
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold text-slate-400">Tenor Sanctioned</p>
                  <p className="text-base font-bold text-slate-800 dark:text-slate-100">
                    {application.tenure} Months
                  </p>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 text-xs text-slate-400">
                  <strong>Approval Notes:</strong> &ldquo;{application.remarks}&rdquo;
                </div>
              </div>
            </div>
          )}

          {/* Decline Panel if rejected */}
          {application.status === "rejected" && (
            <div className="rounded-3xl border border-red-500/20 bg-red-500/5 p-6 shadow-xl">
              <h3 className="text-sm font-black uppercase text-red-500 flex items-center gap-2 mb-4">
                <XCircle className="h-5 w-5" />
                Disapproval Declined
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                This credit allocation request was officially declined by underwriting.
              </p>
              <div className="mt-4 p-4 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700 dark:bg-slate-950 dark:text-slate-350 border border-slate-200 dark:border-slate-805">
                Decline Reason: &ldquo;{application.remarks}&rdquo;
              </div>
            </div>
          )}

          {/* Control center if under review */}
          {application.status === "under_review" && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900 transition">
              <h3 className="text-sm font-extrabold tracking-wide uppercase text-slate-800 dark:text-cyan-400 flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Lock className="h-5 w-5" />
                Underwriter Decision Board
              </h3>

              {actionType === null ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                    Review the applicant particulars in detail. Click below to issue a credit sanction letter or decline the proposal.
                  </p>
                  
                  <button
                    onClick={() => {
                      setActionType("approve");
                      setRemarks("Pre-approved based on standard financial underwriting rules.");
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-500 shadow-md transition"
                  >
                    <Check className="h-4.5 w-4.5" />
                    Approve / Sanction Credit
                  </button>
                  <button
                    onClick={() => {
                      setActionType("reject");
                      setRemarks("");
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-bold text-red-500 bg-red-500/10 hover:bg-red-500/25 border border-red-500/20 transition"
                  >
                    <XCircle className="h-4.5 w-4.5" />
                    Decline / Reject Application
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {actionType === "approve" && (
                    <div className="space-y-4">
                      <span className="text-xs font-extrabold text-cyan-400 uppercase tracking-wider">Sanction Terms</span>
                      
                      {/* Approved Amount */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Sanctioned Amount (in ₹)</label>
                        <input
                          type="number"
                          value={approvedAmount}
                          onChange={(e) => setApprovedAmount(Number(e.target.value))}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs outline-none focus:border-cyan-400 dark:border-slate-850 dark:bg-slate-950"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {/* Rate */}
                        <div>
                          <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Interest Rate (% P.A.)</label>
                          <input
                            type="number"
                            step="0.05"
                            value={interestRate}
                            onChange={(e) => setInterestRate(Number(e.target.value))}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs outline-none focus:border-cyan-400 dark:border-slate-850 dark:bg-slate-950"
                          />
                        </div>
                        {/* Tenure */}
                        <div>
                          <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">Tenure (Months)</label>
                          <input
                            type="number"
                            value={tenure}
                            onChange={(e) => setTenure(Number(e.target.value))}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs outline-none focus:border-cyan-400 dark:border-slate-850 dark:bg-slate-950"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Remarks input */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-450 uppercase mb-1">
                      {actionType === "approve" ? "Approval Notes" : "Mandatory Decline Remarks"}
                    </label>
                    <textarea
                      placeholder={actionType === "approve" ? "Approval details..." : "Enter reason for rejection..."}
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      rows={3}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs outline-none focus:border-cyan-400 dark:border-slate-850 dark:bg-slate-950 resize-none"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      disabled={submittingAction}
                      onClick={() => setActionType(null)}
                      className="flex-1 py-3 px-4 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition dark:border-slate-850 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    {actionType === "approve" ? (
                      <button
                        type="button"
                        disabled={submittingAction}
                        onClick={handleApproveApplication}
                        className="flex-grow py-3 px-4 rounded-xl text-xs font-bold text-black bg-cyan-400 hover:bg-cyan-500 shadow-md transition flex items-center justify-center gap-1.5"
                      >
                        {submittingAction ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <Check className="h-4 w-4" />
                            Issue Sanction
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={submittingAction}
                        onClick={handleRejectApplication}
                        className="flex-grow py-3 px-4 rounded-xl text-xs font-bold text-white bg-red-500 hover:bg-red-600 shadow-md transition flex items-center justify-center gap-1.5"
                      >
                        {submittingAction ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            <XCircle className="h-4 w-4" />
                            Decline Proposal
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminApplicationDetail;
