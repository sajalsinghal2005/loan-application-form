import React from "react";
import { useNavigate } from "react-router-dom";
import { ThemeToggle } from "../components/ThemeToggle";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  title: string;
  children: React.ReactNode;
}

export const FormLayout: React.FC<Props> = ({ title, children }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 transition-colors duration-200 dark:bg-slate-950 dark:text-white flex flex-col">
      {/* Premium Multi-Step Top Bar */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-40 dark:border-slate-800 dark:bg-slate-950/80 transition-colors duration-200">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-600 border border-slate-200 bg-slate-50 hover:bg-slate-100 transition dark:text-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </button>
          <div className="h-5 w-px bg-slate-200 dark:bg-slate-800"></div>
          <span className="text-lg font-bold tracking-wider text-slate-800 dark:text-cyan-400">
            LoanPro 
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <span>256-Bit Encrypted Secure Connection</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-10 transition-colors duration-200"
          >
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5 dark:border-slate-800">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-slate-100 sm:text-3xl">
                {title}
              </h1>
              <span className="text-xs text-slate-400 dark:text-slate-500 mt-2 sm:mt-0 font-medium bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full w-max">
                Form Session active
              </span>
            </div>

            {children}
          </motion.div>
        </div>
      </div>

      {/* Modern Compact Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 dark:border-slate-800 dark:bg-slate-950/40 text-center text-xs text-slate-400">
        <p>&copy; {new Date().getFullYear()} LoanPro AI Platforms Inc. All Rights Reserved. Built for FDIC/RBI Insured Partner Banks.</p>
      </footer>
    </div>
  );
};

export default FormLayout;