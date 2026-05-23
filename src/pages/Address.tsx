import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLoanStore } from "../store/loanStore";
import { useAuthStore } from "../store/useAuthStore";
import { addressSchema } from "../schemas/loanSchemas";
import { fetchCityStateFromPincode } from "../utils/pincodeApi";
import { saveDraftToFirestore } from "../utils/draftSaver";
import FormLayout from "../layouts/Formlayout";
import ProgressBar from "../components/ProgressBar";
import { Loader2, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";

interface AddressForm {
  addressLine1: string;
  addressLine2?: string;
  pincode: string;
  city: string;
  state: string;
}

export const Address: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const store = useLoanStore();

  const [fetchingPincode, setFetchingPincode] = useState(false);
  const [pincodeSuccess, setPincodeSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: store.address,
  });

  const pincodeValue = watch("pincode");

  // Watch pincode changes and auto-fetch City/State on 6 digits
  useEffect(() => {
    const lookupPincode = async () => {
      if (pincodeValue && pincodeValue.length === 6) {
        setFetchingPincode(true);
        setPincodeSuccess(false);
        try {
          const result = await fetchCityStateFromPincode(pincodeValue);
          setValue("city", result.city);
          setValue("state", result.state);
          // Manually trigger validation on these fields to clear any errors
          trigger("city");
          trigger("state");
          setPincodeSuccess(true);
          toast.success(`PIN code matching: ${result.city}, ${result.state}`);
        } catch (error: any) {
          setValue("city", "");
          setValue("state", "");
          toast.error(error.message || "Invalid PIN code. Please verify.");
        } finally {
          setFetchingPincode(false);
        }
      } else {
        setPincodeSuccess(false);
      }
    };

    lookupPincode();
  }, [pincodeValue, setValue, trigger]);

  const onSubmit = async (data: AddressForm) => {
    store.setAddress(data);
    store.setCurrentStep(5);
    store.markStepComplete(4);

    try {
      if (user) {
        await saveDraftToFirestore(user.uid, {
          ...store,
          address: data,
          currentStep: 5,
        });
      }
    } catch (error) {
      console.warn("Firestore save draft error, proceeding locally:", error);
    }

    toast.success("Address details verified!");
    navigate("/employment");
  };

  return (
    <FormLayout title="Residential Address Details">
      <ProgressBar step={4} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Address Line 1 */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Address Line 1 (Flat, House No., Building)
            </label>
            <input
              type="text"
              placeholder="Enter building, apartment or street name"
              {...register("addressLine1")}
              className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                errors.addressLine1
                  ? "border-red-500 bg-red-500/5 focus:border-red-500"
                  : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
              }`}
            />
            {errors.addressLine1 && (
              <p className="mt-1.5 text-xs text-red-500">{errors.addressLine1.message}</p>
            )}
          </div>

          {/* Address Line 2 */}
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Address Line 2 (Area, Landmark, Sector) - Optional
            </label>
            <input
              type="text"
              placeholder="Enter landmark or locality details"
              {...register("addressLine2")}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 outline-none focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
            />
          </div>

          {/* Pincode */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              PIN Code
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="6-Digit Postal PIN"
                maxLength={6}
                {...register("pincode")}
                className={`w-full rounded-xl border p-4 pr-12 outline-none transition duration-150 ${
                  errors.pincode
                    ? "border-red-500 bg-red-500/5 focus:border-red-500"
                    : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
                }`}
              />
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                {fetchingPincode && <Loader2 className="h-5 w-5 animate-spin text-cyan-500" />}
                {pincodeSuccess && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
              </div>
            </div>
            {errors.pincode && (
              <p className="mt-1.5 text-xs text-red-500">{errors.pincode.message}</p>
            )}
          </div>

          {/* Spacer */}
          <div className="hidden md:block"></div>

          {/* City */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              City / District
            </label>
            <input
              type="text"
              placeholder="City / District"
              {...register("city")}
              className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                errors.city
                  ? "border-red-500 bg-red-500/5 focus:border-red-500"
                  : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
              }`}
            />
            {errors.city && (
              <p className="mt-1.5 text-xs text-red-500">{errors.city.message}</p>
            )}
          </div>

          {/* State */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              State
            </label>
            <input
              type="text"
              placeholder="State"
              {...register("state")}
              className={`w-full rounded-xl border p-4 outline-none transition duration-150 ${
                errors.state
                  ? "border-red-500 bg-red-500/5 focus:border-red-500"
                  : "border-slate-200 bg-slate-50 focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-950"
              }`}
            />
            {errors.state && (
              <p className="mt-1.5 text-xs text-red-500">{errors.state.message}</p>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="pt-6 flex justify-between border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => navigate("/kyc")}
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            Previous
          </button>
          <button
            type="submit"
            disabled={isSubmitting || fetchingPincode}
            className="rounded-xl bg-cyan-400 hover:bg-cyan-500 px-6 py-3 font-bold text-black shadow-lg shadow-cyan-400/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          >
            Save & Next
          </button>
        </div>
      </form>
    </FormLayout>
  );
};

export default Address;