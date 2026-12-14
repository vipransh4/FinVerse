import React, { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wallet,
  CreditCard,
  Plus,
  Trash2,
  Sparkles,
  Search,
  Check,
  TrendingUp,
  Gift,
  ArrowUpRight,
  ShieldCheck,
  X
} from "lucide-react";
import CardInfo from "./CardInfo";

// Fixed 4 default wallet cards (matched case-insensitively against CardInfo)
const DEFAULT_WALLET_TARGETS = [
  "cashback sbi card",
  "hdfc diners bizblack",
  "amazon pay icici",
  "axis burgundy debit card"
];

const getDefaultWalletCards = () => {
  const matched = DEFAULT_WALLET_TARGETS.map((target) =>
    CardInfo.find(
      (c) =>
        c.name.toLowerCase() === target ||
        c.name.toLowerCase().includes(target)
    )
  )
    .filter(Boolean)
    .map((c) => c.name);

  return matched.length > 0 ? matched : DEFAULT_WALLET_TARGETS;
};

// Generate deterministic wallet telemetry per card
const buildCardWalletStats = (card) => {
  const isCredit = card.category?.toLowerCase().includes("credit");
  const seed = `${card.id}-${card.name}`
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const rewardPoints = isCredit
    ? 1800 + ((seed * 37) % 14500)
    : 250 + ((seed * 19) % 2400);

  const pointValueInr = Math.round(rewardPoints * (isCredit ? 0.35 : 0.2));
  const monthlySaved = 240 + ((seed * 13) % 450); // Under ₹700 per cycle
  const monthlyCap = isCredit ? 25000 : 10000;
  const spentThisMonth = Math.round(monthlyCap * (0.25 + ((seed % 55) / 100)));

  const perksPool = [
    "5% Cashback on Online Spends",
    "2 Complimentary Airport Lounge Visits",
    "Buy 1 Get 1 Movie Tickets",
    "10% Instant Off on Dining & Swiggy",
    "1% Fuel Surcharge Waiver",
    "2X Reward Points on Travel"
  ];
  const activePerk = perksPool[seed % perksPool.length];

  return {
    rewardPoints,
    pointValueInr,
    monthlySaved,
    monthlyCap,
    spentThisMonth,
    activePerk
  };
};

export default function MyWallet() {
  const navigate = useNavigate();

  // Always show these 4 cards by default unless modified by user
  const [ownedCardNames, setOwnedCardNames] = useState(() => {
    const fixedCards = getDefaultWalletCards();
    localStorage.setItem("ownedCards", JSON.stringify(fixedCards));
    return fixedCards;
  });

  const [filterType, setFilterType] = useState("all");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const modalRef = useRef(null);

  // Sync changes back to localStorage so SmartSpend & Login stay updated
  useEffect(() => {
    localStorage.setItem("ownedCards", JSON.stringify(ownedCardNames));
  }, [ownedCardNames]);

  // Enrich owned card names with full CardInfo objects + stats
  const walletCards = useMemo(() => {
    return ownedCardNames
      .map((name) =>
        CardInfo.find(
          (c) =>
            c.name.toLowerCase() === name.toLowerCase() ||
            c.name.toLowerCase().includes(name.toLowerCase())
        )
      )
      .filter(Boolean)
      .map((card) => ({
        ...card,
        stats: buildCardWalletStats(card)
      }));
  }, [ownedCardNames]);

  const filteredWalletCards = useMemo(() => {
    if (filterType === "all") return walletCards;
    return walletCards.filter((c) =>
      c.category?.toLowerCase().includes(filterType)
    );
  }, [walletCards, filterType]);

  // Aggregate KPI metrics
  const summaryStats = useMemo(() => {
    return walletCards.reduce(
      (acc, card) => {
        acc.totalPoints += card.stats.rewardPoints;
        acc.totalPointsValue += card.stats.pointValueInr;
        acc.totalSaved += card.stats.monthlySaved;
        return acc;
      },
      { totalPoints: 0, totalPointsValue: 0, totalSaved: 0 }
    );
  }, [walletCards]);

  // Available cards from CardInfo not yet in wallet
  const availableToAdd = useMemo(() => {
    return CardInfo.filter((card) => {
      const notOwned = !ownedCardNames.some(
        (owned) => owned.toLowerCase() === card.name.toLowerCase()
      );
      const matchesQuery =
        card.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.category.toLowerCase().includes(searchQuery.toLowerCase());
      return notOwned && matchesQuery;
    });
  }, [ownedCardNames, searchQuery]);

  const handleAddCard = (cardName) => {
    if (
      !ownedCardNames.some(
        (owned) => owned.toLowerCase() === cardName.toLowerCase()
      )
    ) {
      setOwnedCardNames([cardName, ...ownedCardNames]);
    }
  };

  const handleRemoveCard = (cardName) => {
    setOwnedCardNames(
      ownedCardNames.filter(
        (name) => name.toLowerCase() !== cardName.toLowerCase()
      )
    );
  };

  const handleRestoreDefaultWallet = () => {
    setOwnedCardNames(getDefaultWalletCards());
  };

  return (
    <div className="relative min-h-screen bg-[#070B16] text-white selection:bg-purple-500/40">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-purple-700/15 blur-[130px]" />
        <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-blue-600/15 blur-[140px]" />
        <div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-emerald-500/10 blur-[120px]" />
      </div>

      {/* Top Navigation Buttons */}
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

      <button
        onClick={() => navigate("/smart-spend")}
        className="
          fixed top-6 right-6 z-50
          flex items-center gap-2
          rounded-full border border-emerald-400/50
          bg-emerald-400/10 px-5 py-2.5
          text-sm font-semibold text-emerald-300
          shadow-[0_0_15px_rgba(16,185,129,0.2)]
          backdrop-blur-md transition-all duration-300
          hover:bg-emerald-400 hover:text-black
          cursor-pointer
        "
      >
        <Sparkles size={17} />
        Smart Spend
      </button>

      <main className="relative mx-auto max-w-6xl px-5 pb-24 pt-28 md:px-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
              My{" "}
              <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
                Wallet
              </span>
            </h1>
            <p className="mt-2 text-sm text-gray-400 md:text-base">
              Manage your active cards, track reward balances, and optimize
              every checkout in Smart Spend.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setAddModalOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:scale-[1.02] hover:shadow-blue-500/40 cursor-pointer"
            >
              <Plus size={18} />
              Add Card from Catalog
            </button>
          </div>
        </motion.div>

        {/* KPI Overview Strip */}
        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#0d1226]/85 p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-xs font-medium uppercase tracking-wider">
                Active Cards
              </span>
              <CreditCard size={18} className="text-blue-400" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-white">
              {walletCards.length}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Synced with Smart Spend optimizer
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0d1226]/85 p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-xs font-medium uppercase tracking-wider">
                Reward Balance Value
              </span>
              <Gift size={18} className="text-purple-400" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-purple-300">
              ₹{summaryStats.totalPointsValue.toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {summaryStats.totalPoints.toLocaleString("en-IN")} pts across cards
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-[#0f1c2e] to-[#0d1226] p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-xs font-medium uppercase tracking-wider">
                Est. Monthly Savings
              </span>
              <TrendingUp size={18} className="text-emerald-400" />
            </div>
            <p className="mt-2 text-3xl font-extrabold text-emerald-400">
              ₹{summaryStats.totalSaved.toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Cashback + instant partner discounts
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0d1226]/80 p-1">
            {[
              { id: "all", label: `All (${walletCards.length})` },
              {
                id: "credit",
                label: `Credit (${
                  walletCards.filter((c) =>
                    c.category?.toLowerCase().includes("credit")
                  ).length
                })`
              },
              {
                id: "debit",
                label: `Debit (${
                  walletCards.filter((c) =>
                    c.category?.toLowerCase().includes("debit")
                  ).length
                })`
              }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterType(tab.id)}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  filterType === tab.id
                    ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="flex items-center gap-1.5 text-xs text-gray-400">
            <ShieldCheck size={15} className="text-emerald-400" />
            Catalog sourced from {CardInfo.length} verified cards
          </span>
        </div>

        {/* Cards Grid */}
        {filteredWalletCards.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#0d1226]/70 p-12 text-center backdrop-blur-xl">
            <Wallet size={40} className="mx-auto mb-3 text-gray-500" />
            <h3 className="text-lg font-semibold text-white">
              No cards in this view
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-gray-400">
              Add cards from the FinVerse catalog or restore your default wallet
              cards.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                onClick={() => setAddModalOpen(true)}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 cursor-pointer"
              >
                + Add Cards
              </button>
              <button
                onClick={handleRestoreDefaultWallet}
                className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-gray-200 hover:bg-white/10 cursor-pointer"
              >
                Restore Default Cards
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <AnimatePresence>
              {filteredWalletCards.map((card, index) => {
                const utilizationPct = Math.min(
                  100,
                  Math.round(
                    (card.stats.spentThisMonth / card.stats.monthlyCap) * 100
                  )
                );

                return (
                  <motion.div
                    key={card.name}
                    layout
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: index * 0.05 }}
                    className="group relative overflow-hidden rounded-3xl border border-white/15 bg-[#0d1226]/85 p-6 shadow-2xl backdrop-blur-xl transition hover:border-blue-400/40"
                  >
                    {/* Top Row: Real Card Image + Title + Remove */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="h-20 w-32 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black/40 shadow-lg">
                          <img
                            src={card.image}
                            alt={card.name}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                              {card.company}
                            </span>
                            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] uppercase text-gray-300">
                              {card.category}
                            </span>
                          </div>

                          <h3 className="mt-1 text-lg font-bold text-white leading-snug">
                            {card.name}
                          </h3>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveCard(card.name)}
                        title="Remove from wallet"
                        className="rounded-lg border border-white/10 bg-white/5 p-2 text-gray-400 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    {/* Active Highlight Perk Pill */}
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-3.5 py-2 text-xs text-emerald-300">
                      <Sparkles size={14} className="shrink-0" />
                      <span className="truncate">{card.stats.activePerk}</span>
                    </div>

                    {/* Metrics Row */}
                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-black/25 p-3.5">
                      <div>
                        <p className="text-[11px] text-gray-500">
                          Reward Points
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-purple-300">
                          {card.stats.rewardPoints.toLocaleString("en-IN")} pts{" "}
                          <span className="text-xs font-normal text-gray-400">
                            (≈₹{card.stats.pointValueInr})
                          </span>
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-gray-500">
                          Saved This Month
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-emerald-400">
                          ₹{card.stats.monthlySaved.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    {/* Monthly Milestone Progress Bar */}
                    <div className="mt-4">
                      <div className="mb-1.5 flex justify-between text-[11px] text-gray-400">
                        <span>Monthly Bonus Milestone</span>
                        <span>
                          ₹{card.stats.spentThisMonth.toLocaleString("en-IN")} /
                          ₹{card.stats.monthlyCap.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          style={{ width: `${utilizationPct}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400"
                        />
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <button
                        onClick={() =>
                          navigate(`/card/${encodeURIComponent(card.name)}`)
                        }
                        className="flex items-center gap-1 text-xs font-medium text-gray-300 transition hover:text-white cursor-pointer"
                      >
                        View Card Details
                        <ArrowUpRight size={14} />
                      </button>

                      <button
                        onClick={() => navigate("/smart-spend")}
                        className="rounded-lg bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-blue-300 transition hover:bg-blue-600 hover:text-white cursor-pointer"
                      >
                        Use in Smart Spend
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* ================= ADD CARD MODAL (FROM CARDINFO) ================= */}
      <AnimatePresence>
        {addModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAddModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              ref={modalRef}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[82vh] w-full max-w-lg flex-col rounded-3xl border border-white/15 bg-[#0d1226] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white">
                    Add Card to Wallet
                  </h3>
                  <p className="text-xs text-gray-400">
                    Select from {CardInfo.length} cards in FinVerse catalog
                  </p>
                </div>

                <button
                  onClick={() => setAddModalOpen(false)}
                  className="rounded-full border border-white/10 p-1.5 text-gray-400 hover:text-white cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Search Input */}
              <div className="relative mt-4">
                <Search
                  size={17}
                  className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by card name, bank, or credit/debit..."
                  className="w-full rounded-xl border border-white/15 bg-[#080c1a] py-2.5 pr-4 pl-10 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500"
                />
              </div>

              {/* Scrollable Catalog List */}
              <div className="mt-4 flex-1 space-y-2 overflow-y-auto pr-1">
                {availableToAdd.length > 0 ? (
                  availableToAdd.map((card) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => handleAddCard(card.name)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left transition hover:border-blue-400/50 hover:bg-blue-600/15 cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={card.image}
                          alt={card.name}
                          className="h-9 w-14 shrink-0 rounded-md object-cover"
                        />
                        <div className="truncate">
                          <p className="truncate text-sm font-semibold text-white">
                            {card.name}
                          </p>
                          <p className="text-[11px] uppercase text-gray-400">
                            {card.company} • {card.category}
                          </p>
                        </div>
                      </div>

                      <span className="flex shrink-0 items-center gap-1 rounded-lg bg-blue-600/20 px-2.5 py-1 text-xs font-semibold text-blue-300">
                        <Plus size={13} />
                        Add
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="py-8 text-center text-sm text-gray-400">
                    No matching unadded cards found.
                  </p>
                )}
              </div>

              <button
                onClick={() => setAddModalOpen(false)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 py-3 text-sm font-semibold text-white cursor-pointer"
              >
                <Check size={16} />
                Done ({ownedCardNames.length} Cards in Wallet)
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}