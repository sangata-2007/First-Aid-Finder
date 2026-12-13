# 🚑 RapidAid — Bystander First-Aid & Nearest Trauma/Blood Resource Finder

An offline-capable, mobile-first Progressive Web App (PWA) designed to guide bystanders through life-saving emergency protocols while locating the nearest trauma centers and blood banks via GPS.

## ✨ Features
- **Offline First-Aid Protocols:** Step-by-step instructions for Adult CPR, Severe Bleeding, Choking, and Thermal Burns cached locally via a Service Worker (`sw.js`).
- **Built-in 110 BPM CPR Metronome:** Uses the Web Audio API to provide an audio and visual beat guide for chest compressions without external audio files.
- **GPS Trauma & Blood Locator:** Uses the Haversine formula to compute real-time distances to nearby facilities and filters by facility type (`Trauma Center` / `Blood Bank`) and blood group (`O-`, `A+`, etc.).
- **One-Tap Emergency Calling & Navigation:** Direct `tel:` links for emergency services and instant Google Maps routing.

## 📁 Project Structure
```text
first-aid-finder/
├── index.html                  # Home screen with instant emergency shortcuts
├── first-aid.html              # Step-by-step guide & 110 BPM CPR metronome
├── finder.html                 # GPS-sorted trauma center & blood bank locator
├── sw.js                       # Service Worker for offline caching
├── manifest.json               # PWA manifest for "Add to Home Screen"
├── css/
│   └── style.css               # High-contrast, large-touch-target UI styling
├── js/
│   ├── app.js                  # Service Worker registration
│   ├── first-aid.js            # Step controller & Web Audio CPR beat generator
│   └── finder.js               # Haversine distance math, filters, & GPS logic
├── data/
│   ├── first-aid-data.json     # Structured offline emergency protocols
│   └── resources-data.json     # Local trauma centers & blood bank coordinates
└── tests/
    └── finder.test.js          # Unit tests for distance and filtering logic
```

## 👨‍💻 Author
**Sangata Mukherjee**  
B.Tech in Computer Science and Engineering  
Government College of Engineering and Leather Technology, Kolkata
