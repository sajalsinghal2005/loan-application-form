import React from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLoanStore } from "../store/loanStore";
import { useAuthStore } from "../store/useAuthStore";
import { personalInfoSchema } from "../schemas/loanSchemas";
import { saveDraftToFirestore } from "../utils/draftSaver";
import FormLayout from "../layouts/Formlayout";
import ProgressBar from "../components/ProgressBar";
import type { PersonalInfo as IPersonalInfo } from "../types";
import toast from "react-hot-toast";

export const PersonalInfo: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const store = useLoanStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<IPersonalInfo>({
    resolver: zodResolver(personalInfoSchema) as any,
    defaultValues: store.personalInfo,
  });

  const onSubmit = async (data: any) => {
    store.setPersonalInfo(data);
    store.setCurrentStep(3);
    store.markStepComplete(2);

    try {
      if (user) {
        await saveDraftToFirestore(user.uid, {
          ...store,
          personalInfo: data,
          currentStep: 3,
        });
      }
    } catch (error) {
      console.warn("Firestore save draft error, proceeding locally:", error);
    }

    toast.success("Personal information updated!");
    navigate("/kyc");
  };

  return (
    <FormLayout title="Personal Details">
      <ProgressBar step={2} />
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* First Name */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              First Name
            </label>
            <input
              type="text"
              placeholder="Enter first name"
              {...register("firstName")}
              className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                errors.firstName
                  ? "border-red-500 bg-red-500/5 focus:border-red-500"
                  : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
              }`}
            />
            {errors.firstName && (
              <p className="mt-1.5 text-xs text-red-500">{errors.firstName.message}</p>
            )}
          </div>

          {/* Last Name */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Last Name
            </label>
            <input
              type="text"
              placeholder="Enter last name"
              {...register("lastName")}
              className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                errors.lastName
                  ? "border-red-500 bg-red-500/5 focus:border-red-500"
                  : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
              }`}
            />
            {errors.lastName && (
              <p className="mt-1.5 text-xs text-red-500">{errors.lastName.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Email Address
            </label>
            <input
              type="email"
              placeholder="name@example.com"
              {...register("email")}
              className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                errors.email
                  ? "border-red-500 bg-red-500/5 focus:border-red-500"
                  : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
              }`}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>
            )}
          </div>

          {/* Mobile */}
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
                placeholder="Enter 10-digit number"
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

          {/* Date of Birth */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Date of Birth (Age &ge; 18)
            </label>
            <input
              type="date"
              {...register("dob")}
              className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                errors.dob
                  ? "border-red-500 bg-red-500/5 focus:border-red-500"
                  : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
              }`}
            />
            {errors.dob && (
              <p className="mt-1.5 text-xs text-red-500">{errors.dob.message}</p>
            )}
          </div>

          {/* Gender */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Gender
            </label>
            <select
              {...register("gender")}
              className={`w-full rounded-xl border p-4 outline-none transition duration-150 cursor-pointer ${
                errors.gender
                  ? "border-red-500 bg-red-500/5 focus:border-red-500"
                  : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950 text-slate-700 dark:text-slate-300"
              }`}
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other / Prefer not to say</option>
            </select>
            {errors.gender && (
              <p className="mt-1.5 text-xs text-red-500">{errors.gender.message}</p>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="pt-6 flex justify-between border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            Previous
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-cyan-400 hover:bg-cyan-500 px-6 py-3 font-bold text-black shadow-lg shadow-cyan-400/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Save & Next"}
          </button>
        </div>
      </form>
    </FormLayout>
  );
};

export default PersonalInfo;