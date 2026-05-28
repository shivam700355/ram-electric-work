import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Zap,
  Globe,
  Lock,
  ShieldCheck,
  Phone,
  MapPin,
  Clock,
  Wrench,
  Star,
  CheckCircle,
  AlertTriangle,
  Calendar,
  Plus,
  Trash2,
  User,
  Cpu,
  Coins,
  ArrowRight,
  MessageSquare,
  Sparkles,
  PhoneCall,
  ChevronRight,
  UserCheck,
  Building,
  Check,
  FileText
} from "lucide-react";
import Navbar from "./components/Navbar";
import { translations } from "./translations";
import { Service, Booking, Review, Language, DiagnosticResult } from "./types";

export default function App() {
  const [lang, setLang] = useState<Language>("hi"); // Default to Hindi to capture local charm first!
  const [showAdmin, setShowAdmin] = useState<boolean>(false);
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // States for diagnostic symptom checker
  const [applianceType, setApplianceType] = useState<string>("");
  const [issueDescription, setIssueDescription] = useState<string>("");
  const [diagLoading, setDiagLoading] = useState<boolean>(false);
  const [diagResult, setDiagResult] = useState<DiagnosticResult | null>(null);

  // States for Booking Modal
  const [bookingModalOpen, setBookingModalOpen] = useState<boolean>(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [bookingName, setBookingName] = useState<string>("");
  const [bookingPhone, setBookingPhone] = useState<string>("");
  const [bookingModel, setBookingModel] = useState<string>("");
  const [bookingDesc, setBookingDesc] = useState<string>("");
  const [bookingDate, setBookingDate] = useState<string>("");
  const [bookingTime, setBookingTime] = useState<string>("10:00 AM - 12:00 PM");
  const [bookingAddress, setBookingAddress] = useState<string>("");
  const [bookingSubmitted, setBookingSubmitted] = useState<boolean>(false);
  const [isBookingSubmitting, setIsBookingSubmitting] = useState<boolean>(false);

  // States for Review Guestbook Form
  const [reviewName, setReviewName] = useState<string>("");
  const [reviewLocation, setReviewLocation] = useState<string>("");
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewCommentEn, setReviewCommentEn] = useState<string>("");
  const [reviewCommentHi, setReviewCommentHi] = useState<string>("");
  const [reviewSubmitting, setReviewSubmitting] = useState<boolean>(false);
  const [reviewSuccessMessage, setReviewSuccessMessage] = useState<string>("");

  // States for Contact Form
  const [contactName, setContactName] = useState<string>("");
  const [contactMsg, setContactMsg] = useState<string>("");
  const [contactSuccess, setContactSuccess] = useState<boolean>(false);

  // Administrative Panel fields & states
  const [adminPassword, setAdminPassword] = useState<string>("");
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminAuthError, setAdminAuthError] = useState<string>("");
  const [adminServices, setAdminServices] = useState<Service[]>([]);
  const [adminSaveMessage, setAdminSaveMessage] = useState<string>("");

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [resServices, resBookings, resReviews] = await Promise.all([
        fetch("/api/services").then((r) => r.json()),
        fetch("/api/bookings").then((r) => r.json()),
        fetch("/api/reviews").then((r) => r.json()),
      ]);
      setServices(resServices);
      setAdminServices(resServices);
      setBookings(resBookings);
      setReviews(resReviews);
    } catch (err) {
      console.error("Failed to fetch shop database properties:", err);
    } finally {
      setLoading(false);
    }
  };

  const t = translations[lang];

  // Quick Open Status calculation for local shop check
  const isShopOpenNow = () => {
    const today = new Date();
    const curHour = today.getHours() + today.getMinutes() / 60;
    // Monday (1) to Saturday (6). 0 is Sunday.
    const isWeekday = today.getDay() !== 0;
    // 08:30 AM is 8.5, 08:30 PM is 20.5
    return isWeekday && curHour >= 8.5 && curHour <= 20.5;
  };

  // Submit dynamic diagnostic query
  const handleDiagnosticsRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applianceType || !issueDescription) return;

    try {
      setDiagLoading(true);
      setDiagResult(null);
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applianceType,
          issueDescription,
          lang,
        }),
      });
      const data = await response.json();
      if (data.success && data.diagnostics) {
        setDiagResult(data.diagnostics);
      }
    } catch (err) {
      console.error("Error communicating with Lala Ji's helper AI:", err);
    } finally {
      setDiagLoading(false);
    }
  };

  // Handle Online Booking Modal open
  const openBookingFor = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    const foundSrv = services.find((s) => s.id === serviceId);
    if (foundSrv) {
      setBookingDesc(lang === "hi" ? foundSrv.titleHi : foundSrv.titleEn);
    }
    setBookingSubmitted(false);
    setBookingModalOpen(true);
  };

  // Submit Booking Form
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingName || !bookingPhone) return;

    try {
      setIsBookingSubmitting(true);
      const chosenServiceObj = services.find((s) => s.id === selectedServiceId);
      const finalServiceStr = chosenServiceObj 
        ? `${chosenServiceObj.titleEn} | ${chosenServiceObj.titleHi}`
        : "General Repairing Service";

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: bookingName,
          phone: bookingPhone,
          serviceType: finalServiceStr,
          applianceModel: bookingModel,
          issueDescription: bookingDesc,
          preferredDate: bookingDate,
          preferredTime: bookingTime,
          address: bookingAddress,
        }),
      });

      if (res.ok) {
        const payload = await res.json();
        setBookingSubmitted(true);
        // Refresh bookings
        fetch("/api/bookings")
          .then((r) => r.json())
          .then((data) => setBookings(data));
      }
    } catch (err) {
      console.error("Failed to register offline repair request:", err);
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  // Submit Review Guestbook entry
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName || !reviewCommentHi && !reviewCommentEn) return;

    try {
      setReviewSubmitting(true);
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: reviewName,
          location: reviewLocation,
          rating: reviewRating,
          commentEn: reviewCommentEn || reviewCommentHi,
          commentHi: reviewCommentHi || reviewCommentEn,
        }),
      });

      if (res.ok) {
        setReviewSuccessMessage(t.reviewsFormSuccess);
        setReviewName("");
        setReviewLocation("");
        setReviewRating(5);
        setReviewCommentEn("");
        setReviewCommentHi("");
        // Reload reviews list
        const updated = await fetch("/api/reviews").then((r) => r.json());
        setReviews(updated);
        setTimeout(() => setReviewSuccessMessage(""), 5000);
      }
    } catch (error) {
      console.error("Guestbook review upload failed:", error);
    } finally {
      setReviewSubmitting(false);
    }
  };

  // Submit static landing contact inquiry
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactMsg) return;
    setContactSuccess(true);
    setTimeout(() => {
      setContactName("");
      setContactMsg("");
      setContactSuccess(false);
    }, 4000);
  };

  // Owner dashboard Auth check
  const handleAdminVerify = (e: React.FormEvent) => {
    e.preventDefault();
    // Local Password check setup for Lala Ji "9919838625" (which is his phone number!)
    if (adminPassword === "9919838625" || adminPassword === "admin") {
      setIsAdminAuthenticated(true);
      setAdminAuthError("");
    } else {
      setAdminAuthError(lang === "hi" ? "गलत पासवर्ड! कृपया लालजी का मोबाइल नंबर दर्ज करें।" : "Invalid password! Please authenticate using Owner's access code.");
    }
  };

  // Update Booking Status directly
  const handleUpdateBookingStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setBookings(
          bookings.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
        );
      }
    } catch (err) {
      console.error("Status update error:", err);
    }
  };

  // Delete Booking
  const handleDeleteBooking = async (id: string) => {
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setBookings(bookings.filter((b) => b.id !== id));
      }
    } catch (err) {
      console.error("Removal failure:", err);
    }
  };

  // Save changes to list of services (Lala Ji Service Editor)
  const saveAdminServicesChanges = async () => {
    try {
      const res = await fetch("/api/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adminServices),
      });
      if (res.ok) {
        setServices(adminServices);
        setAdminSaveMessage(t.adminServicesSaved);
        setTimeout(() => setAdminSaveMessage(""), 4000);
      }
    } catch (err) {
      console.error("Failed updating services pricing list:", err);
    }
  };

  return (
    <div id="home" className="min-h-screen bg-gradient-to-br from-[#FFD400] via-[#FFE14D] to-[#FFAA00] text-[#222222] font-sans relative pb-12 selection:bg-[#D62828] selection:text-white">
      
      {/* Visual Ambient Blur Accent Spheres */}
      <div className="absolute top-1/4 right-[-100px] w-96 h-96 bg-[#D62828]/15 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-[-150px] w-[500px] h-[500px] bg-[#1D4ED8]/10 rounded-full blur-[140px] pointer-events-none"></div>

      {/* Premium Bilingual Navigation Panel */}
      <Navbar
        currentLang={lang}
        setLang={setLang}
        showAdmin={showAdmin}
        setShowAdmin={setShowAdmin}
        onBookClick={() => openBookingFor("general")}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-5">
        
        {/* Banner with Active Open Hours Check */}
        <div className="flex flex-col sm:flex-row items-center justify-between bg-white/40 backdrop-blur-md border border-white/40 rounded-2xl px-5 py-3 gap-3 mb-6 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className={`w-3.5 h-3.5 rounded-full ${isShopOpenNow() ? "bg-emerald-600 animate-ping" : "bg-red-500"}`}></span>
            <span className="text-xs sm:text-sm font-extrabold flex items-center gap-1">
              {isShopOpenNow() ? (
                <>
                  <span className="text-[#1D4ED8]">{t.contactStatusOpen}</span>
                  <span className="text-emerald-700">({t.contactHoursWeek})</span>
                </>
              ) : (
                <>
                  <span className="text-[#D62828]">{t.contactStatusClosed}</span>
                  <span className="opacity-75">({t.contactHoursWeek})</span>
                </>
              )}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-[#D62828] bg-[#D62828]/10 px-2.5 py-1 rounded-full">{t.taglineBadge}</span>
          </div>
        </div>

        {/* ADMIN MODE DRAWER / PANEL */}
        <AnimatePresence>
          {showAdmin && (
            <motion.div
              initial={{ opacity: 0, y: -40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              className="bg-stone-900 border-b-8 border-[#FFD400] text-stone-100 rounded-3xl p-6 md:p-8 mb-8 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#FFD400]/5 rounded-bl-full pointer-events-none"></div>
              
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-[#FFD400] flex items-center gap-2.5">
                    <Lock className="h-7 w-7 text-[#FFD400]" />
                    {t.adminTitle}
                  </h2>
                  <p className="text-xs text-stone-300 mt-1">{t.adminSubtitle}</p>
                </div>
                <button
                  onClick={() => setShowAdmin(false)}
                  className="bg-stone-800 text-stone-300 hover:text-white hover:bg-stone-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                >
                  {lang === "hi" ? "पैनल बंद करें" : "Close Panel"}
                </button>
              </div>

              {!isAdminAuthenticated ? (
                // Authentication Check Step
                <div id="admin-auth" className="max-w-md mx-auto py-8">
                  <div className="bg-stone-800 rounded-2xl p-6 border border-stone-700 shadow-xl text-center">
                    <User className="h-10 w-10 text-[#FFD400] mx-auto mb-3" />
                    <h3 className="font-bold text-lg mb-2 text-white">
                      {lang === "hi" ? "मालिक प्रमाणीकरण आवश्यक है" : "Owner Verification Key"}
                    </h3>
                    <p className="text-stone-300 text-xs mb-4">
                      {lang === "hi"
                        ? "कृपया प्रमाणीकरण के लिए लालजी गुप्ता जी का 10-अंकों वाला मोबाइल नंबर दर्ज करें"
                        : "Verify using Lala Ji's shop registry code / mobile number to unlock appointment dials"}
                    </p>

                    <form onSubmit={handleAdminVerify} className="space-y-3">
                      <div>
                        <input
                          type="password"
                          placeholder="••••••••••"
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          className="w-full text-center tracking-widest text-[#FFD400] text-lg font-bold bg-stone-950 border border-stone-600 rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#FFD400] transition-colors"
                        />
                      </div>
                      {adminAuthError && (
                        <p className="text-red-400 text-xs font-semibold flex items-center justify-center gap-1">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          {adminAuthError}
                        </p>
                      )}
                      <button
                        type="submit"
                        className="w-full bg-[#1D4ED8] hover:bg-blue-700 text-white font-black py-2.5 rounded-xl transition-all shadow-md text-sm cursor-pointer"
                      >
                        {lang === "hi" ? "अनलॉक करें (Unlock)" : "Unlock System"}
                      </button>
                    </form>
                    <p className="text-stone-400 text-[10px] mt-4">
                      {lang === "hi" ? "हिंट: लालजी का साइनबोर्ड नंबर (+91 9919838625) या शब्द 'admin' उपयोग करें" : "Hint: Signboard mobile number (+91 9919838625) or 'admin'"}
                    </p>
                  </div>
                </div>
              ) : (
                // Logged In Admin Dashboard Panel
                <div className="space-y-8 animate-fade-in" id="admin-dashboard">
                  
                  {/* Status Badges Row */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="bg-stone-800 border border-stone-700 p-4 rounded-xl flex items-center gap-3">
                      <div className="bg-[#FFD400]/10 p-2.5 rounded-lg text-[#FFD400]">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-stone-400 text-[10px] uppercase font-bold">{t.adminBookingCount}</p>
                        <p className="text-2xl font-black text-white">{bookings.length}</p>
                      </div>
                    </div>
                    
                    <div className="bg-stone-800 border border-stone-700 p-4 rounded-xl flex items-center gap-3">
                      <div className="bg-green-500/10 p-2.5 rounded-lg text-green-400">
                        <CheckCircle className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-stone-400 text-[10px] uppercase font-bold">{t.adminCompletedCount}</p>
                        <p className="text-2xl font-black text-white">
                          {bookings.filter((b) => b.status === "Completed").length}
                        </p>
                      </div>
                    </div>

                    <div className="bg-stone-800 border border-stone-700 p-4 rounded-xl flex items-center gap-3 col-span-2 md:col-span-1">
                      <div className="bg-red-500/10 p-2.5 rounded-lg text-red-400">
                        <Clock className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-stone-400 text-[10px] uppercase font-bold">{t.adminPendingCount}</p>
                        <p className="text-2xl font-black text-white">
                          {bookings.filter((b) => b.status === "Pending" || b.status === "Assigned" || !b.status).length}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Customer Bookings Table Section */}
                  <div className="bg-stone-800 border border-stone-700 rounded-2xl overflow-hidden p-4">
                    <h3 className="text-lg font-bold text-[#FFD400] mb-3 flex items-center gap-2">
                      <span>👤</span> {lang === "hi" ? "सक्रिय ग्राहक रिपेयरिंग बुकिंग रजिस्टर" : "Active Customer Repair Register"}
                    </h3>
                    
                    {bookings.length === 0 ? (
                      <p className="text-stone-400 text-sm py-4 text-center">No bookings registered yet.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-stone-300">
                          <thead className="bg-[#222222] text-[#FFD400] uppercase text-[10px]">
                            <tr>
                              <th className="px-3 py-2">{t.adminColID}</th>
                              <th className="px-3 py-2">{t.adminColCustomer}</th>
                              <th className="px-3 py-2">{t.adminColAppliance}</th>
                              <th className="px-3 py-2">{t.adminColIssue}</th>
                              <th className="px-3 py-2">{t.adminColDate}</th>
                              <th className="px-3 py-2 text-center">{t.adminColStatus}</th>
                              <th className="px-3 py-2 text-right">{t.adminColActions}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-700">
                            {bookings.map((booking) => (
                              <tr key={booking.id} className="hover:bg-gradient-to-r hover:from-stone-800 hover:to-stone-750">
                                <td className="px-3 py-2.5 font-mono text-[#FFD400] font-bold">{booking.id}</td>
                                <td className="px-3 py-2.5">
                                  <p className="font-extrabold text-white text-sm">{booking.customerName}</p>
                                  <a href={`tel:${booking.phone}`} className="text-blue-400 font-semibold hover:underline flex items-center gap-1 mt-0.5">
                                    <Phone className="h-3 w-3 inline" /> {booking.phone}
                                  </a>
                                </td>
                                <td className="px-3 py-2.5">
                                  <span className="bg-stone-700 text-[#FFD400] px-2 py-0.5 rounded-full font-bold">
                                    {booking.serviceType.split(" | ")[0]}
                                  </span>
                                  <p className="text-[10px] text-stone-400 mt-1 italic">{booking.applianceModel}</p>
                                </td>
                                <td className="px-3 py-2.5 max-w-xs truncate" title={booking.issueDescription}>
                                  {booking.issueDescription}
                                  <p className="text-[9px] text-stone-400 mt-0.5">{booking.address}</p>
                                </td>
                                <td className="px-3 py-2.5">
                                  <p className="font-bold">{booking.preferredDate}</p>
                                  <p className="text-[10px] text-stone-400">{booking.preferredTime}</p>
                                </td>
                                <td className="px-3 py-2.5 text-center">
                                  <span className={`px-2 py-0.5 rounded-full font-extrabold text-[10px] uppercase inline-block ${
                                    booking.status === "Completed"
                                      ? "bg-emerald-900 border border-emerald-400 text-emerald-300"
                                      : booking.status === "Assigned"
                                        ? "bg-blue-900 border border-blue-400 text-blue-300"
                                        : "bg-red-900 border border-red-400 text-red-300"
                                  }`}>
                                    {booking.status === "Completed" ? t.adminStatusCompleted : booking.status === "Assigned" ? t.adminStatusAssigned : t.adminStatusPending}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 text-right whitespace-nowrap">
                                  <div className="flex items-center justify-end gap-1.5">
                                    {booking.status !== "Assigned" && booking.status !== "Completed" && (
                                      <button
                                        onClick={() => handleUpdateBookingStatus(booking.id!, "Assigned")}
                                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-2 py-1 rounded text-[10px]"
                                        title={t.adminStatusAssigned}
                                      >
                                        🛠️ {lang === "hi" ? "शुरू" : "Assign"}
                                      </button>
                                    )}
                                    {booking.status !== "Completed" && (
                                      <button
                                        onClick={() => handleUpdateBookingStatus(booking.id!, "Completed")}
                                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2 py-1 rounded text-[10px]"
                                        title={t.adminStatusCompleted}
                                      >
                                        ✓ {lang === "hi" ? "पूरा" : "Complete"}
                                      </button>
                                    )}
                                    <button
                                      onClick={() => handleDeleteBooking(booking.id!)}
                                      className="bg-stone-700 hover:bg-red-800 text-stone-300 hover:text-white p-1 rounded transition-colors"
                                      title={t.adminBtnDelete}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Pricing and Services Content Manager */}
                  <div className="bg-stone-800 border border-stone-700 rounded-2xl p-5">
                    <h3 className="text-lg font-bold text-[#FFD400] mb-2 flex items-center gap-2">
                      <Coins className="h-5 w-5 text-[#FFD400]" />
                      {t.adminDynamicServicesTitle}
                    </h3>
                    <p className="text-stone-300 text-xs mb-4">{t.adminDynamicServicesDesc}</p>

                    <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
                      {adminServices.map((srv, index) => (
                        <div key={srv.id} className="bg-stone-900 p-3 rounded-xl border border-stone-700 grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div className="col-span-1">
                            <label className="text-[10px] text-stone-400 font-extrabold uppercase">Service Key (Unchangeable)</label>
                            <input
                              type="text"
                              value={srv.id}
                              disabled
                              className="w-full bg-stone-950 text-stone-500 border border-stone-700 rounded p-1 px-2 font-mono text-xs cursor-not-allowed"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] text-stone-400 font-extrabold uppercase">Service Title (EN)</label>
                            <input
                              type="text"
                              value={srv.titleEn}
                              onChange={(e) => {
                                const copy = [...adminServices];
                                copy[index].titleEn = e.target.value;
                                setAdminServices(copy);
                              }}
                              className="w-full bg-stone-950 text-white border border-stone-600 focus:border-[#FFD400] rounded p-1 px-2 text-xs"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] text-stone-400 font-extrabold uppercase">Service Title (Hindi)</label>
                            <input
                              type="text"
                              value={srv.titleHi}
                              onChange={(e) => {
                                const copy = [...adminServices];
                                copy[index].titleHi = e.target.value;
                                setAdminServices(copy);
                              }}
                              className="w-full bg-stone-950 text-white border border-stone-600 focus:border-[#FFD400] rounded p-1 px-2 text-xs"
                            />
                          </div>

                          <div className="md:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-2">
                            <div>
                              <label className="text-[10px] text-stone-400 font-extrabold">Price Range (EN)</label>
                              <input
                                type="text"
                                value={srv.priceRangeEn}
                                onChange={(e) => {
                                  const copy = [...adminServices];
                                  copy[index].priceRangeEn = e.target.value;
                                  setAdminServices(copy);
                                }}
                                className="w-full bg-stone-950 text-white border border-stone-600 focus:border-[#FFD400] rounded p-1 px-2 text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-stone-400 font-extrabold">Price Range (HI)</label>
                              <input
                                type="text"
                                value={srv.priceRangeHi}
                                onChange={(e) => {
                                  const copy = [...adminServices];
                                  copy[index].priceRangeHi = e.target.value;
                                  setAdminServices(copy);
                                }}
                                className="w-full bg-stone-950 text-white border border-stone-600 focus:border-[#FFD400] rounded p-1 px-2 text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-stone-400 font-extrabold font-mono">Duration (EN)</label>
                              <input
                                type="text"
                                value={srv.durationEn}
                                onChange={(e) => {
                                  const copy = [...adminServices];
                                  copy[index].durationEn = e.target.value;
                                  setAdminServices(copy);
                                }}
                                className="w-full bg-stone-950 text-white border border-stone-600 focus:border-[#FFD400] rounded p-1 px-2 text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] text-stone-400 font-extrabold font-mono">Duration (HI)</label>
                              <input
                                type="text"
                                value={srv.durationHi}
                                onChange={(e) => {
                                  const copy = [...adminServices];
                                  copy[index].durationHi = e.target.value;
                                  setAdminServices(copy);
                                }}
                                className="w-full bg-stone-950 text-white border border-stone-600 focus:border-[#FFD400] rounded p-1 px-2 text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <button
                        onClick={saveAdminServicesChanges}
                        className="bg-[#1D4ED8] hover:bg-blue-700 text-white font-extrabold px-5 py-2.5 rounded-xl shadow-md transition-all text-xs cursor-pointer flex items-center gap-2"
                      >
                        <Wrench className="h-4 w-4" />
                        {t.adminBtnSaveServices}
                      </button>

                      <button
                        onClick={() => {
                          setIsAdminAuthenticated(false);
                          setAdminPassword("");
                        }}
                        className="text-stone-400 hover:text-[#D62828] text-xs font-semibold px-2 py-1 transition-all"
                      >
                        {lang === "hi" ? "लॉक करें (Log out)" : "Logout Administrator"}
                      </button>
                    </div>

                    {adminSaveMessage && (
                      <p className="text-emerald-400 text-xs font-bold mt-3 animate-pulse bg-emerald-900/40 p-2.5 rounded-lg border border-emerald-700">
                        ✓ {adminSaveMessage}
                      </p>
                    )}
                  </div>

                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 1. HERO SECTION */}
        <section className="relative overflow-hidden mb-12" id="hero-section">
          {/* Main Hero grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4 lg:pt-8">
            
            {/* Left Hand: Title and core shop intro (FROSTED GLASS CARD WRAPPER) */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="bg-white/45 backdrop-blur-xl p-6 sm:p-10 rounded-[36px] border border-white/45 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-red-600/5 rounded-bl-full pointer-events-none"></div>
                
                <div className="inline-block px-3 py-1 bg-[#D62828] text-white text-[10px] sm:text-[11px] rounded-full font-black uppercase mb-4 tracking-wider shadow">
                  ★ {lang === "hi" ? "15+ साल का सुल्तानपुर का भरोसा" : "15+ Years Trusted Excellence"}
                </div>
                
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#D62828] leading-tight mb-2 tracking-tight">
                  {t.heroTitle}
                </h1>
                
                <h2 className="text-[#1D4ED8] text-xl sm:text-2xl font-black uppercase tracking-wide mb-5">
                  {t.heroSubtitle}
                </h2>
                
                <p className="text-[#222222] text-base sm:text-lg font-bold leading-relaxed mb-6">
                  {t.heroDescription}
                </p>

                <div className="bg-[#D62828]/5 border-l-4 border-[#D62828] px-4 py-2.5 rounded-r-xl mb-7">
                  <span className="text-xs font-extrabold uppercase text-[#D62828] tracking-widest block label">{lang === "hi" ? "विशेषज्ञ रिपेयर विशेषता" : "Repairing Specialty"}</span>
                  <p className="text-[#222222] font-black text-sm block">
                    {t.heroHighlight}
                  </p>
                </div>

                {/* Quick CTA Dual buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => openBookingFor("general")}
                    className="flex-1 bg-[#1D4ED8] hover:bg-blue-700 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-lg hover:shadow-xl transition-all text-sm flex items-center justify-center gap-2 cursor-pointer border border-[#1D4ED8]"
                  >
                    <Calendar className="h-4.5 w-4.5" />
                    <span>{t.callToActionBook}</span>
                  </button>

                  <a
                    href="#diagnostics"
                    className="flex-1 bg-white/75 hover:bg-white text-stone-900 border-2 border-stone-300 font-extrabold py-3.5 px-6 rounded-2xl shadow hover:shadow-md transition-all text-sm flex items-center justify-center gap-2"
                  >
                    <Cpu className="h-4.5 w-4.5 text-[#1D4ED8]" />
                    <span>{t.callToActionDiagnosis}</span>
                  </a>
                </div>

                {/* Owner profile card overlay inside */}
                <div className="mt-8 pt-6 border-t border-white/40 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#D62828] to-[#1D4ED8] text-white flex items-center justify-center font-bold font-sans shadow shadow-inner text-base">
                    LJG
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-[#222222]">Lala Ji Gupta (लालजी गुप्ता)</h4>
                    <p className="text-[11px] font-bold text-[#1D4ED8] flex items-center gap-1">
                      <Wrench className="h-3 w-3" /> Master Electrician & Proprietor
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Right Hand: Interactive appliance teaser image mockup and custom local tags */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              
              {/* Teaser mockup with Signboard inspiration */}
              <div className="bg-white/50 backdrop-blur-xl p-6 rounded-[32px] border border-white/40 shadow-xl text-center relative overflow-hidden">
                <div className="absolute top-2 left-2 bg-yellow-400 text-stone-950 font-bold text-[9px] px-2 py-0.5 rounded-full uppercase border border-yellow-500 shadow-sm">
                  Signboard Inspired Style
                </div>
                
                {/* Visual grid representing electrician bench */}
                <div className="bg-[#222222] text-[#FFD400] p-6 rounded-2xl border-4 border-[#D62828] shadow-inner mb-4 relative">
                  
                  {/* Neon bolt decoration */}
                  <div className="absolute top-3 right-3 text-[#FFD400]">
                    <Zap className="h-7 w-7 animate-pulse fill-[#FFD400]" />
                  </div>

                  <h3 className="text-2xl font-black tracking-tight font-sans text-white text-center">
                    रामा इलेक्ट्रिक वर्क्स
                  </h3>
                  <div className="w-16 h-1.5 bg-[#FFD400] mx-auto my-1"></div>
                  <p className="text-[10px] text-stone-300 uppercase tracking-widest font-bold">RAMA ELECTRIC WORKS</p>
                  
                  <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] font-bold py-2 border-t border-b border-stone-700 text-left text-stone-100">
                    <div>⚡ मिक्सी रिपेयर (Mixer)</div>
                    <div>⚡ जली मोटर वाइंडिंग</div>
                    <div>⚡ पंखा रिपेयर (Fan)</div>
                    <div>⚡ कूलर पंप फिटिंग्स</div>
                  </div>

                  <p className="text-[#FFD400] text-sm font-black mt-3">
                    प्रोपराइटर: लालजी गुप्ता
                  </p>
                  <p className="text-xs text-stone-300 font-bold mt-1">
                    मोबा: +91 9919838625
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/70 p-3 rounded-xl border border-white/60">
                    <p className="text-lg font-black text-[#D62828]">5000+</p>
                    <p className="text-[10px] font-extrabold text-[#222222]">{t.statsCustomers}</p>
                  </div>
                  <div className="bg-white/70 p-3 rounded-xl border border-white/60">
                    <p className="text-lg font-black text-[#1D4ED8]">15+</p>
                    <p className="text-[10px] font-extrabold text-[#222222]">{t.statsExperience}</p>
                  </div>
                </div>

                <div className="mt-3 bg-[#1D4ED8]/10 text-[#1D4ED8] p-3 rounded-xl text-xs font-black border border-[#1D4ED8]/20 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>{t.statsWarranty}</span>
                </div>
              </div>

            </div>
          </div>
        </section>


        {/* 2. ABOUT SECTION */}
        <section className="bg-white/50 backdrop-blur-xl p-8 rounded-[36px] border border-white/40 shadow-xl mb-12" id="about">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-5 relative">
              <div className="bg-[#D62828] text-white p-6 sm:p-8 rounded-3xl relative shadow-xl border-4 border-white">
                <div className="absolute -top-3 -left-3 bg-[#FFD400] p-2 rounded-xl text-[#222222] font-black border-2 border-white shadow">
                  Quote
                </div>
                <p className="text-xl sm:text-2xl font-black italic mb-4 leading-relaxed tracking-wide">
                  {t.aboutHindiQuote}
                </p>
                <div className="w-12 h-1 bg-[#FFD400] my-3"></div>
                <p className="text-xs text-stone-100 font-bold italic">
                  {t.aboutEnglishQuote}
                </p>
              </div>

              {/* Little feature checklist */}
              <div className="mt-6 space-y-2 bg-white/70 p-4 rounded-2xl border border-white">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span className="text-xs font-black">{t.aboutFeature1}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span className="text-xs font-black">{t.aboutFeature2}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span className="text-xs font-black">{t.aboutFeature3}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span className="text-xs font-black">{t.aboutFeature4}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <h3 className="text-xs font-extrabold uppercase text-[#D62828] tracking-widest mb-1.5">★ {lang === "hi" ? "दुकान का इतिहास" : "Local History"}</h3>
              <h2 className="text-3xl sm:text-4xl font-black text-[#222222] mb-4">
                {t.aboutTitle}
              </h2>
              <div className="space-y-4 text-stone-800 font-medium text-sm sm:text-base">
                <p className="leading-relaxed">
                  {t.aboutParagraph1}
                </p>
                <p className="leading-relaxed">
                  {t.aboutParagraph2}
                </p>
              </div>

              {/* Sultanpur Badge mapping */}
              <div className="mt-6 flex flex-wrap gap-2">
                <span className="bg-[#1D4ED8]/10 text-[#1D4ED8] text-xs font-extrabold px-3 py-1.5 rounded-full border border-[#1D4ED8]/20 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> Gursandi Sultanpur
                </span>
                <span className="bg-[#D62828]/10 text-[#D62828] text-xs font-extrabold px-3 py-1.5 rounded-full border border-[#D62828]/20 flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> Fast Delivery
                </span>
                <span className="bg-amber-100 text-amber-900 text-xs font-extrabold px-3 py-1.5 rounded-full border border-amber-300 flex items-center gap-1">
                  <UserCheck className="h-3.5 w-3.5" /> Lala Ji Gupta
                </span>
              </div>
            </div>

          </div>
        </section>


        {/* 3. SERVICES SECTION */}
        <section className="mb-12" id="services">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <h3 className="text-xs font-extrabold uppercase text-[#D62828] tracking-widest mb-1">🔧 {lang === "hi" ? "सर्वश्रेष्ठ कार्य" : "Our Craftsmanship"}</h3>
            <h2 className="text-3xl sm:text-4xl font-black text-[#222222] mb-3">
              {t.servicesTitle}
            </h2>
            <p className="text-sm text-stone-700 font-bold leading-relaxed px-4">
              {t.servicesSubtitle}
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#D62828]"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <motion.div
                  key={service.id}
                  whileHover={{ y: -6 }}
                  className="bg-white/45 backdrop-blur-md rounded-[32px] border border-white/40 p-6 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:bg-white/60 transition-all"
                >
                  {/* Category Accent Badge */}
                  <div className="absolute top-0 right-0 w-16 h-16 bg-[#FFD400]/10 rounded-bl-full pointer-events-none group-hover:bg-[#FFD400]/25 transition-all"></div>

                  <div>
                    {/* SVG Icon Selector */}
                    <div className="bg-[#D62828] text-white w-12 h-12 rounded-2xl flex items-center justify-center mb-4 shadow group-hover:scale-110 transition-transform">
                      {service.id === "mixer" && <Wrench className="h-6 w-6" />}
                      {service.id === "fan" && <Zap className="h-6 w-6" />}
                      {service.id === "press" && <Sparkles className="h-6 w-6" />}
                      {service.id === "cooler" && <Wrench className="h-6 w-6" />}
                      {service.id === "wiring" && <Cpu className="h-6 w-6" />}
                      {service.id === "appliances" && <ShieldCheck className="h-6 w-6" />}
                      {!["mixer", "fan", "press", "cooler", "wiring", "appliances"].includes(service.id) && <Wrench className="h-6 w-6" />}
                    </div>

                    <h3 className="text-xl font-extrabold text-[#D62828] mb-1">
                      {lang === "hi" ? service.titleHi : service.titleEn}
                    </h3>
                    
                    <p className="text-[11px] font-black text-blue-800 uppercase tracking-wider mb-3">
                      {lang === "hi" ? service.titleEn : service.titleHi}
                    </p>

                    <p className="text-stone-700 text-xs sm:text-sm font-medium mb-5 line-clamp-3">
                      {lang === "hi" ? service.descHi : service.descEn}
                    </p>
                  </div>

                  <div>
                    {/* Meta and pricing tags */}
                    <div className="border-t border-white/45 pt-4 mb-4 grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-stone-100/60 p-2 rounded-xl text-center">
                        <span className="text-[9px] text-stone-500 font-bold block">{t.servicesPriceLabel}</span>
                        <span className="font-black text-[#1D4ED8]">{lang === "hi" ? service.priceRangeHi : service.priceRangeEn}</span>
                      </div>
                      <div className="bg-stone-100/60 p-2 rounded-xl text-center">
                        <span className="text-[9px] text-stone-500 font-bold block">{t.servicesDurationLabel}</span>
                        <span className="font-black text-stone-800">{lang === "hi" ? service.durationHi : service.durationEn}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => openBookingFor(service.id)}
                        className="flex-1 bg-[#1D4ED8] hover:bg-blue-700 text-white font-extrabold py-2.5 rounded-xl text-xs text-center transition-all cursor-pointer"
                      >
                        {t.servicesBookBtn}
                      </button>
                      <button
                        onClick={() => {
                          const msg = lang === "hi" 
                            ? `नमस्ते लालजी गुप्ता, मुझे आपके विज्ञान रेट चार्ट पर सूचीबद्ध "${service.titleHi}" के संबंध में जानकारी चाहिए थी।`
                            : `Namaste Lala Ji, I want to inquire about "${service.titleEn}" listed on your catalog.`;
                          window.open(`https://wa.me/919919838625?text=${encodeURIComponent(msg)}`, "_blank");
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-xl text-xs flex items-center justify-center transition-all"
                        title="WhatsApp Query"
                      >
                        <MessageSquare className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>


        {/* 4. WHY CHOOSE US COOPER SECTION */}
        <section className="bg-white/45 backdrop-blur-xl p-8 rounded-[36px] border border-white/40 shadow-xl mb-12" id="why-choose-us">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-3xl font-black text-[#222222] mb-1.5">{t.whyTitle}</h2>
            <p className="text-xs sm:text-sm font-bold text-stone-800">{t.whySubtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            
            <div className="bg-white/80 p-5 rounded-2xl border border-white max-w-sm flex flex-col justify-between">
              <div className="bg-red-100 text-[#D62828] w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg mb-3">⚡</div>
              <div>
                <h4 className="font-extrabold text-[#D62828] text-sm mb-1">{t.whyCard1Title}</h4>
                <p className="text-xs text-stone-700 leading-relaxed font-semibold">{t.whyCard1Desc}</p>
              </div>
            </div>

            <div className="bg-white/80 p-5 rounded-2xl border border-white max-w-sm flex flex-col justify-between">
              <div className="bg-amber-100 text-amber-700 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg mb-3">🪙</div>
              <div>
                <h4 className="font-extrabold text-[#D62828] text-sm mb-1">{t.whyCard2Title}</h4>
                <p className="text-xs text-stone-700 leading-relaxed font-semibold">{t.whyCard2Desc}</p>
              </div>
            </div>

            <div className="bg-white/80 p-5 rounded-2xl border border-white max-w-sm flex flex-col justify-between">
              <div className="bg-blue-100 text-[#1D4ED8] w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg mb-3">👨‍🔧</div>
              <div>
                <h4 className="font-extrabold text-[#D62828] text-sm mb-1">{t.whyCard3Title}</h4>
                <p className="text-xs text-stone-700 leading-relaxed font-semibold">{t.whyCard3Desc}</p>
              </div>
            </div>

            <div className="bg-white/80 p-5 rounded-2xl border border-white max-w-sm flex flex-col justify-between">
              <div className="bg-emerald-100 text-emerald-700 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg mb-3">✓</div>
              <div>
                <h4 className="font-extrabold text-[#D62828] text-sm mb-1">{t.whyCard4Title}</h4>
                <p className="text-xs text-stone-700 leading-relaxed font-semibold">{t.whyCard4Desc}</p>
              </div>
            </div>

            <div className="bg-white/80 p-5 rounded-2xl border border-white col-span-1 sm:col-span-2 lg:col-span-1 flex flex-col justify-between">
              <div className="bg-purple-100 text-purple-700 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg mb-3">🏠</div>
              <div>
                <h4 className="font-extrabold text-[#D62828] text-sm mb-1">{t.whyCard5Title}</h4>
                <p className="text-xs text-stone-700 leading-relaxed font-semibold">{t.whyCard5Desc}</p>
              </div>
            </div>

          </div>
        </section>


        {/* 5. DIAGNOSTICS SECTION (AI POWERED CODES) */}
        <section className="bg-gradient-to-br from-stone-900 to-stone-950 text-[#FFFFFF] p-6 sm:p-10 rounded-[36px] border-l-8 border-[#FFD400] mb-12 shadow-2xl relative overflow-hidden" id="diagnostics">
          
          {/* Subtle decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-stone-800 rounded-bl-full pointer-events-none opacity-40"></div>
          
          <div className="max-w-3xl mb-8">
            <span className="bg-[#FFD400] text-stone-950 text-[10px] font-black uppercase px-3 py-1 rounded-full inline-block mb-3.5 tracking-wider">
              ✦ {lang === "hi" ? "जेमिनी AI खराबी पहचान केन्द्र" : "Gemini AI Instant Diagnosis Center"}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#FFD400] tracking-tight">
              {t.diagTitle}
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 font-medium leading-relaxed mt-2">
              {t.diagSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Symptom checker input form */}
            <div className="lg:col-span-6 bg-stone-800/80 p-5 sm:p-7 rounded-2xl border border-stone-700 relative z-10">
              <form onSubmit={handleDiagnosticsRun} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-[#FFD400] block mb-1.5 uppercase tracking-wider">
                    {lang === "hi" ? "उपकरण श्रेणी चुनें" : "Category of Appliance"}
                  </label>
                  <select
                    value={applianceType}
                    onChange={(e) => setApplianceType(e.target.value)}
                    required
                    className="w-full bg-stone-900 border border-stone-600 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold focus:outline-none focus:border-[#FFD400] text-stone-100 cursor-pointer"
                  >
                    <option value="">-- Choose Appliance --</option>
                    <option value="Mixer Grinder / मिक्सी">Mixer Grinder (मिक्सी)</option>
                    <option value="Ceiling Fan / पंखा">Ceiling Fan (पंखा)</option>
                    <option value="Dry or Steam Iron / प्रेस">Dry / Steam Power Press (प्रेस)</option>
                    <option value="Air Cooler / कूलर">Desert Cooler / Pump (कूलर)</option>
                    <option value="Home Wiring / फिटिंग्स">Household Board Wiring (बिजली बोर्ड वायरिंग)</option>
                    <option value="Other Appliance / अन्य">Other Electrical Appliance (अन्य इलेक्ट्रॉनिक उपकरण)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#FFD400] block mb-1.5 uppercase tracking-wider">
                    {lang === "hi" ? "खराबी के लक्षण (Symptom details)" : "Describe symptoms in detail"}
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    placeholder={t.diagPlaceholderDesc}
                    className="w-full bg-stone-900 border border-stone-600 rounded-xl p-3 text-xs sm:text-sm text-stone-100 focus:outline-none focus:border-[#FFD400] leading-relaxed"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={diagLoading}
                  className="w-full bg-[#1D4ED8] hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl shadow-lg transition-all text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4 text-[#FFD400]" />
                  <span>{diagLoading ? t.diagBtnRunning : t.diagBtnRun}</span>
                </button>
              </form>
            </div>

            {/* AI Diagnosis Result panel */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              {!diagResult && !diagLoading ? (
                <div className="bg-stone-850 border-2 border-dashed border-stone-700 p-8 rounded-2xl text-center text-stone-400">
                  <Wrench className="h-10 w-10 text-stone-600 mx-auto mb-3" />
                  <p className="font-bold text-sm">
                    {lang === "hi"
                      ? "खराबी की तत्काल रिपोर्ट यहाँ दिखेगी"
                      : "Awaiting symptom analysis submission. Powered by high-precision AI diagnostics."}
                  </p>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Select your appliance category and type symptoms to begin checking.
                  </p>
                </div>
              ) : diagLoading ? (
                <div className="bg-stone-850 p-8 rounded-2xl text-center">
                  <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#FFD400] mx-auto mb-4"></div>
                  <p className="text-sm font-bold text-[#FFD400]" id="diagnose-status">{t.diagBtnRunning}</p>
                  <p className="text-xs text-stone-400 mt-1">Generating custom diagnostic report using 2026 guidelines...</p>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-stone-800 border border-stone-700 p-6 rounded-2xl relative"
                  id="diagnostic-result"
                >
                  <div className="flex justify-between items-center pb-3 border-b border-stone-700 mb-4">
                    <h3 className="text-sm font-black text-[#FFD400] tracking-wider uppercase flex items-center gap-1.5">
                      <ShieldCheck className="h-4.5 w-4.5 text-[#1D4ED8]" />
                      {t.diagResultTitle}
                    </h3>
                    <span className="bg-stone-900 border border-stone-700 text-stone-300 text-[10px] px-2.5 py-0.5 rounded-full font-bold">
                      Gupta Ji Certified
                    </span>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div>
                      <p className="text-[#FFD400] text-[10px] uppercase font-bold tracking-wider">{t.diagResultSymptom}</p>
                      <p className="text-white text-sm font-extrabold mt-0.5">{diagResult?.symptom}</p>
                    </div>

                    <div>
                      <p className="text-[#FFD400] text-[10px] uppercase font-bold tracking-wider">{t.diagResultCauses}</p>
                      <ul className="list-disc list-inside space-y-1 text-stone-200 mt-1 font-medium">
                        {diagResult?.causes?.map((cause, i) => (
                          <li key={i}>{cause}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-stone-900 p-3 rounded-xl border border-stone-750">
                      <p className="text-[#FFD400] text-[10px] uppercase font-bold tracking-wider">{t.diagResultCost}</p>
                      <p className="text-emerald-400 text-base font-black mt-0.5">{diagResult?.estimatedCost}</p>
                    </div>

                    <div>
                      <p className="text-[#FFD400] text-[10px] uppercase font-bold tracking-wider">{t.diagResultRemedy}</p>
                      <div className="bg-amber-400/10 border-l-4 border-[#FFD400] text-amber-200 p-3 rounded-r-xl mt-1 leading-relaxed font-bold">
                        {diagResult?.remedy}
                      </div>
                    </div>

                    <p className="text-stone-400 text-[10px] italic pt-2 leading-relaxed border-t border-stone-750">
                      {t.diagResultDisclaimer}
                    </p>
                  </div>
                </motion.div>
              )}
            </div>

          </div>
        </section>


        {/* 6. GALLERY SECTION */}
        <section className="bg-white/45 backdrop-blur-xl p-8 rounded-[36px] border border-white/40 shadow-xl mb-12" id="gallery">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-3xl font-black text-[#222222] mb-1">{t.galleryTitle}</h2>
            <p className="text-xs sm:text-sm font-bold text-stone-700">{t.gallerySubtitle}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            <div className="group relative bg-[#222222] rounded-2xl overflow-hidden shadow-md aspect-video md:aspect-square flex items-center justify-center p-4 border-2 border-white hover:border-[#D62828] transition-all">
              <div className="text-center cursor-pointer">
                <span className="text-4xl block mb-2">📟</span>
                <p className="text-white font-extrabold text-xs">{t.galleryLabelTools}</p>
                <span className="text-[10px] text-stone-400 font-bold block mt-1 uppercase">Analog testing</span>
              </div>
            </div>

            <div className="group relative bg-[#222222] rounded-2xl overflow-hidden shadow-md aspect-video md:aspect-square flex items-center justify-center p-4 border-2 border-white hover:border-[#D62828] transition-all">
              <div className="text-center cursor-pointer">
                <span className="text-4xl block mb-2">🔌</span>
                <p className="text-white font-extrabold text-xs">{t.galleryLabelCopper}</p>
                <span className="text-[10px] text-stone-400 font-bold block mt-1 uppercase">Pure winding</span>
              </div>
            </div>

            <div className="group relative bg-[#222222] rounded-2xl overflow-hidden shadow-md aspect-video md:aspect-square flex items-center justify-center p-4 border-2 border-white hover:border-[#D62828] transition-all">
              <div className="text-center cursor-pointer">
                <span className="text-4xl block mb-2">🌪️</span>
                <p className="text-white font-extrabold text-xs">{t.galleryLabelMixer}</p>
                <span className="text-[10px] text-stone-400 font-bold block mt-1 uppercase">Motor overhaul</span>
              </div>
            </div>

            <div className="group relative bg-[#222222] rounded-2xl overflow-hidden shadow-md aspect-video md:aspect-square flex items-center justify-center p-4 border-2 border-white hover:border-[#D62828] transition-all">
              <div className="text-center cursor-pointer">
                <span className="text-4xl block mb-2">🏠</span>
                <p className="text-white font-extrabold text-xs">{t.galleryLabelShop}</p>
                <span className="text-[10px] text-stone-400 font-bold block mt-1 uppercase">Apna bazar-6</span>
              </div>
            </div>

          </div>
        </section>


        {/* 7. REVIEWS & GUESTBOOK SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12" id="reviews">
          
          {/* Form to submit review */}
          <div className="lg:col-span-5 bg-white/45 backdrop-blur-md p-6 sm:p-8 rounded-[32px] border border-white/40 shadow-xl flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-extrabold uppercase text-[#D62828] tracking-widest mb-1">✍ {lang === "hi" ? "आपकी प्रतिक्रिया" : "Your Feedback"}</h3>
              <h2 className="text-2xl sm:text-3xl font-black text-[#222222] mb-3">
                {t.reviewsFormTitle}
              </h2>

              {reviewSuccessMessage && (
                <div className="bg-emerald-100 border border-emerald-300 text-emerald-800 p-3.5 rounded-xl text-xs font-extrabold mb-4 animate-bounce">
                  ✓ {reviewSuccessMessage}
                </div>
              )}

              <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs font-semibold text-stone-800">
                <div>
                  <label className="block mb-1 text-[11px] font-extrabold uppercase">{t.reviewsFormName}</label>
                  <input
                    type="text"
                    required
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    placeholder="e.g. Ram Prasad Soni"
                    className="w-full bg-white/85 border border-stone-300 rounded-xl px-3 py-2 focus:outline-none focus:border-[#D62828]"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-[11px] font-extrabold uppercase">{t.reviewsFormLocation}</label>
                  <input
                    type="text"
                    required
                    value={reviewLocation}
                    onChange={(e) => setReviewLocation(e.target.value)}
                    placeholder="e.g. Sultanpur"
                    className="w-full bg-white/85 border border-stone-300 rounded-xl px-3 py-2 focus:outline-none focus:border-[#D62828]"
                  />
                </div>

                <div>
                  <label className="block mb-1.5 text-[11px] font-extrabold uppercase">{t.reviewsFormRating}</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setReviewRating(starVal)}
                        className={`text-xl transition-transform hover:scale-125 ${reviewRating >= starVal ? "text-amber-500 fill-amber-500" : "text-stone-300"}`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block mb-1 text-[11px] font-extrabold uppercase">{t.reviewsFormCommentHi}</label>
                  <input
                    type="text"
                    value={reviewCommentHi}
                    onChange={(e) => setReviewCommentHi(e.target.value)}
                    placeholder="जैसे: लालजी ने मेरी मिक्सी शानदार तरीके से ठीक कर दी।"
                    className="w-full bg-white/85 border border-stone-300 rounded-xl px-3 py-2 focus:outline-none focus:border-[#D62828]"
                  />
                </div>

                <div>
                  <label className="block mb-1 text-[11px] font-extrabold uppercase">{t.reviewsFormCommentEn}</label>
                  <input
                    type="text"
                    value={reviewCommentEn}
                    onChange={(e) => setReviewCommentEn(e.target.value)}
                    placeholder="e.g. Best electrical shop near Apna Bazar Sultanpur"
                    className="w-full bg-white/85 border border-stone-300 rounded-xl px-3 py-2 focus:outline-none focus:border-[#D62828]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="w-full bg-[#1D4ED8] hover:bg-blue-700 text-white font-extrabold py-3 rounded-xl transition-all shadow-md mt-4 cursor-pointer"
                >
                  {reviewSubmitting ? "Uploading..." : t.reviewsFormSubmit}
                </button>
              </form>
            </div>
            
            <p className="text-[10px] text-stone-500 font-bold border-t border-stone-200 pt-4 mt-4 italic">
              * Verification notice: Feedback here is fully real and displayed transparently to help Sultanpur families!
            </p>
          </div>

          {/* List of guest book reviews */}
          <div className="lg:col-span-7 bg-white/45 backdrop-blur-md p-6 sm:p-8 rounded-[32px] border border-white/40 shadow-xl">
            <h3 className="text-xs font-extrabold uppercase text-[#D62828] tracking-widest mb-0.5">💬 {lang === "hi" ? "विश्वास का प्रमाण" : "Testimonials"}</h3>
            <h2 className="text-2xl sm:text-3xl font-black text-[#222222] mb-2">{t.reviewsTitle}</h2>
            <p className="text-xs sm:text-sm text-stone-700 font-bold mb-6">{t.reviewsSubtitle}</p>

            <div className="space-y-4 max-h-[420px] overflow-y-auto pr-2">
              {reviews.map((rev) => (
                <div key={rev.id} className="bg-white/90 p-4.5 rounded-2xl border border-stone-150 relative">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-extrabold text-sm text-[#222222]">{rev.name}</h4>
                      <p className="text-[10px] text-[#1D4ED8] font-bold">📍 {rev.location}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex gap-0.5 text-xs text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, stIdx) => (
                          <span key={stIdx}>★</span>
                        ))}
                      </div>
                      <span className="text-[9px] text-stone-400 block mt-0.5">{rev.date}</span>
                    </div>
                  </div>

                  <p className="text-stone-800 text-xs sm:text-sm font-semibold italic border-l-2 border-[#D62828] pl-3">
                    “{lang === "hi" ? rev.commentHi : rev.commentEn}”
                  </p>
                </div>
              ))}
            </div>
          </div>

        </section>


        {/* 8. CONTACT SECTION */}
        <section className="bg-white/45 backdrop-blur-xl p-6 sm:p-10 rounded-[36px] border border-white/40 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12" id="contact">
          
          {/* Shop address and maps info */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h3 className="text-xs font-extrabold uppercase text-[#D62828] tracking-widest mb-1">🏁 {lang === "hi" ? "आने का रास्ता" : "Visit Shop"}</h3>
              <h2 className="text-3xl font-black text-[#222222]">
                {t.contactHeading}
              </h2>
              <p className="text-xs sm:text-sm font-bold text-stone-700 mt-1">
                {t.contactSub}
              </p>
            </div>

            {/* Quick business properties grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-stone-50 border border-stone-200 p-4 rounded-xl flex items-start gap-3">
                <MapPin className="h-6 w-6 text-[#D62828] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold uppercase text-stone-500 text-[10px]">Shop Address</h4>
                  <p className="font-black mt-1 text-stone-800">{t.footerAddress}</p>
                </div>
              </div>

              <div className="bg-stone-50 border border-stone-200 p-4 rounded-xl flex items-start gap-3">
                <Phone className="h-6 w-6 text-[#1D4ED8] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold uppercase text-stone-500 text-[10px]">Direct Mobile Numbers</h4>
                  <p className="font-black mt-1 text-sm text-[#1D4ED8]">+91 9919838625</p>
                  <p className="text-[10px] text-stone-600 font-bold mt-1">Proprietor: Lala Ji Gupta</p>
                </div>
              </div>
            </div>

            {/* Google Maps Styled box */}
            <div className="bg-[#222222] text-stone-300 p-6 rounded-2xl border-4 border-[#FFD400] text-center shadow-lg relative min-h-[220px] flex flex-col justify-center overflow-hidden">
              <div className="absolute inset-0 opacity-15 bg-radial-gradient"></div>
              
              <div className="relative z-10 p-2">
                <Building className="h-10 w-10 text-[#FFD400] mx-auto mb-3" />
                <h4 className="text-base font-extrabold text-white">{t.contactLocationMapTitle}</h4>
                <p className="text-xs text-stone-400 max-w-md mx-auto mt-1">
                  Shop No. 6, Apna Bazar, Gursandi, Gursand, Sultanpur, Uttar Pradesh 228151.
                  Located at the heart of the main bazaar hub.
                </p>
                
                <div className="mt-4 flex flex-col sm:flex-row justify-center gap-2">
                  <a
                    href="https://maps.google.com/?q=Shop+No.+6,+Apna+Bazar,+Gursandi,+Sultanpur"
                    target="_blank"
                    rel="noreferrer"
                    className="bg-[#1D4ED8] hover:bg-blue-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl inline-block"
                  >
                    📍 Open in Google Maps
                  </a>
                  <a
                    href="tel:+919919838625"
                    className="bg-[#D62828] hover:bg-red-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl inline-block"
                  >
                    📞 Call Shop Now
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Quick contact inline form */}
          <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-stone-200 flex flex-col justify-between shadow-md">
            <div>
              <h3 className="font-extrabold text-stone-800 text-sm mb-4 border-b pb-2">
                ✉ {t.contactFormTitle}
              </h3>

              {contactSuccess && (
                <div className="bg-emerald-100 border border-emerald-300 text-emerald-800 p-3.5 rounded-xl text-xs font-bold mb-4">
                  ✓ Message recorded! We will get in touch soon.
                </div>
              )}

              <form onSubmit={handleContactSubmit} className="space-y-3.5 text-xs text-stone-700 font-bold">
                <div>
                  <label className="block mb-1">Your Name (आपका नाम)</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#D62828]"
                  />
                </div>

                <div>
                  <label className="block mb-1">Your Mobile / Message (संदेश लिखें)</label>
                  <textarea
                    rows={4}
                    required
                    value={contactMsg}
                    onChange={(e) => setContactMsg(e.target.value)}
                    placeholder={t.contactFieldMsg}
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl p-3 text-xs focus:outline-none focus:border-[#D62828] leading-relaxed"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#D62828] hover:bg-red-700 text-white font-extrabold py-3 rounded-xl transition-all shadow cursor-pointer text-xs"
                >
                  {t.contactBtnMsg}
                </button>
              </form>
            </div>

            <div className="mt-6 text-[10px] text-stone-500">
              <p className="font-semibold">* Guaranteed response from Gursandi studio within 2 working hours.</p>
            </div>
          </div>

        </section>

      </div>

      {/* FOOTER */}
      <footer className="bg-[#222222] text-[#FFFFFF] mt-12 py-10 border-t-8 border-[#FFD400]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-stone-800 text-stone-400 text-xs sm:text-sm font-medium">
            
            <div className="space-y-3">
              <h3 className="text-xl font-bold tracking-tight text-[#FFD400]">
                {t.brandName}
              </h3>
              <p className="text-xs leading-relaxed text-stone-300">
                {t.brandSubtitle} • {t.ownerLabel}
              </p>
              <p className="text-[11px] font-bold text-[#FFD400] italic leading-relaxed">
                “{t.footerDisclaimer}”
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-[#FFD400] font-bold text-xs uppercase tracking-widest">Quick links</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <a href="#home" className="hover:text-white transition-colors">Home</a>
                <a href="#services" className="hover:text-white transition-colors">Services</a>
                <a href="#about" className="hover:text-white transition-colors">About</a>
                <a href="#diagnostics" className="hover:text-white transition-colors">AI Troubleshooter</a>
                <a href="#reviews" className="hover:text-white transition-colors">Guestbook</a>
                <a href="#contact" className="hover:text-white transition-colors">Contact</a>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-[#FFD400] font-bold text-xs uppercase tracking-widest">Storefront Spot</h4>
              <p className="text-xs leading-relaxed text-stone-300">
                {t.footerAddress}
              </p>
              <div className="pt-2 text-[10px] text-yellow-300 uppercase tracking-widest font-black">
                📍 Shop No. 6 • Apna Bazar • Sultanpur
              </div>
            </div>

          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-400 text-center sm:text-left gap-3">
            <p>
              {t.footerCopy}
            </p>
            <div className="flex gap-4 font-bold">
              <a href="#admin-auth" onClick={() => { setShowAdmin(true); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="text-[#FFD400] hover:underline">
                {lang === "hi" ? "दुकानदार लॉगिन (Admin)" : "Proprietor Login Dial"}
              </a>
            </div>
          </div>

        </div>
      </footer>


      {/* MOBILE ADHESIVE STICKY CALL ACTION PREVENTING FALLOUT */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#222222] border-t-2 border-[#FFD400] px-4 py-2.5 flex items-center justify-between gap-3 md:hidden shadow-2xl">
        <a
          href="tel:+919919838625"
          className="flex-1 bg-[#D62828] active:bg-red-800 text-white font-extrabold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 shadow"
        >
          <Phone className="h-4 w-4" />
          <span>{lang === "hi" ? "कॉल लालजी" : "Call Lala Ji"}</span>
        </a>
        
        <a
          href={`https://wa.me/919919838625?text=${encodeURIComponent(lang === "hi" ? "नमस्ते लालजी गुप्ता, मुझे घरेलू उपकरणों की मरम्मत के संबंध में जानकारी चाहिए।" : "Hello Lala Ji, I want to book a repair service.")}`}
          target="_blank"
          rel="noreferrer"
          className="flex-1 bg-[#25D366] active:bg-emerald-700 text-white font-extrabold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 shadow"
        >
          <MessageSquare className="h-4.5 w-4.5" />
          <span>WhatsApp Chat</span>
        </a>
      </div>


      {/* 9. SERVICE SCHEDULING BOOKING POPUP MODAL */}
      <AnimatePresence>
        {bookingModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Dark drop shadow overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBookingModalOpen(false)}
              className="absolute inset-0 bg-[#222222]/80 backdrop-blur-sm"
            ></motion.div>

            {/* Modal Card body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[32px] border-4 border-[#FFD400] p-6 max-w-lg w-full shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-start mb-4 border-b border-stone-200 pb-3">
                <div>
                  <h3 className="text-xl font-black text-[#D62828]">{t.bookingModalTitle}</h3>
                  <p className="text-xs text-stone-500 font-bold mt-1">{t.bookingModalSubtitle}</p>
                </div>
                <button
                  onClick={() => setBookingModalOpen(false)}
                  className="bg-stone-100 hover:bg-stone-200 text-stone-700 p-1.5 rounded-full font-bold text-xs"
                >
                  ✕
                </button>
              </div>

              {!bookingSubmitted ? (
                <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs font-semibold text-stone-700">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 font-black">{t.bookingFormName} *</label>
                      <input
                        type="text"
                        required
                        value={bookingName}
                        onChange={(e) => setBookingName(e.target.value)}
                        placeholder="e.g. Lala Prasad Gupta"
                        className="w-full bg-stone-50 border border-stone-350 rounded-xl px-3 py-2 focus:outline-none focus:border-[#D62828]"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 font-black">{t.bookingFormPhone} *</label>
                      <input
                        type="tel"
                        required
                        pattern="[0-9]{10}"
                        value={bookingPhone}
                        onChange={(e) => setBookingPhone(e.target.value)}
                        placeholder="e.g. 9919838625"
                        className="w-full bg-stone-50 border border-stone-350 rounded-xl px-3 py-2 focus:outline-none focus:border-[#D62828]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 font-black">{t.bookingFormService}</label>
                      <select
                        value={selectedServiceId}
                        onChange={(e) => {
                          setSelectedServiceId(e.target.value);
                          const chosen = services.find((s) => s.id === e.target.value);
                          if (chosen) setBookingDesc(lang === "hi" ? chosen.titleHi : chosen.titleEn);
                        }}
                        className="w-full bg-stone-50 border border-stone-350 rounded-xl px-3 py-2 focus:outline-none focus:border-[#D62828] cursor-pointer"
                      >
                        <option value="general">General Repairing</option>
                        {services.map((s) => (
                          <option key={s.id} value={s.id}>
                            {lang === "hi" ? s.titleHi : s.titleEn}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block mb-1 font-black">{t.bookingFormModel}</label>
                      <input
                        type="text"
                        value={bookingModel}
                        onChange={(e) => setBookingModel(e.target.value)}
                        placeholder="e.g. Bajaj Grinder / Usha Fan"
                        className="w-full bg-stone-50 border border-stone-350 rounded-xl px-3 py-2 focus:outline-none focus:border-[#D62828]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1 font-black">{t.bookingFormDesc}</label>
                    <input
                      type="text"
                      value={bookingDesc}
                      onChange={(e) => setBookingDesc(e.target.value)}
                      placeholder="e.g. Sparks from grinder motor"
                      className="w-full bg-stone-50 border border-stone-350 rounded-xl px-3 py-20-px py-2.5 focus:outline-none focus:border-[#D62828]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 font-black">{t.bookingFormDate} *</label>
                      <input
                        type="date"
                        required
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-350 rounded-xl px-3 py-2 focus:outline-none focus:border-[#D62828]"
                      />
                    </div>

                    <div>
                      <label className="block mb-1 font-black">{t.bookingFormTime}</label>
                      <select
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-350 rounded-xl px-3 py-2 focus:outline-none focus:border-[#D62828] cursor-pointer"
                      >
                        <option value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM</option>
                        <option value="11:00 AM - 01:00 PM">11:00 AM - 01:00 PM</option>
                        <option value="01:00 PM - 03:00 PM">01:00 PM - 03:00 PM</option>
                        <option value="03:00 PM - 05:00 PM">03:00 PM - 05:00 PM</option>
                        <option value="05:00 PM - 08:00 PM">05:00 PM - 08:00 PM</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block mb-1 font-black">{t.bookingFormAddress}</label>
                    <input
                      type="text"
                      value={bookingAddress}
                      onChange={(e) => setBookingAddress(e.target.value)}
                      placeholder="e.g. Near Apna Bazar Sultanpur"
                      className="w-full bg-stone-50 border border-stone-350 rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#D62828]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isBookingSubmitting}
                    className="w-full bg-[#1D4ED8] hover:bg-blue-700 text-white font-black py-3 rounded-2xl shadow-xl transition-all mt-4 cursor-pointer text-sm"
                  >
                    {isBookingSubmitting ? t.bookingFormSubmitting : t.bookingFormSubmit}
                  </button>
                </form>
              ) : (
                <div className="text-center py-6">
                  <div className="bg-emerald-100 text-emerald-800 w-16 h-16 rounded-full flex items-center justify-center font-bold text-3xl mx-auto mb-4 border border-emerald-300">
                    ✓
                  </div>
                  <h4 className="text-xl font-bold text-stone-850 mb-2">{t.bookingSuccessTitle}</h4>
                  <p className="text-xs text-stone-600 max-w-md mx-auto leading-relaxed">
                    {t.bookingSuccessBody}{" "}
                    <strong className="text-[#1D4ED8] font-bold text-sm block mt-1">{bookingPhone}</strong>
                  </p>
                  <p className="text-xs text-amber-800 font-extrabold mt-4 bg-amber-50 p-3 rounded-xl border border-amber-200">
                    {t.bookingSuccessNext}
                  </p>

                  <div className="mt-6 flex flex-col sm:flex-row gap-2 justify-center">
                    <button
                      onClick={() => setBookingModalOpen(false)}
                      className="bg-stone-800 hover:bg-stone-900 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl transition-all"
                    >
                      {lang === "hi" ? "वापस वेबसाइट पर" : "Back to Website"}
                    </button>
                    <a
                      href={`https://wa.me/919919838625?text=${encodeURIComponent(
                        lang === "hi"
                          ? `नमस्ते लालजी गुप्ता, मैंने अभी अभी "${bookingDesc}" के लिए ऑनलाइन अपॉइंटमेंट बुक किया है। ग्राहक का नाम: ${bookingName}।`
                          : `Hello Lala Ji, I have just booked an online service slot for "${bookingDesc}". Customer: ${bookingName}.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-[#25D366] hover:bg-emerald-700 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>WhatsApp Confirmation</span>
                    </a>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
