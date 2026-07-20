import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Crown, Check, X as XIcon, Loader2, ArrowLeft, HardDrive, FileCode, Zap, DollarSign } from "lucide-react";
import ConstellationBackground from "../Components/ConstellationBackground";
import { getPlans, getSubscription, createSubscription, cancelSubscription } from "../Services/SubscriptionApi";

const PLAN_META = {
  STARTER: {
    color: "from-zinc-500 to-zinc-400",
    border: "border-zinc-700",
    hover: "hover:border-zinc-500",
    description: "Get started with basic features",
  },
  PRO: {
    color: "from-blue-500 to-purple-600",
    border: "border-blue-700",
    hover: "hover:border-blue-500",
    popular: true,
    description: "For professionals and small teams",
  },
  BUSINESS: {
    color: "from-amber-500 to-orange-600",
    border: "border-amber-700",
    hover: "hover:border-amber-500",
    description: "For large teams and organizations",
  },
};

const FREE_PLAN = {
  id: "FREE",
  name: "Free",
  price: 0,
  maxProjects: 1,
  maxTokensPerDay: 50000,
  unlimitedAi: false,
  description: "Explore StackGen with basic access",
  color: "from-gray-500 to-gray-400",
  border: "border-zinc-700",
  hover: "hover:border-zinc-500",
};

function formatPrice(price) {
  if (!price || price === 0) return "$0";

  return `$${price.toFixed(0)}`;
}

function formatTokens(tokens) {
  if (tokens >= 1000000) return `${(tokens / 1000000).toFixed(0)}M`;
  if (tokens >= 1000) return `${(tokens / 1000).toFixed(0)}K`;
  return tokens.toLocaleString();
}

export default function Subscription() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Get current plan from localStorage as fallback
const userData = JSON.parse(localStorage.getItem("user") || "{}");
const localPlan = userData?.plan || "FREE";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
  setLoading(true);

  try {
    const [plansData, subData] = await Promise.all([
      getPlans(),
      getSubscription().catch(() => null),
    ]);

    const plansList = Array.isArray(plansData) ? plansData : [];

    setPlans(plansList);

    setCurrentPlan(
      subData?.plan?.name || localPlan
    );

  } catch (err) {
    console.warn("Failed to fetch plans. Using empty state.", err);

    setPlans([]);
    setCurrentPlan(localPlan);

  } finally {
    setLoading(false);
  }
};

  const handleUpgrade = async (plan) => {
    if (plan.rawName === currentPlan) return;

    setUpgrading(true);
    setError("");
    setSuccess("");

    try {
      const data = await createSubscription(plan);

      if (data?.checkOutUrl) {
        window.location.href = data.checkOutUrl;
        return;
      }
      // If no URL returned, update locally as fallback
      setCurrentPlan(plan.rawName);
      setSuccess(`Successfully upgraded to ${plan.name} plan!`);
      const updatedUser = { ...userData, plan: plan.rawName };
      localStorage.setItem("user", JSON.stringify(updatedUser));
    } catch (err) {
      console.warn("Failed to upgrade subscription.", err);
      setError(err?.response?.data?.message || "Failed to upgrade. Please try again.");
    } finally {
      setUpgrading(false);
    }
  };

  const handleCancel = async () => {
    if (currentPlan === "FREE") return;

    setCancelling(true);
    setError("");
    setSuccess("");

    try {
      await cancelSubscription();
      setCurrentPlan("FREE");
      setSuccess("Subscription cancelled. You've been moved to the Free plan.");

      // Update localStorage user data
      const updatedUser = { ...userData, plan: "FREE" };
      localStorage.setItem("user", JSON.stringify(updatedUser));
    } catch (err) {
      console.warn("Failed to cancel subscription.", err);
      setError(err?.response?.data?.message || "Failed to cancel. Please try again.");
    } finally {
      setCancelling(false);
    }
  };

  const isCurrentPlan = (planName) => currentPlan === planName;

  // Build display cards: Free + API plans
  const displayPlans = [
    FREE_PLAN,
    ...plans.map((plan) => {
      const meta = PLAN_META[plan.name] || {
        color: "from-purple-500 to-pink-600",
        border: "border-purple-700",
        hover: "hover:border-purple-500",
        description: "Custom plan",
      };
              return {
                id: plan.id,
                planId: plan.id,
                name: String(plan.name).charAt(0).toUpperCase() + String(plan.name).slice(1).toLowerCase(),
                rawName: plan.name,
                price: plan.price,
                maxProjects: plan.maxProjects,
                maxTokensPerDay: plan.maxTokensPerDay,
                unlimitedAi: plan.unlimitedAi,
                description: meta.description,
                color: meta.color,
                border: meta.border,
                hover: meta.hover,
                popular: meta.popular || false,
              };
    }),
  ];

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
                    className="px-4 py-2 rounded-xl text-sm text-white bg-zinc-900 border border-zinc-800 transition-all"
                  >
                    Subscription
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Crown className="h-8 w-8 text-yellow-500" />
              <h1 className="text-3xl sm:text-4xl font-bold text-white">
                Choose Your Plan
              </h1>
            </div>
            <p className="text-zinc-400 max-w-2xl mx-auto">
              Unlock more power with our premium plans. Upgrade, downgrade, or cancel at any time.
            </p>
            {loading && (
              <div className="flex items-center justify-center gap-2 mt-4">
                <Loader2 className="h-5 w-5 text-zinc-500 animate-spin" />
                <span className="text-zinc-500 text-sm">Loading plans...</span>
              </div>
            )}
            {!loading && currentPlan && (
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 rounded-full border border-zinc-800">
                <span className="text-zinc-400 text-sm">Current Plan:</span>
                <span className="text-white text-sm font-semibold">
                  {currentPlan === "FREE" ? "Free" : currentPlan.charAt(0) + currentPlan.slice(1).toLowerCase()}
                </span>
              </div>
            )}
          </div>

          {/* Success / Error Messages */}
          {success && (
            <div className="max-w-lg mx-auto mb-8 p-4 rounded-xl bg-emerald-900/30 border border-emerald-800 text-emerald-400 text-sm flex items-center gap-3">
              <Check className="h-5 w-5 flex-shrink-0" />
              {success}
            </div>
          )}
          {error && (
            <div className="max-w-lg mx-auto mb-8 p-4 rounded-xl bg-red-900/30 border border-red-800 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Plan Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {displayPlans.map((plan) => {
              const active = isCurrentPlan(plan.rawName || plan.id);
              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col bg-zinc-900/60 backdrop-blur-sm rounded-2xl p-6 transition-all duration-200 ${
                    plan.popular
                      ? `border-2 ${plan.border} ${plan.hover} shadow-xl shadow-purple-500/10 scale-[1.02]`
                      : `border border-zinc-800 ${plan.hover}`
                  } ${active ? "ring-2 ring-white/20" : ""}`}
                >
                  {/* Popular Badge */}
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="inline-flex items-center gap-1 px-4 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg">
                        <Crown className="h-3 w-3" />
                        Most Popular
                      </span>
                    </div>
                  )}

                  {/* Plan Header */}
                  <div className="mb-6">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center mb-4`}>
                      <Crown className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
                    <p className="text-zinc-400 text-xs mb-4">{plan.description}</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-white">
                        {plan.price === 0 ? "$0" : formatPrice(plan.price)}
                      </span>
                      <span className="text-zinc-500 text-sm">
                        {plan.price === 0 ? "" : "/month"}
                      </span>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="flex-1 space-y-3 mb-8">
                    <p className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">What's included</p>

                    {/* Max Projects */}
                    <div className="flex items-start gap-3">
                      <HardDrive className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span className="text-zinc-300 text-sm">
                        {plan.maxProjects === 0 ? "No projects" : `Up to ${plan.maxProjects} projects`}
                      </span>
                    </div>

                    {/* Max Tokens Per Day */}
                    <div className="flex items-start gap-3">
                      <FileCode className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span className="text-zinc-300 text-sm">
                        {plan.unlimitedAi
                          ? "Unlimited AI tokens"
                          : `${formatTokens(plan.maxTokensPerDay)} tokens / day`}
                      </span>
                    </div>

                    {/* Unlimited AI */}
                    <div className="flex items-start gap-3">
                      <Zap className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span className="text-zinc-300 text-sm">
                        {plan.unlimitedAi ? "Unlimited AI generation" : "Basic AI generation"}
                      </span>
                    </div>

                    {/* Price indicator */}
                    <div className="flex items-start gap-3">
                      <DollarSign className="h-4 w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span className="text-zinc-300 text-sm">
                        {plan.price === 0 ? "Free forever" : `$${(plan.price / 100).toFixed(0)} / month`}
                      </span>
                    </div>
                  </div>

                  {/* Action Button */}
                  {active ? (
                    <div className="space-y-2">
                      <button
                        disabled
                        className="w-full py-3 rounded-xl text-sm font-semibold bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700"
                      >
                        Current Plan
                      </button>
                      {plan.id !== "FREE" && (
                        <button
                          onClick={handleCancel}
                          disabled={cancelling}
                          className="w-full py-2.5 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-zinc-800/50 transition-colors disabled:opacity-50"
                        >
                          {cancelling ? (
                            <span className="flex items-center justify-center gap-2">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Cancelling...
                            </span>
                          ) : (
                            "Cancel & Downgrade to Free"
                          )}
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => handleUpgrade(plan)}
                      disabled={upgrading || plan.id === "FREE"}
                      className={`w-full py-3 rounded-xl text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                        plan.popular
                          ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg hover:shadow-purple-500/25 hover:scale-[1.02]"
                          : plan.id === "FREE"
                          ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700"
                          : "bg-white text-black hover:bg-zinc-200 hover:scale-[1.02]"
                      }`}
                    >
                      {upgrading ? (
                        <span className="flex items-center justify-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Upgrading...
                        </span>
                      ) : plan.id === "FREE" ? (
                        "Free Plan"
                      ) : (
                        `Upgrade to ${plan.name}`
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Back link */}
          <div className="text-center mt-12">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-300 transition-colors text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Projects
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}