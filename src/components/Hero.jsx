import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sparkles,
  Wallet,
  LogIn,
  ChevronDown,
  CreditCard
} from "lucide-react";
import image from "../assets/Hero.webp";

const Hero = ({ setRoute, setCategory, isLoggedIn }) => 
 {  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <div className="relative h-screen w-full overflow-hidden">
      
      {/* ================= NAVBAR (Narrower & Centered) ================= */}
      <nav className="fixed top-4 left-1/2 z-50 w-[92%] max-w-6xl -translate-x-1/2 rounded-2xl border border-white/15 bg-[#080b18]/90 backdrop-blur-xl shadow-2xl">
        <div className="flex h-[70px] items-center justify-between px-6 py-6">
          
          {/* Logo */}
          <Link to="/" className="text-2xl font-bold tracking-tight text-white">
            Fin<span className="text-blue-500">Verse</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden items-center gap-8 lg:flex">
            
            {/* Explore Cards with Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setDropdownOpen(true)}
              onMouseLeave={() => setDropdownOpen(false)}
            >
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-1 py-2 text-gray-300 transition hover:text-white cursor-pointer"
              >
                Explore Cards
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute left-0 top-full w-48 rounded-xl border border-white/15 bg-[#0d1226] p-2 shadow-xl backdrop-blur-xl">
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      setCategory("credit");
                      setRoute("company");
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-sm text-gray-200 transition hover:bg-blue-600/20 hover:text-white cursor-pointer"
                  >
                    <CreditCard size={16} className="text-blue-400" />
                    Credit Card
                  </button>

                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      setCategory("debit");
                      setRoute("company");
                    }}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-sm text-gray-200 transition hover:bg-purple-600/20 hover:text-white cursor-pointer"
                  >
                    <CreditCard size={16} className="text-purple-400" />
                    Debit Card
                  </button>
                </div>
              )}
            </div>

            <Link
              to="/compare"
              className="text-gray-300 transition hover:text-white"
            >
              Compare
            </Link>

            <Link
              to="/search"
              className="text-gray-300 transition hover:text-white"
            >
              Search
            </Link>

            <div className="h-6 w-px bg-white/20" />

            <Link
              to="/smart-spend"
              className="flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-400/10 px-4 py-2 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.2)] transition-all duration-300 hover:bg-emerald-400/20 hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]"
            >
              <Sparkles size={17} />
              <span className="font-semibold text-sm">Smart Spend</span>
            </Link>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <Link
              to="/wallet"
              className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-gray-200 transition hover:border-purple-400 hover:bg-white/5"
            >
              <Wallet size={17} />
              <span>My Wallet</span>
            </Link>

            {isLoggedIn ? (
              <Link
                to="/profile"
                className="flex items-center gap-2.5 rounded-full border border-blue-400/40 bg-gradient-to-r from-purple-600/20 to-blue-600/20 px-4 py-1.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition duration-300 hover:border-blue-400 hover:scale-105"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-xs font-bold text-white">
                  V
                </span>
                <span>Profile</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 transition duration-300 hover:scale-105 hover:shadow-purple-500/40"
              >
                <LogIn size={17} />
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>

      <img
        src={image}
        alt="FinVerse financial cards"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>

      <div className="absolute left-10 md:left-16 lg:left-24 top-1/2 -translate-y-1/2 text-white max-w-2xl">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
          Fin<span className="text-blue-400">Verse</span>
        </h1>

        <h2 className="mt-3 text-2xl md:text-3xl lg:text-4xl font-semibold leading-tight">
          A Smart Financial
          <br />
          Product Discovery Platform
        </h2>

        <div className="mt-8 flex gap-4">
          <button
            className="
              px-8 py-3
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
            onClick={() => navigate("/search")}
          >
            Find your card →
          </button>
        </div>
      </div>
    </div>
  );
};

export default Hero;