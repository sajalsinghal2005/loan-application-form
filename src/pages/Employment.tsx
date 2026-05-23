import React from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLoanStore } from "../store/loanStore";
import { useAuthStore } from "../store/useAuthStore";
import { employmentSchema } from "../schemas/loanSchemas";
import { saveDraftToFirestore } from "../utils/draftSaver";
import FormLayout from "../layouts/Formlayout";
import ProgressBar from "../components/ProgressBar";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

interface EmploymentForm {
  employmentType: "salaried" | "business" | "self-employed" | "";
  companyName?: string;
  monthlySalary?: number;
  workEmail?: string;
  businessName?: string;
  gstNumber?: string;
  annualTurnover?: number;
  profession?: string;
  monthlyIncome?: number;
}

export const Employment: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const store = useLoanStore();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EmploymentForm>({
    resolver: zodResolver(employmentSchema) as any,
    defaultValues: store.employment,
  });

  const employmentType = watch("employmentType");

  const onSubmit = async (data: any) => {
    store.setEmployment(data as any);
    store.setCurrentStep(6);
    store.markStepComplete(5);

    try {
      if (user) {
        await saveDraftToFirestore(user.uid, {
          ...store,
          employment: data,
          currentStep: 6,
        });
      }
    } catch (error) {
      console.warn("Firestore save draft error, proceeding locally:", error);
    }

    toast.success("Employment details captured!");
    navigate("/co-applicant");
  };

  return (
    <FormLayout title="Employment & Financial Profile">
      <ProgressBar step={5} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Employment Type Dropdown */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Employment Type
          </label>
          <select
            {...register("employmentType")}
            className={`w-full rounded-xl border p-4 outline-none transition duration-150 cursor-pointer ${
              errors.employmentType
                ? "border-red-500 bg-red-500/5 focus:border-red-500"
                : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-300"
            }`}
          >
            <option value="">Select Employment Type</option>
            <option value="salaried">Salaried (Full-time Employee)</option>
            <option value="business">Proprietorship / Business Owner</option>
            <option value="self-employed">Self-Employed Professional (Doctor, CA, Consultant)</option>
          </select>
          {errors.employmentType && (
            <p className="mt-1.5 text-xs text-red-500">{errors.employmentType.message}</p>
          )}
        </div>

        {/* Dynamic Fields Section */}
        <AnimatePresence mode="wait">
          {employmentType === "salaried" && (
            <motion.div
              key="salaried-form"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="grid gap-6 md:grid-cols-2 pt-4 border-t border-slate-100 dark:border-slate-800"
            >
              {/* Company Name */}
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Company Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Tata Consultancy Services, HDFC Bank"
                  {...register("companyName")}
                  className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                    errors.companyName
                      ? "border-red-500 bg-red-500/5 focus:border-red-500"
                      : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                  }`}
                />
                {errors.companyName && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.companyName.message}</p>
                )}
              </div>

              {/* Monthly Salary */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Net Monthly Salary (in ₹)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 75000"
                  {...register("monthlySalary")}
                  className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                    errors.monthlySalary
                      ? "border-red-500 bg-red-500/5 focus:border-red-500"
                      : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                  }`}
                />
                {errors.monthlySalary && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.monthlySalary.message}</p>
                )}
              </div>

              {/* Work Email */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Work / Corporate Email
                </label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  {...register("workEmail")}
                  className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                    errors.workEmail
                      ? "border-red-500 bg-red-500/5 focus:border-red-500"
                      : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                  }`}
                />
                {errors.workEmail && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.workEmail.message}</p>
                )}
              </div>
            </motion.div>
          )}

          {employmentType === "business" && (
            <motion.div
              key="business-form"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="grid gap-6 md:grid-cols-2 pt-4 border-t border-slate-100 dark:border-slate-800"
            >
              {/* Business Name */}
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Business Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Acme Retailers, Sharma Logistics"
                  {...register("businessName")}
                  className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                    errors.businessName
                      ? "border-red-500 bg-red-500/5 focus:border-red-500"
                      : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                  }`}
                />
                {errors.businessName && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.businessName.message}</p>
                )}
              </div>

              {/* GSTIN Number */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  GSTIN Number (15-Digit Alphanumeric)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 07AAAAA1111A1Z1"
                  {...register("gstNumber")}
                  className={`w-full rounded-xl border p-4 outline-none uppercase transition duration-150 ${
                    errors.gstNumber
                      ? "border-red-500 bg-red-500/5 focus:border-red-500"
                      : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                  }`}
                />
                {errors.gstNumber && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.gstNumber.message}</p>
                )}
              </div>

              {/* Annual Turnover */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Gross Annual Turnover (in ₹)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 2400000"
                  {...register("annualTurnover")}
                  className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                    errors.annualTurnover
                      ? "border-red-500 bg-red-500/5 focus:border-red-500"
                      : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                  }`}
                />
                {errors.annualTurnover && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.annualTurnover.message}</p>
                )}
              </div>
            </motion.div>
          )}

          {employmentType === "self-employed" && (
            <motion.div
              key="self-employed-form"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="grid gap-6 md:grid-cols-2 pt-4 border-t border-slate-100 dark:border-slate-800"
            >
              {/* Profession */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Profession Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Pediatrician, Chartered Accountant"
                  {...register("profession")}
                  className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                    errors.profession
                      ? "border-red-500 bg-red-500/5 focus:border-red-500"
                      : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                  }`}
                />
                {errors.profession && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.profession.message}</p>
                )}
              </div>

              {/* Monthly Income */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Average Monthly Income (in ₹)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 150000"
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
            </motion.div>
          )}
        </AnimatePresence>

        {/* Buttons */}
        <div className="pt-6 flex justify-between border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => navigate("/address")}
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

export default Employment;