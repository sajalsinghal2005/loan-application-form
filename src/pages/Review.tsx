import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, setDoc } from "firebase/firestore";
import { useLoanStore } from "../store/loanStore";
import { useAuthStore } from "../store/useAuthStore";
import { db } from "../firebase";
import FormLayout from "../layouts/Formlayout";
import { 
  Edit3, 
  CreditCard, 
  User, 
  MapPin, 
  Briefcase, 
  Users2, 
  FileText, 
  FileCheck, 
  ShieldCheck, 
  ArrowRight,
  Loader2
} from "lucide-react";
import toast from "react-hot-toast";

export const Review: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const store = useLoanStore();
  const [submitting, setSubmitting] = useState(false);

  const {
    applicationId,
    loanType,
    personalInfo,
    kyc,
    address,
    employment,
    coApplicant,
    documents,
    resetStore
  } = store;

  const handleSubmitApplication = async () => {
    if (!user || !applicationId) {
      toast.error("Invalid session. Please login and try again.");
      return;
    }

    setSubmitting(true);
    try {
      const finalAppData = {
        userId: user.uid,
        loanType,
        personalInfo,
        kyc,
        address,
        employment,
        coApplicant,
        documents,
        status: "under_review",
        step: 8,
        updatedAt: new Date(),
      };

      const docRef = doc(db, "loanApplications", applicationId);
      await setDoc(docRef, finalAppData, { merge: true });

      toast.success("Application Submitted Successfully! 🚀");
      
      // Clear draft since it is submitted
      resetStore();
      
      navigate("/dashboard");
    } catch (error: any) {
      console.error("Submission error:", error);
      toast.error(error.message || "Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderSectionHeader = (title: string, Icon: any, editRoute: string) => {
    return (
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 dark:border-slate-800">
        <div className="flex items-center gap-2 text-slate-800 dark:text-cyan-400">
          <Icon className="h-5 w-5" />
          <h3 className="text-sm font-bold tracking-wide uppercase">{title}</h3>
        </div>
        <button
          onClick={() => navigate(editRoute)}
          className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-cyan-600 dark:text-slate-400 dark:hover:text-cyan-400 transition"
        >
          <Edit3 className="h-3.5 w-3.5" />
          Edit
        </button>
      </div>
    );
  };

  const renderDataField = (label: string, value: string | number | undefined | null) => {
    return (
      <div>
        <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">
          {label}
        </p>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          {value || <span className="text-xs font-normal text-slate-400 italic">Not Provided</span>}
        </p>
      </div>
    );
  };

  return (
    <FormLayout title="Application Audit Review">
      
      <div className="mb-6 rounded-2xl bg-cyan-500/5 border border-cyan-500/10 p-5 flex items-start gap-4">
        <ShieldCheck className="h-6 w-6 text-cyan-500 shrink-0" />
        <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          <strong>Review & Signoff:</strong> Please carefully review all entered data before final submission. Once submitted, your data is pushed directly to underwriters and credit bureaus. Unauthorized or fraudulent statements can lead to direct rejection.
        </div>
      </div>

      <div className="space-y-8 max-h-[60vh] overflow-y-auto pr-2 mb-8">
        
        {/* Section 1: Loan & Personal Info */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 dark:border-slate-800 dark:bg-slate-900/30">
          {renderSectionHeader("Loan & Onboarding", CreditCard, "/")}
          <div className="grid gap-6 sm:grid-cols-2">
            {renderDataField("Selected Loan Product", loanType)}
            {renderDataField("Application Reference ID", applicationId)}
          </div>

          <div className="mt-6">
            {renderSectionHeader("Personal Particulars", User, "/personal-info")}
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
              {renderDataField("First Name", personalInfo.firstName)}
              {renderDataField("Last Name", personalInfo.lastName)}
              {renderDataField("Email Address", personalInfo.email)}
              {renderDataField("Mobile Number", `+91 ${personalInfo.mobile}`)}
              {renderDataField("Date of Birth", personalInfo.dob)}
              {renderDataField("Gender Identification", personalInfo.gender)}
            </div>
          </div>
        </div>

        {/* Section 2: KYC Details */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 dark:border-slate-800 dark:bg-slate-900/30">
          {renderSectionHeader("Regulatory KYC Checks", ShieldCheck, "/kyc")}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">
                PAN Card ID
              </p>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                {kyc.pan}
                {kyc.panVerified && (
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold select-none">
                    Verified
                  </span>
                )}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">
                Aadhaar Number
              </p>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                **** **** {kyc.aadhaar.substring(8)}
                {kyc.aadhaarVerified && (
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold select-none">
                    Verified
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Residential Address */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 dark:border-slate-800 dark:bg-slate-900/30">
          {renderSectionHeader("Residential Address", MapPin, "/address")}
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              {renderDataField("Address Lines", `${address.addressLine1}${address.addressLine2 ? `, ${address.addressLine2}` : ""}`)}
            </div>
            {renderDataField("PIN Code", address.pincode)}
            {renderDataField("City", address.city)}
            {renderDataField("State", address.state)}
          </div>
        </div>

        {/* Section 4: Employment Details */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 dark:border-slate-800 dark:bg-slate-900/30">
          {renderSectionHeader("Financial & Employment Ledger", Briefcase, "/employment")}
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              {renderDataField("Income Channel Profile", employment.employmentType === "salaried" ? "Salaried Professional" : employment.employmentType === "business" ? "Proprietorship / Business Owner" : "Self-Employed Consultant")}
            </div>
            
            {employment.employmentType === "salaried" && (
              <>
                {renderDataField("Employer Company Name", employment.companyName)}
                {renderDataField("Net Monthly Compensation", `₹${employment.monthlySalary?.toLocaleString()}`)}
                {renderDataField("Office Work Email", employment.workEmail)}
              </>
            )}

            {employment.employmentType === "business" && (
              <>
                {renderDataField("Registered Business Name", employment.businessName)}
                {renderDataField("Corporate GSTIN ID", employment.gstNumber)}
                {renderDataField("Gross Annual Turnover", `₹${employment.annualTurnover?.toLocaleString()}`)}
              </>
            )}

            {employment.employmentType === "self-employed" && (
              <>
                {renderDataField("Profession Domain", employment.profession)}
                {renderDataField("Average Monthly Income", `₹${employment.monthlyIncome?.toLocaleString()}`)}
              </>
            )}
          </div>
        </div>

        {/* Section 5: Co-Applicant Guarantor */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 dark:border-slate-800 dark:bg-slate-900/30">
          {renderSectionHeader("Co-Applicant / Guarantor details", Users2, "/co-applicant")}
          {!coApplicant.hasCoApplicant ? (
            <p className="text-xs text-slate-400 italic">No co-applicant or guarantor attached to this loan application.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
              {renderDataField("Full Name", coApplicant.name)}
              {renderDataField("Relationship", coApplicant.relationship)}
              {renderDataField("Net Monthly Income", `₹${coApplicant.monthlyIncome?.toLocaleString()}`)}
              {renderDataField("Guarantor Mobile", `+91 ${coApplicant.mobile}`)}
            </div>
          )}
        </div>

        {/* Section 6: Document Upload Previews */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 dark:border-slate-800 dark:bg-slate-900/30">
          {renderSectionHeader("Attached Legal Documents", FileText, "/documents")}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="p-3 border border-slate-200 rounded-xl flex items-center gap-2 bg-white dark:border-slate-800 dark:bg-slate-950">
              <FileCheck className="h-5 w-5 text-emerald-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">PAN Card Copy</p>
                <a href={documents.panCardUrl} target="_blank" rel="noreferrer" className="text-[10px] text-cyan-500 hover:underline">View File</a>
              </div>
            </div>
            
            <div className="p-3 border border-slate-200 rounded-xl flex items-center gap-2 bg-white dark:border-slate-800 dark:bg-slate-950">
              <FileCheck className="h-5 w-5 text-emerald-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">Aadhaar Card Copy</p>
                <a href={documents.aadhaarCardUrl} target="_blank" rel="noreferrer" className="text-[10px] text-cyan-500 hover:underline">View File</a>
              </div>
            </div>

            <div className="p-3 border border-slate-200 rounded-xl flex items-center gap-2 bg-white dark:border-slate-800 dark:bg-slate-950">
              <FileCheck className="h-5 w-5 text-emerald-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">Income Proof</p>
                <a href={documents.incomeProofUrl} target="_blank" rel="noreferrer" className="text-[10px] text-cyan-500 hover:underline">View File</a>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Buttons */}
      <div className="pt-6 flex flex-col sm:flex-row gap-4 items-center justify-between border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          disabled={submitting}
          onClick={() => navigate("/documents")}
          className="rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 w-full sm:w-max text-center"
        >
          Previous Step
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={handleSubmitApplication}
          className="rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-500 hover:to-cyan-600 px-8 py-4 font-bold text-black shadow-lg shadow-cyan-400/20 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 w-full sm:w-max flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Securing & Submitting...
            </>
          ) : (
            <>
              Submit Application
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
      </div>
    </FormLayout>
  );
};

export default Review;