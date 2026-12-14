import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  CreditCard,
  X,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  Search,
  Check
} from "lucide-react";
import CardInfo from "./CardInfo";
import loginBgVideo from "../assets/login_bg.mp4"; 

const Login = ({ setIsLoggedIn }) => {
  const navigate = useNavigate();
  const [isRegistered, setIsRegistered] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [ownedCards, setOwnedCards] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectCard = (cardName) => {
    if (!ownedCards.includes(cardName)) {
      setOwnedCards([...ownedCards, cardName]);
    }
    setSearchQuery("");
  };

  const handleRemoveCard = (cardToRemove) => {
    setOwnedCards(ownedCards.filter((card) => card !== cardToRemove));
  };

  // Filter strictly from CardInfo
  const filteredCards = CardInfo.filter((card) => {
    const matchesSearch =
      card.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch && !ownedCards.includes(card.name);
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem("isLoggedIn", "true");
    if (setIsLoggedIn) setIsLoggedIn(true);
    navigate("/");
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#080b18] px-4 py-12 text-white">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="pointer-events-none fixed inset-0 h-full w-full object-cover"
      >
        <source src={loginBgVideo} type="video/mp4" />
      </video>

      {/* Dark Overlay for Contrast */}
      <div className="pointer-events-none fixed inset-0 bg-[#080b18]/65 backdrop-blur-[2px]" />

      {/* Back to Home Button */}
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

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/15 bg-[#0d1226]/80 p-8 shadow-2xl backdrop-blur-xl">
        {/* Header */}
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            Fin<span className="text-blue-500">Verse</span>
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            {isRegistered
              ? "Welcome back! Sign in to access your wallet."
              : "Create your account and select the cards you own."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name (Registration only) */}
          {!isRegistered && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-300">
                Full Name
              </label>
              <div className="relative">
                <User
                  size={18}
                  className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 pr-4 pl-10 text-sm text-white placeholder-gray-500 outline-none transition focus:border-blue-500 focus:bg-white/10"
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">
              Email Address
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400"
              />
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 pr-4 pl-10 text-sm text-white placeholder-gray-500 outline-none transition focus:border-blue-500 focus:bg-white/10"
              />
            </div>
          </div>

          {/* Password / Set Password */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">
              {isRegistered ? "Password" : "Set Password"}
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400"
              />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 pr-10 pl-10 text-sm text-white placeholder-gray-500 outline-none transition focus:border-blue-500 focus:bg-white/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {/* Cards Owned Selector (Strictly from CardInfo) */}
          {!isRegistered && (
            <div ref={dropdownRef} className="relative">
              <label className="mb-1.5 block text-sm font-medium text-gray-300">
                Cards Owned by You
              </label>

              {/* Searchable Dropdown Trigger */}
              <div className="relative">
                <Search
                  size={17}
                  className="absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  placeholder="Search & select from available cards..."
                  className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 pr-4 pl-10 text-sm text-white placeholder-gray-500 outline-none transition focus:border-purple-500 focus:bg-white/10"
                />
              </div>

              {/* Dropdown Options List */}
              {dropdownOpen && (
                <div className="mt-1.5 max-h-52 w-full overflow-y-auto rounded-xl border border-white/15 bg-[#111730] p-1.5 shadow-2xl">
                  {filteredCards.length > 0 ? (
                    filteredCards.map((card) => (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleSelectCard(card.name)}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-200 transition hover:bg-blue-600/20 hover:text-white cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={card.image}
                            alt={card.name}
                            className="h-6 w-9 shrink-0 rounded object-cover"
                          />
                          <div className="truncate">
                            <p className="truncate font-medium text-white">
                              {card.name}
                            </p>
                            <p className="text-[11px] uppercase text-gray-400">
                              {card.company} • {card.category}
                            </p>
                          </div>
                        </div>
                        <Check size={15} className="shrink-0 text-blue-400 opacity-70" />
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-2.5 text-center text-xs text-gray-400">
                      No matching card found in catalog.
                    </p>
                  )}
                </div>
              )}

              {/* Selected Cards Chips */}
              {ownedCards.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2 rounded-xl border border-white/10 bg-black/30 p-2.5">
                  {ownedCards.map((cardName) => (
                    <span
                      key={cardName}
                      className="flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-gradient-to-r from-blue-600/30 to-purple-600/30 px-3 py-1 text-xs font-medium text-blue-200"
                    >
                      <CreditCard size={12} />
                      {cardName}
                      <button
                        type="button"
                        onClick={() => handleRemoveCard(cardName)}
                        className="text-gray-300 hover:text-red-400 cursor-pointer"
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 py-3 font-semibold text-white shadow-lg shadow-purple-500/25 transition duration-300 hover:scale-[1.02] hover:shadow-purple-500/40 cursor-pointer"
          >
            {isRegistered ? (
              <>
                <LogIn size={18} />
                Login
              </>
            ) : (
              <>
                <UserPlus size={18} />
                Create Account
              </>
            )}
          </button>
        </form>

        {/* Toggle Between Register & Login */}
        <div className="mt-6 border-t border-white/10 pt-4 text-center text-sm text-gray-400">
          {isRegistered ? (
            <p>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => setIsRegistered(false)}
                className="font-semibold text-blue-400 transition hover:text-blue-300 hover:underline cursor-pointer"
              >
                Register now
              </button>
            </p>
          ) : (
            <p>
              Already registered?{" "}
              <button
                type="button"
                onClick={() => setIsRegistered(true)}
                className="font-semibold text-blue-400 transition hover:text-blue-300 hover:underline cursor-pointer"
              >
                Login here
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;