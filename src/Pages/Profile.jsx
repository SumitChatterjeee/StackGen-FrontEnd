import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Crown, Calendar, Zap, HardDrive, ArrowLeft, Loader2, FileCode, BarChart3, RefreshCw } from "lucide-react";
import ConstellationBackground from "../Components/ConstellationBackground";
import { getMySubscription, getPlans } from "../Services/SubscriptionApi";
import Avatar from "@mui/material/Avatar";
import { deepPurple } from "@mui/material/colors";

const FREE_PLAN_FALLBACK = {
  name: "FREE",
  maxProjects: 1,
  maxTokensPerDay: 50000,
  unlimitedAi: false,
  price: 0,
};

function formatTokens(tokens) {
  if (tokens === null || tokens === undefined) return "—";
  if (tokens >= 1000000) return `${(tokens / 1000000).toFixed(1)}M`;
  if (tokens >= 1000) return `${(tokens / 1000).toFixed(1)}K`;
  return tokens.toLocaleString();
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

function getPlanDisplayName(plan) {
  if (!plan) return "Free";
  const name = typeof plan === "string" ? plan : plan.name || "FREE";
  return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
}

function getStatusBadge(status) {
  if (!status) return { label: "Inactive", color: "bg-zinc-800 text-zinc-400" };
  const s = status.toLowerCase();
  if (s === "active") return { label: "Active", color: "bg-emerald-900/50 text-emerald-400 border border-emerald-800" };
  if (s === "canceled" || s === "cancelled") return { label: "Canceled", color: "bg-red-900/50 text-red-400 border border-red-800" };
  if (s === "past_due") return { label: "Past Due", color: "bg-amber-900/50 text-amber-400 border border-amber-800" };
  return { label: status, color: "bg-zinc-800 text-zinc-400" };
}

export default function Profile() {
  const navigate = useNavigate();
  const [subscription, setSubscription] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = userData?.name || userData?.username || "User";
  const userEmail = userData?.email || userData?.username || "";
  const userPlan = userData?.plan || "FREE";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [subData, plansData] = await Promise.all([
        getMySubscription(),
        getPlans().catch(() => []),
      ]);
      setSubscription(subData || null);
      setPlans(Array.isArray(plansData) ? plansData : []);

      // Update localStorage user.plan with the actual plan name from the API
      if (subData?.plan?.name) {
        const updatedUser = { ...userData, plan: subData.plan.name };
        localStorage.setItem("user", JSON.stringify(updatedUser));
      }
    } catch (err) {
      console.warn("Failed to fetch profile data.", err);
      setError("Could not load subscription data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // Safely resolve plan name and details
  // subscription?.plan is an object: { id, name, maxProjects, maxTokensPerDay, unlimitedAi, price }
  const subscriptionPlanName = subscription?.plan?.name;
  const currentPlanName = subscriptionPlanName || userPlan;

  // Find matching plan from API list, or use fallback
  const currentPlanDetails = plans.find(
    (p) => p && p.name === currentPlanName
  ) || FREE_PLAN_FALLBACK;

  // Usage stats with safe defaults
  const tokenUsed = subscription?.tokenUsedThisCycle;
  const maxTokens = currentPlanDetails?.maxTokensPerDay || 50000;
  const usagePercent = (tokenUsed !== null && tokenUsed !== undefined && maxTokens > 0)
    ? Math.min(Math.round((tokenUsed / maxTokens) * 100), 100)
    : 0;

  const statusBadge = getStatusBadge(subscription?.status);

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <ConstellationBackground />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen">
        {/* Top Navigation Bar */}
        <nav className="border-b border-zinc-800 bg-black/50 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-8">
                <Link to="/" className="text-2xl font-bold text-white tracking-wider hover:opacity-80 transition-opacity">
                  StackGen
                </Link>
                <div className="hidden sm:flex items-center gap-1">
                  <Link
                    to="/"
                    className="px-4 py-2 rounded-xl text-sm text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all"
                  >
                    Home
                  </Link>
                  <Link
                    to="/projects"
                    className="px-4 py-2 rounded-xl text-sm text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all"
                  >
                    Projects
                  </Link>
                  <Link
                    to="/subscription"
                    className="px-4 py-2 rounded-xl text-sm text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all"
                  >
                    Subscription
                  </Link>
                  <Link
                    to="/profile"
                    className="px-4 py-2 rounded-xl text-sm text-white bg-zinc-900 border border-zinc-800 transition-all"
                  >
                    Profile
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white">
                My Profile
              </h1>
              <p className="text-zinc-400 mt-2">
                View your account details and usage analytics
              </p>
            </div>
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-zinc-400 hover:text-white hover:bg-zinc-900 border border-zinc-800 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <Loader2 className="h-10 w-10 text-zinc-500 animate-spin mb-4" />
              <p className="text-zinc-400">Loading profile data...</p>
            </div>
          ) : error ? (
            <div className="p-4 rounded-xl bg-red-900/30 border border-red-800 text-red-400 text-sm">
              {error}
            </div>
          ) : (
            <div className="space-y-6">
              {/* User Info Card */}
              <div className="bg-zinc-900/60 backdrop-blur-sm border border-zinc-800 rounded-2xl p-6 sm:p-8">
                <div className="flex items-center gap-4 sm:gap-6">
                  <Avatar
                    sx={{
                      bgcolor: deepPurple[500],
                      width: 64,
                      height: 64,
                      fontSize: 24,
                      fontWeight: 600,
                    }}
                  >
                    {userName?.charAt(0).toUpperCase()}
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <h2 className="text-xl font-bold text-white truncate">{userName}</h2>
                    <p className="text-zinc-400 text-sm truncate">{userEmail}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadge.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          statusBadge.label === "Active" ? "bg-emerald-500" : "bg-zinc-500"
                        }`} />
                        {statusBadge.label}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-800 text-zinc-300">
                        <Crown className="h-3 w-3 text-yellow-500" />
                        {getPlanDisplayName(currentPlanName)}
                      </span>
                    </div>
                  </div>
                  <Link
                    to="/subscription"
                    className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white text-black hover:bg-zinc-200 transition-all hover:scale-105"
                  >
                    <Crown className="h-4 w-4" />
                    Manage Plan
                  </Link>
                </div>
              </div>

              {/* Usage Analytics Card */}
              <div className="bg-zinc-900/60 backdrop-blur-sm border border-zinc-800 rounded-2xl p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-6">
                  <BarChart3 className="h-5 w-5 text-blue-500" />
                  <h2 className="text-lg font-bold text-white">Usage Analytics</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Token Usage */}
                  <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
                    <div className="flex items-center gap-2 mb-3">
                      <Zap className="h-4 w-4 text-yellow-500" />
                      <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">Tokens Used</span>
                    </div>
                    <p className="text-2xl font-bold text-white">
                      {tokenUsed !== null && tokenUsed !== undefined ? formatTokens(tokenUsed) : "—"}
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">
                      of {formatTokens(maxTokens)} daily limit
                    </p>
                    {/* Progress bar */}
                    <div className="mt-3 w-full h-1.5 bg-zinc-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          usagePercent > 80 ? "bg-red-500" : usagePercent > 50 ? "bg-amber-500" : "bg-emerald-500"
                        }`}
                        style={{ width: `${usagePercent}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-zinc-600 mt-1">{usagePercent}% consumed</p>
                  </div>

                  {/* Max Projects */}
                  <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
                    <div className="flex items-center gap-2 mb-3">
                      <HardDrive className="h-4 w-4 text-blue-500" />
                      <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">Max Projects</span>
                    </div>
                    <p className="text-2xl font-bold text-white">
                      {currentPlanDetails?.maxProjects !== undefined ? currentPlanDetails.maxProjects : "—"}
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">
                      {getPlanDisplayName(currentPlanName)} plan limit
                    </p>
                  </div>

                  {/* AI Generation */}
                  <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
                    <div className="flex items-center gap-2 mb-3">
                      <FileCode className="h-4 w-4 text-purple-500" />
                      <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">AI Generation</span>
                    </div>
                    <p className="text-2xl font-bold text-white">
                      {currentPlanDetails?.unlimitedAi ? "Unlimited" : "Limited"}
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">
                      {currentPlanDetails?.unlimitedAi ? "No restrictions" : "Basic generation"}
                    </p>
                  </div>

                  {/* Period End */}
                  <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
                    <div className="flex items-center gap-2 mb-3">
                      <Calendar className="h-4 w-4 text-cyan-500" />
                      <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">Period End</span>
                    </div>
                    <p className="text-2xl font-bold text-white text-sm leading-tight">
                      {subscription?.periodEnd ? formatDate(subscription.periodEnd) : "—"}
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">
                      {subscription?.periodEnd ? "Billing cycle ends" : "No active subscription"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Plan Details Card */}
              <div className="bg-zinc-900/60 backdrop-blur-sm border border-zinc-800 rounded-2xl p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-6">
                  <Crown className="h-5 w-5 text-yellow-500" />
                  <h2 className="text-lg font-bold text-white">Plan Details</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 border border-zinc-800">
                    <span className="text-zinc-400 text-sm">Plan</span>
                    <span className="text-white text-sm font-semibold">{getPlanDisplayName(currentPlanName)}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 border border-zinc-800">
                    <span className="text-zinc-400 text-sm">Status</span>
                    <span className={`text-sm font-semibold ${statusBadge.label === "Active" ? "text-emerald-400" : "text-zinc-400"}`}>
                      {statusBadge.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 border border-zinc-800">
                    <span className="text-zinc-400 text-sm">Max Projects</span>
                    <span className="text-white text-sm font-semibold">
                      {currentPlanDetails?.maxProjects !== undefined ? currentPlanDetails.maxProjects : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 border border-zinc-800">
                    <span className="text-zinc-400 text-sm">Daily Token Limit</span>
                    <span className="text-white text-sm font-semibold">
                      {currentPlanDetails?.maxTokensPerDay ? formatTokens(currentPlanDetails.maxTokensPerDay) : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 border border-zinc-800">
                    <span className="text-zinc-400 text-sm">Unlimited AI</span>
                    <span className={`text-sm font-semibold ${currentPlanDetails?.unlimitedAi ? "text-emerald-400" : "text-zinc-500"}`}>
                      {currentPlanDetails?.unlimitedAi ? "Yes" : "No"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-800/30 border border-zinc-800">
                    <span className="text-zinc-400 text-sm">Price</span>
                    <span className="text-white text-sm font-semibold">
                      {currentPlanDetails?.price ? `$${(currentPlanDetails.price / 100).toFixed(2)}/mo` : "Free"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Mobile Manage Plan Button */}
              <div className="sm:hidden">
                <Link
                  to="/subscription"
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-semibold bg-white text-black hover:bg-zinc-200 transition-all"
                >
                  <Crown className="h-4 w-4" />
                  Manage Plan
                </Link>
              </div>

              {/* Back link */}
              <div className="text-center pt-4">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-300 transition-colors text-sm"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Projects
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}