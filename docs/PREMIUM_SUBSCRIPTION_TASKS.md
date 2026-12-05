# Arogio Premium & Subscription Implementation Plan

Goal: Transform Arogio into a subscription-ready Indian family health app (**Free**, **Arogio Plus**, **Arogio Family**) compliant with Google Play Billing.

---

## Phase 1: Subscription & Entitlements Foundation (Backend + Mobile)
- [ ] **1.1 Backend Subscriptions Schema & Migration (`arogio_health_backend`)**
  - Add `subscription_plans` and `user_subscriptions` tables (`planId`: `'free' | 'plus' | 'family'`, `status`: `'active' | 'grace' | 'expired' | 'cancelled'`, `store`: `'google_play' | 'apple'`, `purchaseToken`, `expiresAt`, `familyId`).
  - Add `GET /api/v1/subscriptions/me` (returns active plan, entitlements, and family-inherited coverage if covered by an `Arogio Family` admin) and `POST /api/v1/subscriptions/verify-google` (server-side receipt verification).
- [ ] **1.2 Entitlement Guard & Feature Limits**
  - Enforce clean server-side & client-side limits:
    - Free: max **5 active medicines**, max **2 family members**, limited daily **Jeeva AI** messages, starter Yoga/Meditation.
    - Plus: unlimited medicines, refill alerts, Doctor PDF export, Jeeva AI Voice + Lab Report Explainer, full Yoga/Audio programs.
    - Family: all Plus features shared across up to **6 family members** + Caregiver Missed-Dose Alerts + Family SOS.
- [ ] **1.3 Mobile Google Play Billing + Paywall UI (`arogio-health-app`)**
  - Integrate Google Play Billing (`react-native-iap` or RevenueCat SDK) in `src/features/subscriptions/`.
  - Build a simple, bilingual (Hindi + English), senior-friendly **Arogio Plus / Family Paywall** screen (`UpgradeScreen.tsx`) with clear comparison cards, monthly/annual toggle, and **Restore Purchases**.

---

## Phase 2: Hero Family USPs (Caregiver Peace-of-Mind)
- [ ] **2.1 Automated Missed-Dose Caregiver Alerts**
  - Backend: Store device push tokens (`push_tokens` table, Expo Push / FCM) and add a scheduled check for doses `pending` 30+ minutes past their IST schedule.
  - Send push notifications (and optional SMS/call webhook) to family `admin` / consenting caregivers when an elderly member misses a dose.
- [ ] **2.2 Weekly Family Health Digest**
  - Backend: `GET /api/v1/families/weekly-digest` computing 7-day medicine adherence %, average daily steps, and water goal days per consenting member.
  - Mobile: Render a visual, color-coded **Weekly Family Report** card inside `FamilyScreen.tsx`.
- [ ] **2.3 Family SOS + Live Location Alert**
  - Mobile + Backend: Add a 1-tap **Alert Family SOS** button on the Emergency screen that shares current GPS coordinates + blood group + active medicines with all accepted family members via push notification.

---

## Phase 3: Jeeva AI Plus (Prescription Scan, Lab Reports & Voice)
- [ ] **3.1 Voice-First Jeeva AI (Hindi & English)**
  - Mobile: Add **Hold-to-Speak / Tap-to-Speak** mic input and **Read Aloud (TTS)** button on every Jeeva AI response so elderly users don't have to type or read small text.
- [ ] **3.2 Scan Prescription -> Auto-Fill Medicine Schedule**
  - Backend + Mobile: Upload prescription photo to a protected endpoint; extract medicine names, dosages, and timings into a confirmation screen that saves directly into `personal-wellness` medicine reminders.
- [ ] **3.3 Lab Report Explainer (Hindi + English)**
  - Backend + Mobile: Upload a blood test / diagnostic PDF or image; return a plain-language summary explaining key markers (e.g., HbA1c, TSH, Hemoglobin) in Hindi & English with clear *"Questions to ask your doctor"* (no clinical diagnosis claims).

---

## Phase 4: Smart Medicine Safety & Doctor PDF Export
- [ ] **4.1 Low-Stock & Auto-Refill Alerts**
  - Mobile + Backend: Surface remaining `stock` and `lowStockThreshold` (already in `personal-wellness-settings.schema.ts`) in the medicine form and trigger a **Refill Needed** alert to both the user and family caregiver 5 days before running out.
- [ ] **4.2 Doctor-Ready Health Summary PDF**
  - Mobile (`expo-print` + `expo-sharing`, already installed): Generate a clean 1-page **Health Summary PDF** (Name, Age, Blood Group, Allergies, Current Medicines + 30-day adherence, Recent Activity/Vitals) ready to share on WhatsApp before a clinic visit.
- [ ] **4.3 Food-Timing & Basic Medicine Safety Tips**
  - Highlight before-food / after-food and interaction notes clearly on the Medicine Alarm and Medicine Detail cards.

---

## Phase 5: Premium Yoga, Pranayama & Offline Audio Library
- [ ] **5.1 Structured 7-Day & 21-Day Programs**
  - Group Yoga & Pranayama into goal-based programs (*Senior Chair Yoga*, *BP & Stress Relief*, *Better Sleep Yoga Nidra*, *Kids Focus & Breathing*).
- [ ] **5.2 Spoken Hindi & English Audio + Offline Download**
  - Add downloadable Indian ambient music tracks (Om chanting, Flute, Tanpura, Singing Bowls) and voice-guided sessions cached locally via `expo-file-system`.

---

## Phase 6: Play Store Billing & Compliance Verification
- [ ] **6.1 Google Play Console Subscription Setup**
  - Create `arogio_plus_monthly`, `arogio_plus_yearly`, `arogio_family_monthly`, `arogio_family_yearly` products in Play Console with 7-day free trial.
- [ ] **6.2 Real-Device Billing & Family Entitlement QA**
  - Test sandbox purchases, subscription renewal/cancellation, restore purchases, and family-member entitlement inheritance on physical Android devices.
