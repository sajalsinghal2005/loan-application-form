import React from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLoanStore } from "../store/loanStore";
import { useAuthStore } from "../store/useAuthStore";
import { coApplicantSchema } from "../schemas/loanSchemas";
import { saveDraftToFirestore } from "../utils/draftSaver";
import FormLayout from "../layouts/Formlayout";
import ProgressBar from "../components/ProgressBar";
import { motion, AnimatePresence } from "framer-motion";
import { Users2 } from "lucide-react";
import toast from "react-hot-toast";

interface CoApplicantForm {
  hasCoApplicant: boolean;
  name?: string;
  relationship?: string;
  monthlyIncome?: number;
  mobile?: string;
}

export const CoApplicant: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const store = useLoanStore();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CoApplicantForm>({
    resolver: zodResolver(coApplicantSchema) as any,
    defaultValues: store.coApplicant,
  });

  const hasCoApplicant = watch("hasCoApplicant");

  const onSubmit = async (data: any) => {
    store.setCoApplicant(data as any);
    store.setCurrentStep(7);
    store.markStepComplete(6);

    try {
      if (user) {
        await saveDraftToFirestore(user.uid, {
          ...store,
          coApplicant: data,
          currentStep: 7,
        });
      }
    } catch (error) {
      console.warn("Firestore save draft error, proceeding locally:", error);
    }

    toast.success("Co-applicant details saved!");
    navigate("/documents");
  };

  return (
    <FormLayout title="Co-Applicant Details">
      <ProgressBar step={6} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Toggle Switch */}
        <div className="flex items-center justify-between p-5 rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-cyan-500/10 rounded-xl text-cyan-500 dark:text-cyan-400">
              <Users2 className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Add Co-Applicant / Guarantor
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                Adding a co-applicant can increase your overall loan approval chances and credit limits.
              </p>
            </div>
          </div>
          
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              {...register("hasCoApplicant")}
              className="sr-only peer"
            />
            <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-cyan-400"></div>
          </label>
        </div>

        {/* Dynamic Fields Section */}
        <AnimatePresence mode="wait">
          {hasCoApplicant && (
            <motion.div
              key="coapplicant-form"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid gap-6 md:grid-cols-2 pt-4 border-t border-slate-100 dark:border-slate-800"
            >
              {/* Co-applicant Full Name */}
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Co-Applicant Full Name (as on PAN/Aadhaar)
                </label>
                <input
                  type="text"
                  placeholder="Enter full name"
                  {...register("name")}
                  className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                    errors.name
                      ? "border-red-500 bg-red-500/5 focus:border-red-500"
                      : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                  }`}
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.name.message}</p>
                )}
              </div>

              {/* Relationship */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Relationship with Primary Applicant
                </label>
                <select
                  {...register("relationship")}
                  className={`w-full rounded-xl border p-4 outline-none transition duration-150 cursor-pointer ${
                    errors.relationship
                      ? "border-red-500 bg-red-500/5 focus:border-red-500"
                      : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <option value="">Select Relationship</option>
                  <option value="spouse">Spouse</option>
                  <option value="parent">Parent</option>
                  <option value="sibling">Sibling</option>
                  <option value="child">Son / Daughter</option>
                </select>
                {errors.relationship && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.relationship.message}</p>
                )}
              </div>

              {/* Monthly Income */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Co-Applicant Net Monthly Income (in ₹)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 50000"
                  {...register("monthlyIncome")}
                  className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                    errors.monthlyIncome
                      ? "border-red-500 bg-red-500/5 focus:border-red-500"
                      : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                  }`}
                />
                {errors.monthlyIncome && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.monthlyIncome.message}</p>
                )}
              </div>

              {/* Mobile Number */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Mobile Number
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-sm text-slate-400 font-semibold select-none">
                    +91
                  </span>
                  <input
                    type="tel"
                    placeholder="Enter 10-digit mobile"
                    {...register("mobile")}
                    className={`w-full rounded-xl border p-4 pl-12 outline-none transition duration-150 ${
                      errors.mobile
                        ? "border-red-500 bg-red-500/5 focus:border-red-500"
                        : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                    }`}
                  />
                </div>
                {errors.mobile && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.mobile.message}</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Buttons */}
        <div className="pt-6 flex justify-between border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => navigate("/employment")}
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            Previous
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-cyan-400 hover:bg-cyan-500 px-6 py-3 font-bold text-black shadow-lg shadow-cyan-400/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          >
            Save & Next
          </button>
        </div>
      </form>
    </FormLayout>
  );
};

export default CoApplicant;