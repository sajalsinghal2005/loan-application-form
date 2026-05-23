import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { ThemeToggle } from "../components/ThemeToggle";
import { 
  LayoutDashboard, 
  FileSignature, 
  ShieldCheck, 
  LogOut, 
  Menu, 
  X,
  CreditCard
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<Props> = ({ children }) => {
  const { profile, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const isAdmin = profile?.role === "admin";

  const navigationItems = isAdmin
    ? [
        { name: "Admin Console", path: "/admin", icon: ShieldCheck },
        { name: "Submit Application", path: "/", icon: FileSignature },
      ]
    : [
        { name: "My Dashboard", path: "/dashboard", icon: LayoutDashboard },
        { name: "New Application", path: "/", icon: FileSignature },
      ];

  return (
    <div className="min-h-screen bg-slate-50 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100 flex">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 transition-colors duration-200 shrink-0">
        <div className="flex items-center gap-3 mb-8 px-2">
          <CreditCard className="h-8 w-8 text-cyan-500" />
          <span className="text-xl font-bold tracking-wider text-slate-800 dark:text-cyan-400">
            LoanPro 
          </span>
        </div>

        <nav className="flex-1 space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-150 ${
                  isActive
                    ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/25 dark:shadow-cyan-500/10"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 pt-4 dark:border-slate-800 mt-auto">
          <div className="flex items-center gap-3 px-2 mb-4">
            <div className="h-9 w-9 rounded-full bg-cyan-500/15 flex items-center justify-center text-cyan-500 font-bold border border-cyan-500/30">
              {profile?.fullName?.substring(0, 1).toUpperCase() || "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate text-slate-800 dark:text-slate-100">
                {profile?.fullName || "User"}
              </p>
              <p className="text-xs text-slate-400 truncate capitalize">
                {profile?.role || "Applicant"}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-40 dark:border-slate-800 dark:bg-slate-950/80 transition-colors duration-200">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 capitalize">
              {location.pathname === "/admin"
                ? "Admin Overview"
                : location.pathname === "/dashboard"
                ? "Applicant Dashboard"
                : "Apply for Loan"}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800 hidden md:block"></div>
            <div className="hidden md:flex items-center gap-2">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Logged in as:
              </span>
              <span className="text-sm font-bold text-slate-800 dark:text-cyan-400">
                {profile?.fullName || "User"}
              </span>
            </div>
          </div>
        </header>

        {/* Dynamic Mobile Menu Overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-slate-900/40 dark:bg-slate-950/60 z-50 md:hidden backdrop-blur-sm"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", bounce: 0, duration: 0.3 }}
                className="fixed inset-y-0 left-0 w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-50 p-6 flex flex-col md:hidden"
              >
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-8 w-8 text-cyan-500" />
                    <span className="text-xl font-bold tracking-wider text-slate-800 dark:text-cyan-400">
                      LoanPro AI
                    </span>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl dark:hover:bg-slate-800"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="flex-1 space-y-2">
                  {navigationItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-150 ${
                          isActive
                            ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/25"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        {item.name}
                      </Link>
                    );
                  })}
                </nav>

                <div className="border-t border-slate-100 pt-4 dark:border-slate-800 mt-auto">
                  <div className="flex items-center gap-3 px-2 mb-4">
                    <div className="h-9 w-9 rounded-full bg-cyan-500/15 flex items-center justify-center text-cyan-500 font-bold">
                      {profile?.fullName?.substring(0, 1).toUpperCase() || "U"}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {profile?.fullName || "User"}
                      </p>
                      <p className="text-xs text-slate-400 capitalize">
                        {profile?.role || "Applicant"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
                  >
                    <LogOut className="h-5 w-5" />
                    Logout
                  </button>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Dynamic Page Container */}
        <main className="flex-1 p-6 md:p-8 bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};
