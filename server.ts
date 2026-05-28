import express from "express";
import path from "path";
import dns from "dns";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database Store for Booking & Dynamic Services
let bookings = [
  {
    id: "B-101",
    customerName: "Ramesh Kumar",
    phone: "+91 9876543210",
    serviceType: "Mixer Repair",
    applianceModel: "Bajaj Rex 500W Mixer Grinder",
    issueDescription: "Sparks coming from motor and blades not turning.",
    preferredDate: "2026-05-30",
    preferredTime: "10:00 AM - 12:00 PM",
    address: "Hanuman Mandir Road, Sultanpur",
    status: "Assigned",
    createdAt: new Date().toISOString(),
  },
  {
    id: "B-102",
    customerName: "Sushma Gupta",
    phone: "+91 9450001234",
    serviceType: "Fan Repair",
    applianceModel: "Usha Swift Ceiling Fan",
    issueDescription: "Making strong humming noise but speed is extremely slow.",
    preferredDate: "2026-05-29",
    preferredTime: "02:00 PM - 04:00 PM",
    address: "Near Apna Bazar, Sultanpur",
    status: "Pending",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "B-103",
    customerName: "Lala Ji Gupta (Self Test)",
    phone: "+91 9919838625",
    serviceType: "Cooler Repair",
    applianceModel: "Symphony Air Cooler",
    issueDescription: "Pump not lifting water, motor runs fine.",
    preferredDate: "2026-05-30",
    preferredTime: "09:00 AM - 11:00 AM",
    address: "Shop No. 6, Apna Bazar, Gursandi, Sultanpur",
    status: "Completed",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  }
];

let services = [
  {
    id: "mixer",
    titleEn: "Mixer Repair",
    titleHi: "मिक्सी रिपेयरिंग",
    descEn: "Speedy blade replacement, coupler fix, armature winding, and complete motor repairs.",
    descHi: "ब्लेड बदलना, कपलर फिटिंग, मोटर वाइंडिंग और मोटर रिपेयरिंग की त्वरित सेवा।",
    priceRangeEn: "₹150 - ₹500",
    priceRangeHi: "₹150 - ₹500",
    durationEn: "30-60 mins",
    durationHi: "30-60 मिनट"
  },
  {
    id: "fan",
    titleEn: "Fan Repair",
    titleHi: "पंखा रिपेयरिंग",
    descEn: "Ceiling / table fan condenser replacement, winding, bearing grease, and noise fixing.",
    descHi: "सीलिंग/टेबल पंखा कंडेंसर बदलना, वाइंडिंग, बेयरिंग ग्रीसिंग और आवाज ठीक करना।",
    priceRangeEn: "₹100 - ₹350",
    priceRangeHi: "₹100 - ₹350",
    durationEn: "20-40 mins",
    durationHi: "20-40 मिनट"
  },
  {
    id: "press",
    titleEn: "Press / Iron Repair",
    titleHi: "प्रेस रिपेयर",
    descEn: "Thermostat calibration, power cord replacement, heating element repair, and short circuit resolution.",
    descHi: "थर्मोस्टेट सेटिंग, पावर कॉर्ड बदलना, हीटिंग एलिमेंट रिपेयर और शॉर्ट सर्किट ठीक करना।",
    priceRangeEn: "₹80 - ₹250",
    priceRangeHi: "₹80 - ₹250",
    durationEn: "15-30 mins",
    durationHi: "15-30 मिनट"
  },
  {
    id: "cooler",
    titleEn: "Cooler Repair",
    titleHi: "कूलर रिपेयर",
    descEn: "Submersible pump replacement, fan motor high-speed winding, swing louvers adjustment, and wiring.",
    descHi: "पंप मोटर बदलना, फैन मोटर वाइंडिंग, स्विंग सेटिंग और कंप्लीट वायरिंग रिपेयर।",
    priceRangeEn: "₹200 - ₹800",
    priceRangeHi: "₹200 - ₹800",
    durationEn: "45-90 mins",
    durationHi: "45-90 मिनट"
  },
  {
    id: "wiring",
    titleEn: "Wiring Services",
    titleHi: "वायरिंग सर्विस",
    descEn: "Home electrical troubleshooting, socket installation, lighting systems, and complete single room rewiring.",
    descHi: "घरेलू विद्युत खराबी खोजना, सॉकेट फिटिंग, लाइटिंग इंस्टॉलेशन और कंप्लीट बोर्ड रिपेयर।",
    priceRangeEn: "₹150 - ₹1200",
    priceRangeHi: "₹150 - ₹1200",
    durationEn: "1 - 3 hours",
    durationHi: "1 - 3 घंटे"
  },
  {
    id: "appliances",
    titleEn: "Electrical Appliance Repair",
    titleHi: "घरेलू उपकरण रिपेयर",
    descEn: "Complete diagnostics & repair for induction cooktops, geysers, electric kettles, and other smart devices.",
    descHi: "इंडक्शन कुकटॉप, गीजर, इलेक्ट्रिक केतली और अन्य सभी घरेलू उपकरणों का रिपेयरिंग काम।",
    priceRangeEn: "₹150 - ₹600",
    priceRangeHi: "₹150 - ₹600",
    durationEn: "30-90 mins",
    durationHi: "30-90 मिनट"
  }
];

// In-Memory store for customer reviews/guestbook
let reviews = [
  {
    id: "r-1",
    name: "Vijay Maurya",
    location: "Sultanpur",
    rating: 5,
    commentEn: "Lala Ji repaired my mixer within 30 minutes! High quality original parts used, reasonable rates.",
    commentHi: "लालजी ने मेरी मिक्सी मात्र 30 मिनट में ठीक कर दी! असली सामान डाला और वाजिब दाम लिया।",
    date: "2026-05-24"
  },
  {
    id: "r-2",
    name: "Rajesh Soni",
    location: "Gursandi",
    rating: 5,
    commentEn: "Excellent service. The ceiling fan is working super fast now with no noise. Best local shop in Sultanpur.",
    commentHi: "शानदार काम। सीलिंग पंखा अब बहुत तेज चल रहा है और कोई आवाज नहीं है। सुल्तानपुर की सबसे बेहतरीन दुकान।",
    date: "2026-05-27"
  },
  {
    id: "r-3",
    name: "Sunita Devi",
    location: "Apna Bazar",
    rating: 5,
    commentEn: "Very reliable press repair, heating problem got fixed in just 100 Rs. Extremely satisfied with Lala Ji Gupta's behavior.",
    commentHi: "बहुत ही भरोसेमंद काम, प्रेस की हीटिंग प्रॉब्लम मात्र 100 रुपये में ठीक हो गई। गुप्ता जी के व्यवहार से बेहद खुश हूँ।",
    date: "2026-05-28"
  }
];

// Lazy initialize Gemini client safely
let geminiClientCache: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (geminiClientCache) return geminiClientCache;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("GEMINI_API_KEY environment variable is not configured or configured with dummy value.");
    return null;
  }
  try {
    geminiClientCache = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    return geminiClientCache;
  } catch (err) {
    console.error("Failed to initialize GoogleGenAI client:", err);
    return null;
  }
}

// Fallback logic for diagnostics in case Gemini is not active
function getFallbackDiagnostic(applianceType: string, lang: string) {
  const isHi = lang === "hi";
  const type = (applianceType || "").toLowerCase();

  if (type.includes("mixer") || type.includes("grinder") || type.includes("मिक्सी")) {
    return {
      symptom: isHi ? "मिक्सी/ग्राइंडर की विसंगतियाँ" : "Mixer Grinder Diagnostics",
      causes: [
        isHi ? "मोटर कार्बन ब्रश घिस जाना (सबसे आम कारण)" : "Motor carbon brushes worn out (Most common)",
        isHi ? "ओवरलोड प्रोटेक्टर बटन ट्रिप हो जाना" : "Overload protection switch tripped due to heavy load",
        isHi ? "ब्लेड कपलर या रोटर गियर जाम होना" : "Coupler broken or jammed blade bearing assembly",
      ],
      estimatedCost: "₹120 - ₹280",
      remedy: isHi
        ? "कृपया मिक्सी के नीचे लगा लाल/काले रंग का रीसेट स्विच दबाएं। यदि फिर भी न चले तो कार्बन ब्रश बदलना होगा। कृपया लालजी गुप्ता (रामा इलेक्ट्रिक वर्क्स) से रिपेयर बुक करें।"
        : "Try pressing the red overload reset switch at the bottom. If the motor still sparks or doesn't start, the carbon brushes or coupler needs replacement. Feel free to book an appointment!",
    };
  }

  if (type.includes("fan") || type.includes("पंखा") || type.includes("ceiling")) {
    return {
      symptom: isHi ? "पंखे की धीमी गति या हमिंग आवाज" : "Ceiling Fan Low Speed / Humming Noise",
      causes: [
        isHi ? "कंडेंसर (कैपेसिटर) का कमजोर या खराब होना" : "Weak or faulty capacitor (condenser)",
        isHi ? "वाइंडिंग में शॉर्ट सर्किट या जल जाना" : "Stator coil winding partial short or burn out",
        isHi ? "असर (बेयरिंग) का सूख जाना या जाम होना" : "Dry bearings requiring greasing or replacement",
      ],
      estimatedCost: "₹100 - ₹350",
      remedy: isHi
        ? "यदि पंखा धीरे चल रहा है, तो 2.5 mfd कैपेसिटर नया लगवाएं। यदि हाथ से घुमाने पर पंखा हिलता है पर चलता नहीं, तो कैपेसिटर या वाइंडिंग ठीक करनी होगी। रामा इलेक्ट्रिक वर्क्स तुरंत ही आपके घर आकर या दुकान पर इसे ठीक कर सकते हैं!"
        : "Replacing the condenser (2.5mfd capacitor) solves 90% of low-speed issues. If it hums but does not spin unless pushed, the stator coil or bearing needs immediate attention.",
    };
  }

  if (type.includes("press") || type.includes("iron") || type.includes("प्रेस")) {
    return {
      symptom: isHi ? "स्त्री/प्रेस का गर्म न होना या ज्यादा गर्म होना" : "Electric Iron Heating Faults",
      causes: [
        isHi ? "थर्मोस्टेट स्विच का खराब होना या चिपकना" : "Faulty thermostat contacts (stuck or oxidized)",
        isHi ? "हीटिंग एलिमेंट (तत्व) का कट जाना" : "Burnt heating element core coil",
        isHi ? "पावर रेज़िस्टेंट केबल में शॉर्ट सर्किट" : "Internal wire breakage inside the heavy-duty power cord",
      ],
      estimatedCost: "₹80 - ₹220",
      remedy: isHi
        ? "प्रेस का पावर इंडिकेटर न जलने पर थर्मोस्टेट या कॉर्ड खराब हो सकती है। बिजली का झटका न लगे इसके लिए घर पर न खोलें। मात्र ₹80 में लालजी गुप्ता जी इसे दुरुस्त कर देंगे।"
        : "Unplug immediately to avoid shocks. A faulty thermostat or element is the common culprit. Book we'll quickly perform professional safely testing and repair at our Gursandi studio.",
    };
  }

  // General fallback
  return {
    symptom: isHi ? "घरेलू इलेक्ट्रॉनिक उपकरण समस्या" : "General Electronic Appliance Issue",
    causes: [
      isHi ? "आंतरिक बिजली के तार का कट जाना" : "Internal broken wire connection or faulty power cord",
      isHi ? "फ्यूज या सुरक्षा पुर्जा का खराब होना" : "Blown thermal fuse or safety fuse",
      isHi ? "मॉइस्चर या धूल मिट्टी का जमना" : "High moisture, carbon deposit, or dust accumulation within contacts",
    ],
    estimatedCost: "₹100 - ₹450",
    remedy: isHi
      ? "उपकरण को बिजली बोर्ड से हटा दें। रामा इलेक्ट्रिक वर्क्स (Apna Bazar, Sultanpur) पर ओरिजिनल तांबे के पुर्जे और लालजी गुप्ता के 15+ साल के अनुभव से बेहतरीन सर्विस पाएं।"
      : "For safety, avoid self-diagnosing live appliances. Bring it to Rama Electric Works at Apna Bazar Gursandi, Sultanpur for guaranteed genuine copper core rewinding.",
  };
}

// ----------------------------------------
// API ENDPOINTS
// ----------------------------------------

// Get Bookings
app.get("/api/bookings", (req, res) => {
  res.json(bookings);
});

// Create Bookings
app.post("/api/bookings", (req, res) => {
  const { customerName, phone, serviceType, applianceModel, issueDescription, preferredDate, preferredTime, address } = req.body;

  if (!customerName || !phone || !serviceType) {
    return res.status(400).json({ error: "Booking requires customer name, phone number, and appliance type." });
  }

  const newBooking = {
    id: `B-${100 + bookings.length + 1}`,
    customerName,
    phone,
    serviceType,
    applianceModel: applianceModel || "Not specified",
    issueDescription: issueDescription || "No specific details provided",
    preferredDate: preferredDate || new Date().toISOString().split("T")[0],
    preferredTime: preferredTime || "Flexible Working Hours",
    address: address || "Sultanpur Region",
    status: "Pending",
    createdAt: new Date().toISOString(),
  };

  bookings.unshift(newBooking);
  res.status(201).json({ message: "Succesfully booked appointment", booking: newBooking });
});

// Update Booking Status (Admin Access)
app.patch("/api/bookings/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const booking = bookings.find((b) => b.id === id);
  if (!booking) {
    return res.status(404).json({ error: "Booking not found." });
  }

  if (status) {
    booking.status = status;
  }

  res.json({ message: "Booking updated successfully", booking });
});

// Delete Booking
app.delete("/api/bookings/:id", (req, res) => {
  const { id } = req.params;
  const idx = bookings.findIndex((b) => b.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: "Booking not found." });
  }
  bookings.splice(idx, 1);
  res.json({ message: "Booking removed successfully" });
});

// Get Services list
app.get("/api/services", (req, res) => {
  res.json(services);
});

// Update Services (Dynamic Service Editor)
app.put("/api/services", (req, res) => {
  const updatedServices = req.body;
  if (!Array.isArray(updatedServices) || updatedServices.length === 0) {
    return res.status(400).json({ error: "Invalid services payload format." });
  }
  services = updatedServices;
  res.json({ message: "Services database updated successfully", services });
});

// Get Guestbook Reviews
app.get("/api/reviews", (req, res) => {
  res.json(reviews);
});

// Add Review 
app.post("/api/reviews", (req, res) => {
  const { name, rating, commentEn, commentHi, location } = req.body;
  if (!name || !rating) {
    return res.status(400).json({ error: "Review requires author name and rating value." });
  }

  const newReview = {
    id: `r-${reviews.length + 1}`,
    name,
    location: location || "Sultanpur",
    rating: Number(rating),
    commentEn: commentEn || "No review written.",
    commentHi: commentHi || commentEn || "कोई समीक्षा नहीं लिखी गई।",
    date: new Date().toISOString().split("T")[0],
  };

  reviews.unshift(newReview);
  res.status(201).json({ message: "Review posted successfully", review: newReview });
});


// Gemini AI Smart Diagnostics Endpoint
app.post("/api/diagnose", async (req, res) => {
  const { applianceType, issueDescription, lang } = req.body;
  const targetLang = lang === "hi" ? "Hindi (हिंदी)" : "English (अंग्रेज़ी)";
  const isHi = lang === "hi";

  if (!applianceType || !issueDescription) {
    return res.status(400).json({ error: "Please enter appliance category and symptoms" });
  }

  const client = getGeminiClient();

  if (!client) {
    // If Gemini is not set up, provide a helpful rich local diagnostic
    console.log("Using Local Diagnostic Fallback for", applianceType);
    const mockDiagnostics = getFallbackDiagnostic(applianceType, lang || "en");
    return res.json({
      success: true,
      source: "local-diagnostics",
      diagnostics: mockDiagnostics,
    });
  }

  try {
    const prompt = `
      You are Lala Ji Gupta, an expert Indian electrical appliance technician with 15+ years of experience in Sultanpur, UP. 
      You run "Rama Electric Works (रामा इलेक्ट्रिक वर्क्स)" at Shop No. 6, Apna Bazar, Gursandi, Sultanpur.
      
      Diagnose the following customer appliance issue:
      - Appliance Type: ${applianceType}
      - Customer's Symptom Description: ${issueDescription}
      
      Format your response in a strict structured JSON matching this schema:
      {
        "symptom": "A professional name for this malfunction in ${targetLang}",
        "causes": ["List of 2-3 likely root causes in ${targetLang}"],
        "estimatedCost": "Approx repair charges range in Indian Rupees (e.g. ₹150 - ₹250)",
        "remedy": "A friendly local Indian shop advisory in ${targetLang} telling what they can check (such as overload switches, plugs) and inviting them to book an appointment with Rama Electric Works. Address them warmly in Indian style (using Aap/Ji)."
      }
      
      Always speak warmly like a welcoming local shopkeeper who is deeply honest and values customer trust. Return ONLY the raw JSON block. No markdown envelopes outside the JSON.
    `;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const textOutput = response.text || "";
    try {
      const parsedDiagnostics = JSON.parse(textOutput.trim());
      return res.json({
        success: true,
        source: "gemini-ai-sultanpur",
        diagnostics: parsedDiagnostics,
      });
    } catch (jsonErr) {
      console.error("Failed to parse Gemini JSON output structure:", textOutput, jsonErr);
      // fallback to cleaner extraction
      const mockResult = getFallbackDiagnostic(applianceType, lang || "en");
      return res.json({
        success: true,
        source: "hybrid-diagnostics-fallback",
        diagnostics: {
          symptom: isHi ? `डिटेक्टेड: ${applianceType} समस्या` : `Detected: ${applianceType} Issue`,
          causes: [
            isHi ? "बिजली ग्रिड या प्लग में स्पार्क" : "Loose contact inside socket/cable",
            isHi ? "कैपेसिटर अथवा कॉल वाइंडिंग दोष" : "Internal capacitor or coil winding burnout",
          ],
          estimatedCost: "₹150 - ₹400",
          remedy: isHi 
            ? "नमस्ते! कृपया उपकरण का स्विच तुरंत बंद करें। आप इस फॉर्म के द्वारा तुरंत अपॉइंटमेंट बुक कर सकते हैं या दुकान पर ला सकते हैं। सुल्तानपुर में उचित और पक्का काम मिलेगा!" 
            : "Namaste! Please unplug the device for safety. Feel free to book a priority home visit or drop by Shop 6 Apna Bazar, and I will fix it with high-grade copper spares.",
        }
      });
    }
  } catch (apiErr) {
    console.error("Gemini API call failed:", apiErr);
    const mockResult = getFallbackDiagnostic(applianceType, lang || "en");
    return res.json({
      success: true,
      source: "api-error-local-fallback",
      diagnostics: mockResult,
    });
  }
});

// ----------------------------------------
// WEB/VITE MIDDLEWARE ROUTING
// ----------------------------------------

async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Rama Electric Works Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer().catch((e) => {
  console.error("Failed to bootstrap Rama Electric Works dev/prod full-stack bundle:", e);
});
