import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, Mail, User as UserIcon } from "lucide-react";
import { BrandLogo, Button, Card } from "../components/ui/DesignSystem";
import { api } from "../services/api";
import type { AppRoute, User } from "../types/homeplanner";

interface AuthPageProps {
  mode: "login" | "register";
  onNavigate: (route: AppRoute) => void;
  onSuccess: (user: User) => void;
}

export function AuthPage({ mode, onNavigate, onSuccess }: AuthPageProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("arjun@homeplanner.io");
  const [password, setPassword] = useState("HomePlanner123!");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");

    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (mode === "register") {
      if (fullName.trim().length < 2) {
        setError("Please enter your full name.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);
    try {
      const res =
        mode === "login"
          ? await api.login(email, password, rememberMe)
          : await api.register(fullName, email, password);

      if (res.error) {
        setError(res.error);
      } else {
        onSuccess(res.user);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-[#0D1422] grid lg:grid-cols-12">
      {/* Left Architectural Illustration Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#172B4D] text-white p-10 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <button
            type="button"
            onClick={() => onNavigate("landing")}
            className="inline-flex items-center gap-2 text-xs text-slate-300 hover:text-white mb-10 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to HomePlanner
          </button>
          <div className="flex items-center gap-2.5 mb-6">
            <span className="font-display text-2xl font-bold">
              Home<span className="text-[#E89B52]">Planner</span>
            </span>
          </div>
          <h2 className="font-display text-3xl font-bold leading-snug mb-4">
            {mode === "login"
              ? "Welcome back to your architectural studio."
              : "Start designing your dream residence today."}
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Plan plot layouts, edit rooms in precision 2D CAD, inspect 3D elevations, and estimate construction costs in one unified workspace.
          </p>
        </div>

        {/* Crisp Architectural Blueprint SVG Illustration */}
        <div className="relative z-10 my-6 rounded-2xl bg-white/8 border border-white/15 p-5 backdrop-blur-sm">
          <img
            src="/images/style-contemporary.png"
            alt="Contemporary house preview"
            className="w-full h-44 object-cover rounded-xl mb-4"
          />
          <div className="space-y-2 text-xs text-slate-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#299D72]" />
              <span>Multi-alternative floor plan synthesis</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#299D72]" />
              <span>Real-time Three.js 3D walkthrough & cost estimator</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#299D72]" />
              <span>Zero external API keys · Local PostgreSQL & Ollama ready</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400">
          Plan Your Dream. Design Your Future.
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between lg:hidden">
            <BrandLogo />
            <button
              type="button"
              onClick={() => onNavigate("landing")}
              className="text-xs font-medium text-[#526B8A] hover:text-[#172B4D]"
            >
              Back
            </button>
          </div>

          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#172B4D] dark:text-white">
              {mode === "login" ? "Sign in to HomePlanner" : "Create your HomePlanner account"}
            </h1>
            <p className="mt-1.5 text-sm text-[#788397] dark:text-slate-400">
              {mode === "login"
                ? "Access your saved floor plans, 3D models, and cost estimates."
                : "Set up your workspace in seconds and generate your first floor plan."}
            </p>
          </div>

          <Card className="p-6 sm:p-7">
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-[#788397] absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Arjun Mehta"
                      required
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm focus:outline-none focus:ring-2 focus:ring-[#E89B52]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#788397] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm focus:outline-none focus:ring-2 focus:ring-[#E89B52]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#788397] absolute left-3.5 top-3" />
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm focus:outline-none focus:ring-2 focus:ring-[#E89B52]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-2.5 text-[#788397] hover:text-[#172B4D] cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === "register" && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#788397] absolute left-3.5 top-3" />
                    <input
                      type={showPass ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      required
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm focus:outline-none focus:ring-2 focus:ring-[#E89B52]"
                    />
                  </div>
                </div>
              )}

              {mode === "login" && (
                <div className="flex items-center justify-between text-xs">
                  <label className="inline-flex items-center gap-2 text-[#526B8A] dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 accent-[#172B4D]"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() => setInfo("Demo credentials are pre-filled (arjun@homeplanner.io / HomePlanner123!).")}
                    className="text-[#E89B52] font-medium hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-[#DC5656]/10 border border-[#DC5656]/30 text-xs font-medium text-[#DC5656]">
                  {error}
                </div>
              )}
              {info && (
                <div className="p-3 rounded-xl bg-[#299D72]/10 border border-[#299D72]/30 text-xs font-medium text-[#299D72]">
                  {info}
                </div>
              )}

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
                {loading
                  ? "Authenticating..."
                  : mode === "login"
                  ? "Login to Workspace"
                  : "Create Account"}
              </Button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-sm text-[#788397] dark:text-slate-400">
              {mode === "login" ? (
                <>
                  New to HomePlanner?{" "}
                  <button
                    type="button"
                    onClick={() => onNavigate("register")}
                    className="font-semibold text-[#172B4D] dark:text-[#E89B52] hover:underline cursor-pointer"
                  >
                    Sign Up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => onNavigate("login")}
                    className="font-semibold text-[#172B4D] dark:text-[#E89B52] hover:underline cursor-pointer"
                  >
                    Login
                  </button>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
