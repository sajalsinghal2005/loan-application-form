import React from "react";
import { useNavigate } from "react-router-dom";
import { useLoanStore } from "../store/loanStore";
import { useAuthStore } from "../store/useAuthStore";
import { saveDraftToFirestore } from "../utils/draftSaver";
import FormLayout from "../layouts/Formlayout";
import ProgressBar from "../components/ProgressBar";
import { User, Home, Briefcase, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

export const LoanType: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const store = useLoanStore();

  const handleSelectLoanType = async (type: "Personal Loan" | "Home Loan" | "Business Loan") => {
    store.setLoanType(type);
    store.setCurrentStep(2);
    store.markStepComplete(1);

    try {
      if (user) {
        await saveDraftToFirestore(user.uid, {
          ...store,
          loanType: type,
          currentStep: 2,
        });
      }
    } catch (error) {
      console.warn("Firestore save draft error, proceeding locally:", error);
    }

    toast.success(`Selected ${type}!`);
    navigate("/personal-info");
  };

  const cards = [
    {
      type: "Personal Loan" as const,
      icon: User,
      title: "Personal Loan",
      description: "Quick cash loans for medical, travel, wedding, or personal expenses. Low documentation.",
      gradient: "from-amber-500/20 to-orange-500/20 border-orange-500/30 text-orange-500",
    },
    {
      type: "Home Loan" as const,
      icon: Home,
      title: "Home Loan",
      description: "Settle down with home building, purchase, or renovation loans at competitive interest rates.",
      gradient: "from-cyan-500/20 to-blue-500/20 border-cyan-500/30 text-cyan-400",
    },
    {
      type: "Business Loan" as const,
      icon: Briefcase,
      title: "Business Loan",
      description: "Expand operations, purchase equipment, or power working capital for your MSME business.",
      gradient: "from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-400",
    },
  ];

  return (
    <FormLayout title="Select Loan Product">
      <ProgressBar step={1} />
      
      <div className="text-center mb-8">
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Please select a financial product to initiate your digital application process.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          const isSelected = store.loanType === card.type;
          
          return (
            <motion.button
              key={card.type}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelectLoanType(card.type)}
              className={`flex flex-col text-left p-6 rounded-3xl border transition-all duration-200 bg-slate-50 hover:bg-white hover:shadow-xl dark:bg-slate-950 dark:hover:bg-slate-900 ${
                isSelected
                  ? "border-cyan-400 ring-2 ring-cyan-400/20 bg-cyan-500/5 dark:bg-cyan-500/5"
                  : "border-slate-200 dark:border-slate-800"
              }`}
            >
              <div className={`p-4 rounded-2xl w-max mb-5 bg-gradient-to-br ${card.gradient}`}>
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">
                {card.title}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-400 leading-relaxed mb-6 flex-grow">
                {card.description}
              </p>
              <div className="flex items-center gap-1 text-xs font-bold text-cyan-600 dark:text-cyan-400 mt-auto">
                Begin Application
                <ChevronRight className="h-4 w-4" />
              </div>
            </motion.button>
          );
        })}
      </div>
    </FormLayout>
  );
};

export default LoanType;