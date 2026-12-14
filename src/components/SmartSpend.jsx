import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Plane,
  ShoppingBag,
  Utensils,
  Film,
  Smartphone,
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  CreditCard,
  Wallet,
  Search,
  RotateCcw,
  Award,
  CheckCircle2,
  X,
  Tag,
  MapPin,
  SlidersHorizontal
} from "lucide-react";
import CardInfo from "./CardInfo";
import smartspendBg from "../assets/smartspend_bg.mp4";

const DEFAULT_WALLET_TARGETS = [
  "cashback sbi card",
  "hdfc diners bizblack",
  "amazon pay icici",
  "axis burgundy debit card"
];

const categories = [
  {
    name: "Travel",
    icon: Plane,
    merchants: ["MakeMyTrip", "IndiGo", "Cleartrip", "Air India"],
    extraFields: [
      {
        key: "location",
        label: "Destination / Route",
        placeholder: "e.g. Delhi to Mumbai, Goa, Dubai",
        suggestions: ["Delhi → Mumbai", "Bengaluru → Goa", "International"]
      },
      {
        key: "subType",
        label: "Mode of Transport",
        placeholder: "e.g. Flight, Hotel, Train, Cab",
        suggestions: ["Flight", "Hotel Stay", "Train", "Cab / Bus"]
      }
    ]
  },
  {
    name: "Shopping",
    icon: ShoppingBag,
    merchants: ["Amazon", "Flipkart", "Myntra", "Ajio"],
    extraFields: [
      {
        key: "location",
        label: "Item Category",
        placeholder: "e.g. Fashion & Apparel, Home Decor, Groceries",
        suggestions: ["Fashion", "Groceries", "Home & Kitchen", "Beauty"]
      },
      {
        key: "subType",
        label: "Checkout Mode",
        placeholder: "e.g. Full Payment, Sale Event, Gift Voucher",
        suggestions: ["Full Swipe", "Sale / Festive Offer", "Brand Voucher"]
      }
    ]
  },
  {
    name: "Dining",
    icon: Utensils,
    merchants: ["Swiggy", "Zomato", "EazyDiner", "Starbucks"],
    extraFields: [
      {
        key: "location",
        label: "Restaurant / Locality",
        placeholder: "e.g. Connaught Place, Indiranagar, Barbeque Nation",
        suggestions: ["Fine Dining", "Cafe / Bistro", "Cloud Kitchen"]
      },
      {
        key: "subType",
        label: "Order Type",
        placeholder: "e.g. Dine-in Table Bill, Home Delivery",
        suggestions: ["Dine-in Bill", "Online Delivery", "Takeaway"]
      }
    ]
  },
  {
    name: "Movies",
    icon: Film,
    merchants: ["BookMyShow", "PVR INOX", "District"],
    extraFields: [
      {
        key: "location",
        label: "Theatre / Cinema Chain",
        placeholder: "e.g. PVR Director's Cut, INOX, Cinepolis",
        suggestions: ["PVR", "INOX", "Cinepolis", "IMAX"]
      },
      {
        key: "subType",
        label: "Movie Name & Format",
        placeholder: "e.g. Pushpa 2 (IMAX), Interstellar",
        suggestions: ["2D Standard", "IMAX 3D", "4DX", "Recliner / Gold"]
      }
    ]
  },
  {
    name: "Electronics",
    icon: Smartphone,
    merchants: ["Apple Store", "Croma", "Reliance Digital", "Amazon"],
    extraFields: [
      {
        key: "location",
        label: "Device / Brand",
        placeholder: "e.g. iPhone 16, MacBook Air, Sony OLED TV",
        suggestions: ["Smartphone", "Laptop", "Home Appliance", "Audio"]
      },
      {
        key: "subType",
        label: "Payment Preference",
        placeholder: "e.g. Full Payment, No-Cost EMI (6/12m)",
        suggestions: ["Full Payment", "No-Cost EMI", "Exchange + Card"]
      }
    ]
  },
  {
    name: "Education",
    icon: GraduationCap,
    merchants: ["Coursera", "Udemy", "University Fee", "UpGrad"],
    extraFields: [
      {
        key: "location",
        label: "Institution / Platform",
        placeholder: "e.g. Chitkara University, Coursera, AWS Cert",
        suggestions: ["College / School", "Online Course", "Exam / Cert Fee"]
      },
      {
        key: "subType",
        label: "Fee Type",
        placeholder: "e.g. Semester Tuition, Certification, Hostel",
        suggestions: ["Tuition Fee", "Certification", "Coaching"]
      }
    ]
  }
];

const quickAmounts = [2500, 10000, 25000, 50000, 100000];

export default function SmartSpend() {
  const navigate = useNavigate();

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Travel");
  const [merchant, setMerchant] = useState("");
  const [extraDetails, setExtraDetails] = useState({
    location: "",
    subType: ""
  });
  const [ownership, setOwnership] = useState("all");
  const [results, setResults] = useState(null);
  const [selectedBreakdown, setSelectedBreakdown] = useState(null);
  const [error, setError] = useState("");

  // Resolve the 4 fixed wallet cards from CardInfo
  const myWalletCards = useMemo(() => {
    return DEFAULT_WALLET_TARGETS.map((target) =>
      CardInfo.find(
        (c) =>
          c.name.toLowerCase() === target ||
          c.name.toLowerCase().includes(target)
      )
    ).filter(Boolean);
  }, []);

  const currentCategoryObj =
    categories.find((c) => c.name === category) || categories[0];

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);
    setMerchant("");
    setExtraDetails({ location: "", subType: "" });
  };

  const calculateSavings = () => {
    const value = Number(amount);

    if (!value || value <= 0) {
      setError("Please enter a valid purchase amount.");
      return;
    }

    if (!merchant.trim()) {
      setError("Please enter or select a merchant name.");
      return;
    }

    setError("");

    // Use only the 4 fixed wallet cards when "owned" is selected, otherwise all catalog cards
    let pickedCards = [];
    if (ownership === "owned") {
      pickedCards = [...myWalletCards];
    } else {
      const shuffled = [...CardInfo];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      pickedCards = shuffled.slice(0, 5);
    }

    const contextTag = [extraDetails.subType, extraDetails.location]
      .filter(Boolean)
      .join(" • ");

    // Generate distinct savings & rewards with Total Net Savings strictly under ₹700
    const computedResults = pickedCards.map((card) => {
      const isCredit = card.category?.toLowerCase().includes("credit");

      const discountRate = isCredit
        ? Number((0.03 + Math.random() * 0.06).toFixed(3))
        : Number((0.015 + Math.random() * 0.035).toFixed(3));

      const rewardRate = isCredit
        ? Number((0.015 + Math.random() * 0.035).toFixed(3))
        : Number((0.01 + Math.random() * 0.02).toFixed(3));

      // Keep total combined savings cap strictly below ₹700 (max 699)
      const maxTotalSavingsCap = isCredit
        ? Math.floor(280 + Math.random() * 419)
        : Math.floor(120 + Math.random() * 330);

      const maxDiscountCap = Math.floor(maxTotalSavingsCap * 0.65);
      const maxRewardCap = maxTotalSavingsCap - maxDiscountCap;

      const discount = Math.min(
        Math.round(value * discountRate),
        maxDiscountCap,
        Math.floor(value * 0.35)
      );

      const remainingSavingsBudget = Math.max(0, 699 - discount);

      const rewards = Math.min(
        Math.round(value * rewardRate),
        maxRewardCap,
        remainingSavingsBudget,
        value - discount
      );

      const savings = discount + rewards;
      const payable = value - discount;
      const effectiveCost = value - savings;
      const effectiveRate = ((savings / value) * 100).toFixed(1);

      const offerLabel = `${(discountRate * 100).toFixed(
        1
      )}% instant discount (up to ₹${maxDiscountCap.toLocaleString(
        "en-IN"
      )}) + ${(rewardRate * 100).toFixed(
        1
      )}% rewards on ${merchant.trim()} (${
        contextTag ? `${category} • ${contextTag}` : category
      })`;

      return {
        ...card,
        discount,
        rewards,
        savings,
        payable,
        effectiveCost,
        effectiveRate,
        offerLabel
      };
    });

computedResults.sort((a, b) => b.savings - a.savings);

    setResults(computedResults);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const reset = () => {
    setResults(null);
    setSelectedBreakdown(null);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const summarySubtitle = [
    `Spend: ₹${Number(amount).toLocaleString("en-IN")}`,
    `Category: ${category}`,
    extraDetails.location,
    extraDetails.subType,
    `Mode: ${ownership === "owned" ? "My Wallet" : "All Cards"}`
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <div className="relative min-h-screen bg-[#070B16] text-white selection:bg-purple-500/40">
      {/* Background Video + Dark Readability Overlay */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <video
          src={smartspendBg}
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070B16]/80 via-[#070B16]/70 to-[#070B16]/90" />
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-purple-700/15 blur-[130px]" />
        <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-blue-600/15 blur-[140px]" />
        <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-emerald-500/10 blur-[120px]" />
      </div>

      <button
        onClick={() => navigate("/")}
        className="
          fixed top-6 left-6 z-50
          px-5 py-3
          text-lg font-medium text-white
          bg-white/5
          border border-white/70
          rounded-md
          shadow-[0_0_12px_rgba(180,220,255,0.5)]
          backdrop-blur-sm
          transition-all duration-300
          hover:bg-white hover:text-black
          hover:shadow-[0_0_25px_rgba(180,220,255,0.8)]
          cursor-pointer
        "
      >
        ← Back to Home
      </button>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-24 pt-28 md:px-10">
        {/* Hero Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
            Spend Smarter.{" "}
            <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
              Save More.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-gray-300 md:text-base">
            Enter your planned purchase below to compare instant bank discounts
            and reward yields across {CardInfo.length} cards in our catalog.
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {!results ? (
            /* ================= EXPENSE INPUT FORM ================= */
            <motion.section
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mx-auto max-w-3xl rounded-3xl border border-white/15 bg-[#0d1226]/80 p-6 shadow-2xl backdrop-blur-2xl md:p-10"
            >
              {/* Amount Input + Quick Chips */}
              <div className="mb-8">
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-300">
                    Purchase Amount
                  </label>
                  <span className="text-xs text-gray-500">INR (₹)</span>
                </div>

                <div className="flex items-center rounded-2xl border border-white/15 bg-[#080c1a]/90 px-5 py-4 transition focus-within:border-blue-500 focus-within:shadow-[0_0_20px_rgba(59,130,246,0.2)]">
                  <span className="mr-3 text-3xl font-light text-blue-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="25,000"
                    className="w-full bg-transparent text-3xl font-bold tracking-tight text-white outline-none placeholder:text-gray-600"
                  />
                </div>

                {/* Quick Amount Presets */}
                <div className="mt-3 flex flex-wrap gap-2">
                  {quickAmounts.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(String(preset))}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                        Number(amount) === preset
                          ? "border-blue-400 bg-blue-500/20 text-blue-300"
                          : "border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      ₹{preset.toLocaleString("en-IN")}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Grid */}
              <div className="mb-8">
                <label className="mb-3 block text-sm font-medium text-gray-300">
                  Expense Category
                </label>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {categories.map(({ name, icon: Icon }) => {
                    const active = category === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => handleCategoryChange(name)}
                        className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition cursor-pointer ${
                          active
                            ? "border-emerald-400/70 bg-gradient-to-r from-emerald-500/15 to-blue-500/10 text-white shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                            : "border-white/10 bg-white/[0.02] text-gray-400 hover:border-white/25 hover:text-gray-200"
                        }`}
                      >
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                            active
                              ? "bg-emerald-400/20 text-emerald-300"
                              : "bg-white/5 text-gray-400"
                          }`}
                        >
                          <Icon size={18} />
                        </div>
                        <span className="text-sm font-medium">{name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Category-Specific Fields */}
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="mb-8 grid gap-5 rounded-2xl border border-blue-400/20 bg-blue-500/[0.04] p-5 sm:grid-cols-2"
              >
                {currentCategoryObj.extraFields.map((field, idx) => (
                  <div key={field.key}>
                    <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-300">
                      {idx === 0 ? (
                        <MapPin size={13} className="text-blue-400" />
                      ) : (
                        <SlidersHorizontal size={13} className="text-purple-400" />
                      )}
                      {field.label}
                    </label>

                    <input
                      type="text"
                      value={extraDetails[field.key]}
                      onChange={(e) =>
                        setExtraDetails({
                          ...extraDetails,
                          [field.key]: e.target.value
                        })
                      }
                      placeholder={field.placeholder}
                      className="w-full rounded-xl border border-white/15 bg-[#080c1a]/90 px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-blue-400"
                    />

                    {/* Quick Suggestion Chips */}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {field.suggestions.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() =>
                            setExtraDetails({
                              ...extraDetails,
                              [field.key]: item
                            })
                          }
                          className={`rounded-md border px-2 py-0.5 text-[11px] transition cursor-pointer ${
                            extraDetails[field.key] === item
                              ? "border-blue-400 bg-blue-500/20 text-blue-200"
                              : "border-white/10 bg-white/[0.03] text-gray-400 hover:text-white"
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </motion.div>

              {/* Merchant Input + Category Suggestions */}
              <div className="mb-8">
                <label className="mb-3 block text-sm font-medium text-gray-300">
                  Merchant / Platform
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-[#080c1a]/90 px-4 py-3.5 transition focus-within:border-purple-500">
                  <Search className="text-gray-500" size={18} />
                  <input
                    value={merchant}
                    onChange={(e) => setMerchant(e.target.value)}
                    placeholder={`e.g. ${currentCategoryObj.merchants.join(", ")}`}
                    className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                  />
                </div>

                {/* Suggested Merchants for Active Category */}
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-gray-500">Popular:</span>
                  {currentCategoryObj.merchants.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMerchant(m)}
                      className={`rounded-md border px-2.5 py-0.5 text-xs transition cursor-pointer ${
                        merchant === m
                          ? "border-purple-400 bg-purple-500/20 text-purple-200"
                          : "border-white/10 bg-white/[0.03] text-gray-400 hover:text-white"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Card Scope Toggle */}
              <div className="mb-8">
                <label className="mb-3 block text-sm font-medium text-gray-300">
                  Card Pool
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setOwnership("all")}
                    className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition cursor-pointer ${
                      ownership === "all"
                        ? "border-blue-400/70 bg-blue-500/10"
                        : "border-white/10 bg-white/[0.02] hover:border-white/25"
                    }`}
                  >
                    <CreditCard className="mt-0.5 shrink-0 text-blue-400" size={20} />
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Catalog Cards
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">
                        Compare every credit &amp; debit card in FinVerse
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOwnership("owned")}
                    className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition cursor-pointer ${
                      ownership === "owned"
                        ? "border-emerald-400/70 bg-emerald-500/10"
                        : "border-white/10 bg-white/[0.02] hover:border-white/25"
                    }`}
                  >
                    <Wallet className="mt-0.5 shrink-0 text-emerald-400" size={20} />
                    <div>
                      <p className="text-sm font-semibold text-white">
                        My Wallet Cards ({myWalletCards.length})
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">
                        Optimize using your 4 saved wallet cards
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {error && (
                <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="button"
                onClick={calculateSavings}
                className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-500 py-4 text-base font-semibold text-white shadow-lg shadow-blue-500/25 transition duration-300 hover:scale-[1.01] hover:shadow-blue-500/40 cursor-pointer"
              >
                <Sparkles size={19} />
                Find Best Card &amp; Savings
                <ArrowRight size={19} />
              </button>
            </motion.section>
          ) : (
            /* ================= RESULTS DASHBOARD ================= */
            <motion.section
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Summary Bar */}
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0d1226]/90 p-5 backdrop-blur-xl">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    Optimization Complete
                  </span>
                  <h2 className="mt-1 text-2xl font-bold md:text-3xl">
                    Top Card Matches for{" "}
                    <span className="text-blue-400">{merchant}</span>
                  </h2>
                  <p className="mt-1 text-sm text-gray-400">{summarySubtitle}</p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={reset}
                    className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-200 transition hover:border-white/30 hover:bg-white/10 cursor-pointer"
                  >
                    <ArrowLeft size={16} />
                    Modify Purchase
                  </button>
                </div>
              </div>

              {/* Ranked Cards List */}
              <div className="space-y-5">
                {results.map((card, index) => {
                  const isTopPick = index === 0;
                  return (
                    <motion.div
                      key={`${card.id}-${index}`}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.08 }}
                      className={`relative overflow-hidden rounded-2xl border p-6 backdrop-blur-xl transition md:p-7 ${
                        isTopPick
                          ? "border-emerald-400/50 bg-gradient-to-br from-[#0f1c2e]/95 via-[#0d1226]/90 to-[#111836]/95 shadow-[0_0_35px_rgba(16,185,129,0.15)]"
                          : "border-white/10 bg-[#0d1226]/80 hover:border-white/25"
                      }`}
                    >
                      {/* Top Row: Real Card Image + Details + Total Savings */}
                      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                        <div className="flex items-center gap-5">
                          {/* Actual Card Artwork from CardInfo */}
                          <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black/40 shadow-xl sm:h-24 sm:w-36">
                            <img
                              src={card.image}
                              alt={card.name}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div>
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              {isTopPick ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-3 py-0.5 text-xs font-semibold text-emerald-300 border border-emerald-400/30">
                                  <Award size={13} />
                                  #1 Best Value ({card.effectiveRate}% back)
                                </span>
                              ) : (
                                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-gray-300">
                                  #{index + 1} • {card.effectiveRate}% back
                                </span>
                              )}

                              <span className="rounded-full border border-blue-400/25 bg-blue-500/10 px-2.5 py-0.5 text-[11px] uppercase text-blue-300">
                                {card.category}
                              </span>
                            </div>

                            <h3 className="text-lg font-bold text-white md:text-xl">
                              {card.name}
                            </h3>
                            <p className="mt-0.5 text-sm uppercase tracking-wide text-gray-400">
                              {card.company}
                            </p>
                          </div>
                        </div>

                        {/* Right Savings Callout */}
                        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-5 py-3 text-left md:text-right">
                          <p className="text-xs uppercase tracking-wider text-gray-400">
                            Total Net Savings
                          </p>
                          <p className="mt-0.5 text-3xl font-extrabold text-emerald-400">
                            ₹{card.savings.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>

                      {/* Middle Metrics Grid */}
                      <div className="my-5 grid grid-cols-2 gap-4 border-y border-white/10 py-4 sm:grid-cols-4">
                        <div>
                          <p className="text-xs text-gray-500">Instant Discount</p>
                          <p className="mt-1 text-base font-semibold text-white">
                            ₹{card.discount.toLocaleString("en-IN")}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Reward Value</p>
                          <p className="mt-1 text-base font-semibold text-purple-300">
                            ₹{card.rewards.toLocaleString("en-IN")}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Checkout Payable</p>
                          <p className="mt-1 text-base font-semibold text-gray-200">
                            ₹{card.payable.toLocaleString("en-IN")}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Effective Net Cost</p>
                          <p className="mt-1 text-base font-bold text-emerald-400">
                            ₹{card.effectiveCost.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>

                      {/* Footer Row */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs text-gray-300">
                          <Tag size={14} className="shrink-0 text-blue-400" />
                          <span>{card.offerLabel}</span>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <button
                            onClick={() =>
                              navigate(`/card/${encodeURIComponent(card.name)}`)
                            }
                            className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-gray-200 transition hover:border-white/35 hover:text-white cursor-pointer"
                          >
                            Card Specs
                          </button>

                          <button
                            onClick={() => setSelectedBreakdown(card)}
                            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:scale-105 cursor-pointer"
                          >
                            View Breakdown
                            <ArrowRight size={14} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Bottom Recalculate */}
              <div className="mt-10 text-center">
                <button
                  onClick={reset}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm text-gray-300 transition hover:border-white/30 hover:text-white cursor-pointer"
                >
                  <RotateCcw size={15} />
                  Calculate Another Purchase
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      {/* ================= BREAKDOWN MODAL ================= */}
      <AnimatePresence>
        {selectedBreakdown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedBreakdown(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-3xl border border-white/15 bg-[#0d1226] p-6 shadow-2xl md:p-8"
            >
              <button
                onClick={() => setSelectedBreakdown(null)}
                className="absolute top-5 right-5 rounded-full border border-white/10 p-1.5 text-gray-400 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-4">
                <img
                  src={selectedBreakdown.image}
                  alt={selectedBreakdown.name}
                  className="h-16 w-24 rounded-xl border border-white/15 object-cover"
                />
                <div>
                  <span className="text-xs uppercase text-blue-400">
                    {selectedBreakdown.company}
                  </span>
                  <h3 className="text-xl font-bold text-white">
                    {selectedBreakdown.name}
                  </h3>
                </div>
              </div>

              <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-black/30 p-4 text-sm">
                <div className="flex justify-between text-gray-300">
                  <span>Base Purchase ({merchant})</span>
                  <span>₹{Number(amount).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span>Instant Bank Discount</span>
                  <span>- ₹{selectedBreakdown.discount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2 font-semibold text-white">
                  <span>Amount Charged at Checkout</span>
                  <span>₹{selectedBreakdown.payable.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-purple-300">
                  <span>Post-Statement Reward Points Value</span>
                  <span>- ₹{selectedBreakdown.rewards.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-emerald-400">
                  <span>Effective Net Cost</span>
                  <span>₹{selectedBreakdown.effectiveCost.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-blue-500/20 bg-blue-500/10 p-3.5 text-xs text-blue-200">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-blue-400" />
                <p>{selectedBreakdown.offerLabel}</p>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() =>
                    navigate(`/card/${encodeURIComponent(selectedBreakdown.name)}`)
                  }
                  className="flex-1 rounded-xl border border-white/15 py-3 text-sm font-medium text-white transition hover:bg-white/5 cursor-pointer"
                >
                  Open Full Card Page
                </button>
                <button
                  onClick={() => setSelectedBreakdown(null)}
                  className="flex-1 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 py-3 text-sm font-semibold text-white cursor-pointer"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}