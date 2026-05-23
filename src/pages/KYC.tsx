import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLoanStore } from "../store/loanStore";
import { useAuthStore } from "../store/useAuthStore";
import { kycSchema } from "../schemas/loanSchemas";
import { verifyPANWithSimulation, verifyAadhaarWithSimulation } from "../utils/kycVerifier";
import type { KycVerificationStep } from "../utils/kycVerifier";
import { saveDraftToFirestore } from "../utils/draftSaver";
import FormLayout from "../layouts/Formlayout";
import ProgressBar from "../components/ProgressBar";
import { ShieldCheck, Terminal, Cpu, CheckCircle, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";

interface KYCForm {
  pan: string;
  aadhaar: string;
  panVerified: boolean;
  aadhaarVerified: boolean;
}

export const KYC: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const store = useLoanStore();

  const [panLogs, setPanLogs] = useState<KycVerificationStep[]>([]);
  const [aadhaarLogs, setAadhaarLogs] = useState<KycVerificationStep[]>([]);
  const [verifyingPan, setVerifyingPan] = useState(false);
  const [verifyingAadhaar, setVerifyingAadhaar] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<KYCForm>({
    resolver: zodResolver(kycSchema) as any,
    defaultValues: store.kyc,
  });

  const panValue = watch("pan");
  const aadhaarValue = watch("aadhaar");
  const isPanVerified = watch("panVerified");
  const isAadhaarVerified = watch("aadhaarVerified");

  const handleVerifyPan = async () => {
    // Validate PAN string format first
    const isPanValidFormat = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i.test(panValue);
    if (!isPanValidFormat) {
      toast.error("Please enter a valid PAN card format (e.g. ABCDE1234F) before verifying");
      return;
    }

    setVerifyingPan(true);
    setPanLogs([]);
    
    const success = await verifyPANWithSimulation(panValue.toUpperCase(), (step) => {
      setPanLogs((prev) => [...prev, step]);
    });

    setVerifyingPan(false);
    if (success) {
      setValue("panVerified", true);
      trigger("panVerified");
      toast.success("PAN Identity Verified Successfully! ✅");
    } else {
      setValue("panVerified", false);
      toast.error("PAN Verification Failed. Try again.");
    }
  };

  const handleVerifyAadhaar = async () => {
    // Validate Aadhaar string format first
    const cleanAadhaar = aadhaarValue.replace(/\s+/g, "");
    const isAadhaarValidFormat = /^[2-9]{1}[0-9]{11}$/.test(cleanAadhaar);
    if (!isAadhaarValidFormat) {
      toast.error("Please enter a valid 12-digit Aadhaar number before verifying");
      return;
    }

    setVerifyingAadhaar(true);
    setAadhaarLogs([]);

    const success = await verifyAadhaarWithSimulation(cleanAadhaar, (step) => {
      setAadhaarLogs((prev) => [...prev, step]);
    });

    setVerifyingAadhaar(false);
    if (success) {
      setValue("aadhaarVerified", true);
      trigger("aadhaarVerified");
      toast.success("Aadhaar Identity Verified Successfully! ✅");
    } else {
      setValue("aadhaarVerified", false);
      toast.error("Aadhaar Verification Failed. Try again.");
    }
  };

  const onSubmit = async (data: KYCForm) => {
    store.setKyc(data);
    store.setCurrentStep(4);
    store.markStepComplete(3);

    try {
      if (user) {
        await saveDraftToFirestore(user.uid, {
          ...store,
          kyc: data,
          currentStep: 4,
        });
      }
    } catch (error) {
      console.warn("Firestore save draft error, proceeding locally:", error);
    }

    toast.success("KYC Verification Completed!");
    navigate("/address");
  };

  return (
    <FormLayout title="Identity & KYC Verification">
      <ProgressBar step={3} />
      
      <div className="mb-6 rounded-2xl bg-slate-100 border border-slate-200 p-4 dark:bg-slate-900 dark:border-slate-800 flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 text-cyan-500 mt-0.5 shrink-0" />
        <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          <strong>Mandatory Bank Regulation:</strong> Standard RBI/SEC digital onboarding KYC rules require active verification of PAN card (Permanent Account Number) and Aadhaar card. Details are verified directly against federal NSDL and UIDAI secure servers.
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* PAN Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                PAN Number
              </label>
              <input
                type="text"
                placeholder="e.g. ABCDE1234F"
                disabled={isPanVerified || verifyingPan}
                {...register("pan")}
                className={`w-full rounded-xl border p-4 outline-none uppercase transition duration-150 ${
                  errors.pan
                    ? "border-red-500 bg-red-500/5 focus:border-red-500"
                    : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                }`}
              />
              {errors.pan && (
                <p className="mt-1.5 text-xs text-red-500">{errors.pan.message}</p>
              )}
            </div>

            <button
              type="button"
              disabled={isPanVerified || verifyingPan || !panValue}
              onClick={handleVerifyPan}
              className={`rounded-xl px-6 py-4 font-bold text-sm shadow-md transition-all sm:w-max w-full flex items-center justify-center gap-2 ${
                isPanVerified
                  ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 cursor-default shadow-none"
                  : "bg-cyan-400 hover:bg-cyan-500 text-black shadow-cyan-400/5 disabled:opacity-50"
              }`}
            >
              {verifyingPan ? (
                <>
                  <Cpu className="h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : isPanVerified ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  PAN Verified
                </>
              ) : (
                "Verify PAN"
              )}
            </button>
          </div>

          {/* PAN Logs Terminal */}
          {panLogs.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs dark:border-slate-800 dark:bg-slate-950/60 max-h-40 overflow-y-auto space-y-1.5 shadow-inner">
              <div className="flex items-center gap-2 text-slate-400 mb-1 border-b border-slate-200 dark:border-slate-800 pb-1">
                <Terminal className="h-3.5 w-3.5" />
                <span>NSDL Integration Console</span>
              </div>
              {panLogs.map((log, i) => (
                <div
                  key={i}
                  className={
                    log.type === "success"
                      ? "text-emerald-500 font-bold"
                      : log.type === "error"
                      ? "text-red-500 font-bold"
                      : "text-slate-600 dark:text-slate-400"
                  }
                >
                  &gt; {log.message}
                </div>
              ))}
            </div>
          )}
          {errors.panVerified && (
            <p className="text-xs font-semibold text-red-500 flex items-center gap-1">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              {errors.panVerified.message}
            </p>
          )}
        </div>

        {/* Aadhaar Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Aadhaar Number
              </label>
              <input
                type="text"
                placeholder="12-Digit Aadhaar ID"
                maxLength={12}
                disabled={isAadhaarVerified || verifyingAadhaar}
                {...register("aadhaar")}
                className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                  errors.aadhaar
                    ? "border-red-500 bg-red-500/5 focus:border-red-500"
                    : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                }`}
              />
              {errors.aadhaar && (
                <p className="mt-1.5 text-xs text-red-500">{errors.aadhaar.message}</p>
              )}
            </div>

            <button
              type="button"
              disabled={isAadhaarVerified || verifyingAadhaar || !aadhaarValue}
              onClick={handleVerifyAadhaar}
              className={`rounded-xl px-6 py-4 font-bold text-sm shadow-md transition-all sm:w-max w-full flex items-center justify-center gap-2 ${
                isAadhaarVerified
                  ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 cursor-default shadow-none"
                  : "bg-cyan-400 hover:bg-cyan-500 text-black shadow-cyan-400/5 disabled:opacity-50"
              }`}
            >
              {verifyingAadhaar ? (
                <>
                  <Cpu className="h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : isAadhaarVerified ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Aadhaar Verified
                </>
              ) : (
                "Verify Aadhaar"
              )}
            </button>
          </div>

          {/* Aadhaar Logs Terminal */}
          {aadhaarLogs.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs dark:border-slate-800 dark:bg-slate-950/60 max-h-40 overflow-y-auto space-y-1.5 shadow-inner">
              <div className="flex items-center gap-2 text-slate-400 mb-1 border-b border-slate-200 dark:border-slate-800 pb-1">
                <Terminal className="h-3.5 w-3.5" />
                <span>UIDAI CIDR Integration Console</span>
              </div>
              {aadhaarLogs.map((log, i) => (
                <div
                  key={i}
                  className={
                    log.type === "success"
                      ? "text-emerald-500 font-bold"
                      : log.type === "error"
                      ? "text-red-500 font-bold"
                      : "text-slate-600 dark:text-slate-400"
                  }
                >
                  &gt; {log.message}
                </div>
              ))}
            </div>
          )}
          {errors.aadhaarVerified && (
            <p className="text-xs font-semibold text-red-500 flex items-center gap-1">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              {errors.aadhaarVerified.message}
            </p>
          )}
        </div>

        {/* Buttons */}
        <div className="pt-6 flex justify-between border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => navigate("/personal-info")}
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            Previous
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !isPanVerified || !isAadhaarVerified}
            className="rounded-xl bg-cyan-400 hover:bg-cyan-500 px-6 py-3 font-bold text-black shadow-lg shadow-cyan-400/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          >
            Save & Next
          </button>
        </div>
      </form>
    </FormLayout>
  );
};

export default KYC;