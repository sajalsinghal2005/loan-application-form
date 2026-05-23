import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useLoanStore } from "../store/loanStore";

interface GuardProps {
  children: React.ReactNode;
}

// Beautiful banking pulse skeleton loader
export const LoadingScreen: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-white">
      <div className="relative flex items-center justify-center">
        <div className="h-16 w-16 animate-ping rounded-full bg-cyan-500/20 absolute"></div>
        <div className="h-10 w-10 animate-pulse rounded-full bg-cyan-400"></div>
      </div>
      <h2 className="mt-6 text-xl font-bold tracking-wider text-cyan-400">LoanPro AI</h2>
      <p className="mt-2 text-sm text-slate-400">Securing your banking workspace...</p>
    </div>
  );
};

export const ProtectedRoute: React.FC<GuardProps> = ({ children }) => {
  const { user, loading, initialized } = useAuthStore();
  const location = useLocation();

  if (!initialized || loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    // Redirect to login but save the current location they tried to access
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export const AdminRoute: React.FC<GuardProps> = ({ children }) => {
  const { profile, loading, initialized } = useAuthStore();

  if (!initialized || loading) {
    return <LoadingScreen />;
  }

  if (!profile || profile.role !== "admin") {
    // If not an admin, send them to user dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

interface StepGuardProps extends GuardProps {
  step: number;
}

export const FormStepGuard: React.FC<StepGuardProps> = ({ children, step }) => {
  const { completedSteps, loanType } = useLoanStore();

  // Step 1: Selecting Loan Type has no prerequisites
  if (step === 1) {
    return <>{children}</>;
  }

  // If they haven't selected a loan type, redirect to step 1
  if (!loanType) {
    return <Navigate to="/" replace />;
  }

  // For step N, verify that steps 1 to N-1 are marked as complete
  const missingPrerequisites = [];
  for (let i = 1; i < step; i++) {
    if (!completedSteps.includes(i)) {
      missingPrerequisites.push(i);
    }
  }

  if (missingPrerequisites.length > 0) {
    // Direct them to their earliest uncompleted step
    const earliestUncompleted = Math.min(...missingPrerequisites);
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
    
    return <Navigate to={stepRoutes[earliestUncompleted] || "/"} replace />;
  }

  return <>{children}</>;
};
