import { motion } from "motion/react";
import { Zap, Globe, Lock, ShieldCheck, Menu, X, PhoneCall } from "lucide-react";
import { useState } from "react";
import { translations } from "../translations";
import { Language } from "../types";

interface NavbarProps {
  currentLang: Language;
  setLang: (lang: Language) => void;
  showAdmin: boolean;
  setShowAdmin: (show: boolean) => void;
  onBookClick: () => void;
}

export default function Navbar({
  currentLang,
  setLang,
  showAdmin,
  setShowAdmin,
  onBookClick,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = translations[currentLang];

  const menuItems = [
    { label: t.navHome, id: "home" },
    { label: t.navServices, id: "services" },
    { label: t.navAbout, id: "about" },
    { label: t.navDiagnostics, id: "diagnostics" },
    { label: t.navReviews, id: "reviews" },
  ];

  const handleScroll = (id: string) => {
    setMobileMenuOpen(false);
    if (showAdmin) {
      setShowAdmin(false);
    }
    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 150);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#222222] text-white border-b-4 border-[#FFD400] shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo Brand Section */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => handleScroll("home")}>
            <div className="bg-[#FFD400] text-[#D62828] p-2.5 rounded-full shadow-inner animate-pulse">
              <Zap className="h-6 sm:h-7 w-6 sm:w-7 fill-[#D62828]" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#FFD400] flex items-center gap-1.5 font-sans">
                {t.brandName}
              </h1>
              <p className="text-[10px] sm:text-[11px] uppercase tracking-widest text-slate-300 font-medium">
                {t.brandSubtitle} • {t.ownerLabel}
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-3 text-sm font-medium">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleScroll(item.id)}
                className="px-3 py-2 text-slate-100 hover:text-[#FFD400] transition-colors rounded-lg hover:bg-slate-800"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Controls Bar (Language, Admin, Quick CTA) */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Language Selector */}
            <button
              onClick={() => setLang(currentLang === "en" ? "hi" : "en")}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border-2 border-slate-500 rounded-full hover:border-[#FFD400] hover:bg-slate-800 transition-all text-[#FFD400]"
              title="Switch Language / भाषा बदलें"
            >
              <Globe className="h-4 w-4 text-white" />
              <span>{currentLang === "en" ? "हिंदी (Hindi)" : "English"}</span>
            </button>

            {/* Admin Back-office Button */}
            <button
              onClick={() => {
                setShowAdmin(!showAdmin);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full border transition-all ${
                showAdmin
                  ? "bg-[#D62828] text-white border-[#D62828] hover:bg-red-700"
                  : "bg-slate-800 text-slate-300 border-slate-600 hover:border-[#FFD400] hover:text-[#FFD400]"
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{showAdmin ? t.navHome : t.navAdmin}</span>
            </button>

            {/* Fast Service Call */}
            <a
              href="mailto:contact@ramaelectric.com"
              onClick={(e) => {
                e.preventDefault();
                onBookClick();
              }}
              className="bg-[#1D4ED8] hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold px-4 py-2 rounded-lg shadow-md hover:shadow-lg transition-all animate-bounce"
            >
              {currentLang === "en" ? "Book Now" : "बुक करें"}
            </a>
          </div>

          {/* Mobile Right Controllers (Lang & Menu icon) */}
          <div className="flex items-center gap-2.5 md:hidden">
            {/* Language Selection Quick */}
            <button
              onClick={() => setLang(currentLang === "en" ? "hi" : "en")}
              className="p-2 text-[#FFD400] font-bold text-xs bg-slate-800 rounded-lg flex items-center justify-center gap-1 border border-slate-700"
            >
              <Globe className="h-4 w-4" />
              <span>{currentLang === "en" ? "हिंदी" : "EN"}</span>
            </button>

            {/* Mobile Admin Icon Button */}
            <button
              onClick={() => {
                setShowAdmin(!showAdmin);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`p-2 rounded-lg border flex items-center justify-center ${
                showAdmin
                  ? "bg-[#D62828] text-white border-[#D62828]"
                  : "bg-slate-800 text-slate-300 border-slate-700"
              }`}
              title="Admin Mode"
            >
              <Lock className="h-4 w-4" />
            </button>

            {/* Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 border border-slate-700"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-[#222222] border-t-2 border-slate-700 px-4 pt-3 pb-6 space-y-3 shadow-inner"
        >
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleScroll(item.id)}
              className="block w-full text-left px-4 py-3 text-base font-semibold text-slate-100 hover:text-[#FFD400] hover:bg-slate-800 rounded-lg transition-all"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-4 border-t border-slate-700 flex flex-col gap-3">
            <button
              onClick={() => {
                onBookClick();
                setMobileMenuOpen(false);
              }}
              className="w-full text-center bg-[#1D4ED8] text-white font-extrabold py-3 rounded-lg flex items-center justify-center gap-2 shadow-md"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{t.callToActionBook}</span>
            </button>
            <a
              href="tel:+919919838625"
              className="w-full text-center bg-[#D62828] text-white font-extrabold py-3 rounded-lg flex items-center justify-center gap-2 shadow-md"
            >
              <PhoneCall className="h-4 w-4" />
              <span>+91 9919838625</span>
            </a>
          </div>
        </motion.div>
      )}
    </header>
  );
}
