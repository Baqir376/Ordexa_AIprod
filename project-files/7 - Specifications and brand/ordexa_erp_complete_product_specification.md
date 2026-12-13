# ORDEXA ERP
**AI-Enabled Wholesale & Distribution Management System**  
*Comprehensive Product Specification, Market Study, Granular Functional Architecture, UI/UX Blueprints & Discover-Phase Deliverables*

* **Reference Document:** `Ordexa_ERP_Product_Specification_and_Discover_Deliverables.docx`
* **Feature Baseline Reference:** `4m ERP Packages 2025 (1).pdf` (4M Technologies DMS Packages)
* **Target Market:** Pakistan First (Pharmaceutical/Medicine & FMCG Wholesale Distribution)
* **Product Strategy:** Buildable MVP Core with Integrated AI WhatsApp Order Desk, scaling into Full 4M Advance+ Parity.

---

## 1. Executive Summary & Product Vision

### 1.1 Product Vision
**Ordexa ERP** (formerly conceptualized as *Ordexa Zero*) is a modern, cloud-first Enterprise Resource Planning (ERP) and Distribution Management System (DMS) built specifically for small and medium-sized wholesale distributors in Pakistan. It bridges the gap between informal customer communication and strict enterprise record-keeping.

Wholesale retail shops (medical stores, kiryana merchants, general traders) overwhelmingly prefer ordering via informal WhatsApp messages in Urdu script, Roman Urdu, English, or voice/shorthand notes. Traditional ERPs force distributors to hire data-entry operators who sit all day reading WhatsApp messages on a phone and manually typing them into legacy desktop software. 

**Ordexa ERP eliminates this bottleneck.** It combines a rock-solid, traditional wholesale ERP foundation (modeled directly on the **4M Technologies DMS Packages**) with an intelligent **AI Order Desk**. When a retailer sends an order on WhatsApp, Ordexa captures it, marks the order inside the application as **"Order via WhatsApp"**, maps the conversational text to exact medicine/product SKUs, checks live batch stock, expiry dates, and the retail shop's credit limit, and places a **Draft Invoice** directly into the operator’s queue for one-click verification and posting.

### 1.2 Core Architectural Rule (The "Safe AI" Mandate)
> **AI interprets intent; the deterministic ERP engine enforces the rules.**  
> The AI layer has zero authority to invent a product, guess a price, bypass a credit limit, allocate an expired medicine batch, or write directly to the financial ledger. Every WhatsApp order enters the system strictly as an editable **Draft** requiring human verification before atomic database posting.

---

## 2. Deep-Dive Market Study: How Existing ERPs Work & Where They Fail

### 2.1 The Reality of Wholesale Ordering in Pakistan
In a typical medicine or FMCG distribution house in Lahore, Karachi, Islamabad, or Rawalpindi:
1. A retail chemist or shopkeeper sends a message at 10:00 AM: *"Salam, 3 dabbay Panadol Extra, 10 strip Augmentin 625mg, aur 2 carton ORS bhej dena. Bill pichlay khatey mein daal do."*
2. The distributor’s KPO (Key Punch Operator) reads the phone screen.
3. The KPO searches for the shop's account in their ERP, checks if their credit limit (*khata*) is already maxed out, searches for each medicine, checks which batch is expiring soonest (FEFO), checks if a trade bonus scheme (e.g., $10 + 1$ free) applies, and manually generates a bill.
4. During peak hours (10:00 AM – 2:00 PM), a distributor receives 150–400 such messages. Manual typing causes delayed dispatches, wrong pack sizes shipped, credit limit leaks, and high staff costs.

### 2.2 Detailed Analysis of Existing ERP Players & Their Mechanics

#### A. 4M Technologies (4M ERP / DMS Packages 2025) — *Our Feature Baseline*
* **How They Do Things:** 4M Technologies is a well-established local DMS/ERP provider in Pakistan offering three tiers: **Basic** (PKR 100k license), **Advance** (PKR 350k license), and **Advance+ (PLUS)** (PKR 600k license). Their system is heavily optimized for local distribution practices—handling salesman booking apps, FBR tax file generation, vendor bonus claims, expiry intimations, and cheque management.
* **How They Handle WhatsApp & Orders:** In their Basic tier, orders are punched manually. In Advance/Advance+, orders come in via an Android Salesman Booking App (where a field booker visits the shop and taps buttons on a form) or SMS Booking. Their WhatsApp features (#30 *Manual Message Sending by Web/WhatsApp* and #32 *WhatsApp Messages to Customers/Other*) are strictly **outbound notification tools**—used to send a PDF invoice or ledger balance *out* to a customer after the KPO has already done all the manual work.
* **The Gap:** 4M ERP cannot read an incoming unstructured WhatsApp chat from a shopkeeper and turn it into a draft bill.

#### B. PakERP
* **How They Do Things:** Cloud-based trading and distribution software in Pakistan covering sales, purchases, multi-location stock, customer credit status, and basic accounting ledgers.
* **How They Handle WhatsApp:** Like 4M, PakERP treats WhatsApp as a digital printer. Once an invoice or ledger report is generated manually, the user clicks "Share on WhatsApp" to send a message or PDF link to the customer.
* **The Gap:** Zero inbound order parsing or natural-language catalogue matching.

#### C. NavoBook
* **How They Do Things:** Tailored for Pakistani distributors with strong focus on route/van sales, batch/expiry tracking for pharma, multi-warehouse stock, and FBR digital invoicing integration.
* **How They Handle Orders:** Relies on desktop data entry by KPOs or structured mobile app inputs by field order-bookers.
* **The Gap:** When retailers bypass the salesman and text the distributor directly on WhatsApp for urgent replenishment, the staff must still punch every line manually.

#### D. Odoo (Global Competitor Benchmark)
* **How They Do Things:** Modular open-core ERP used by over 1,100+ visible businesses in Pakistan. Connects Sales, Inventory, Purchase, and Accounting seamlessly.
* **How They Handle WhatsApp:** Odoo 17+ connects directly to the official Meta WhatsApp Business Platform API. Users can chat with customers inside Odoo's Discuss module and send templates (quotations, invoices).
* **The Gap:** Out of the box, Odoo does not have a specialized Urdu/Roman Urdu AI extraction pipeline that maps colloquial medicine nicknames (*"Augmentin char so pachas"*, *"Panadol patta"*) to multi-unit ERP SKUs with FEFO batch allocation and credit-limit gating. Implementing this in Odoo requires expensive custom development.

#### E. The Unofficial Competitor: WhatsApp + Excel / Khata Registers
* **How They Do Things:** Small wholesalers read WhatsApp, write bills in a carbon-copy pad or Excel sheet, and update a separate register for credit.
* **The Gap:** Massive stock theft, expired medicines sitting on shelves unnoticed, uncollected receivables, and zero audit trail.

### 2.3 Comparative Feature & Workflow Matrix

| Capability | 4M ERP (Advance+) | PakERP / NavoBook | Odoo Standard | **Ordexa ERP (Proposed)** |
| :--- | :--- | :--- | :--- | :--- |
| **Core Sales, Purchase, Inventory, Ledgers** | Yes (Full Local DMS) | Yes | Yes | **Yes (Built on 4M Baseline)** |
| **Batch & Expiry Intimation (FEFO)** | Yes (Module #24) | Yes (NavoBook) | Yes | **Yes (Core MVP for Medicine/FMCG)** |
| **Outbound WhatsApp Invoices/Alerts** | Yes (Modules #30, #32) | Yes | Yes | **Yes** |
| **Inbound WhatsApp Order Reading** | No (Manual KPO entry) | No | Chat view only | **Yes (AI Order Desk)** |
| **Urdu & Roman Urdu Shorthand Parsing** | No | No | No | **Yes (Domain-Tuned LLM Pipeline)** |
| **"Order via WhatsApp" Source Tagging** | No | No | Manual tag | **Automatic Badge & Filter in Invoices** |
| **Side-by-Side Chat + Editable Draft Invoice** | No | No | No | **Yes (Split-Screen Workbench)** |

---

## 3. Comprehensive ERP Functionalities (The 33-Module 4M ERP Baseline + Ordexa AI)

To ensure Ordexa ERP is a complete, commercially viable wholesale system, we map every single module from the **4M Technologies DMS Packages (Basic, Advance, Advance+)** and define exactly how it functions inside Ordexa, alongside our Phased Release Strategy (**Phase 1: Buildable MVP**, **Phase 2: Advance Commercial**, **Phase 3: Enterprise Advance+**).

---

### 3.1 Master / Setup & System Administration (4M Modules #1, #19, #31, #33)
*Phase 1 MVP Core*

1. **Company & Branch Setup:**
   * Configure business name, NTN/STRN numbers, drug sale license numbers (essential for medicine invoices), warehouse locations, invoice footer terms, and currency formatting (`PKR`).
2. **Product / Medicine Master Catalogue:**
   * **Fields:** SKU Code, Brand Name (e.g., *Panadol 500mg*), Generic/Salt Name (e.g., *Paracetamol* — critical for medicine search and substitutes), Manufacturer/Company (e.g., *GSK*, *Getz*, *Abbott*), Category (Tablet, Syrup, Injection, Consumer), Packing String (e.g., `1x20x10`), Unit Hierarchy (Box/Pack, Strip/Blister, Carton/Master Pack), Trade Price (TP), Retail Price (MRP), Purchase Price, Sales Tax %, and Minimum Stock Reorder Level.
   * **Ordexa AI Extension — Alias Dictionary:** Each SKU holds an array of **Urdu, Roman Urdu, and Shorthand Aliases** (e.g., `["panadol sada", "pndol", "پیناڈول", "panadol tab"]`). Whenever an operator manually corrects an AI match on an invoice, Ordexa asks: *"Save 'pndol' as a permanent alias for Panadol 500mg?"*
3. **Retail Shop (Customer) Master:**
   * **Fields:** Shop Code, Shop Name (e.g., *Al-Shifa Medical Store*), Owner Name, Primary WhatsApp Number (used by the system to auto-identify who sent a WhatsApp order), Secondary Phone, Area/Territory/Route (e.g., *Blue Area*, *Saddar*), Drug License Number & Expiry Date, FBR Status (Active/Non-Active Taxpayer for withholding tax calculation), Credit Limit (`PKR`), Credit Days Allowed (e.g., 15 days), and Opening Balance.
4. **Supplier / Vendor Master:**
   * Manufacturer/Importer details, payment terms, claim receivable ledger, and contact profiles.
5. **Role-Based Access Control (RBAC) & Security:**
   * Granular permissions for **Owner/Admin**, **Branch Manager**, **KPO / Order Desk Operator**, **Accountant**, and **Warehouse Keeper**.
6. **Auto Backup & Cloud Architecture (#19, #31, #33):**
   * Automated daily encrypted database snapshots stored both on local network drives and cloud storage (Google Drive / S3), with centralized IP/Web access so owners can monitor the business from home.

---

### 3.2 Sales, Invoicing & Credit Control (4M Modules #2, #11, #17)
*Phase 1 MVP Core*

1. **Multi-Origin Order Intake:**
   * Orders can be created inside Ordexa from three distinct origins, each clearly badged in the UI:
     * `MANUAL` — Typed directly by a KPO at the counter or over a phone call.
     * `WHATSAPP_AI` — Automatically drafted from an incoming WhatsApp message via the Ordexa AI pipeline.
     * `SALESMAN_APP` — Synced from field bookers (Phase 2).
2. **Dynamic Line-Item Calculation & Bonus Schemes (#17):**
   * Supports standard wholesale trade structures: **Quantity + Bonus/Free Units** (e.g., buy 10 boxes, get 1 box free; the 11th box deducts from stock at zero price), **Flat Percentage Discount**, **Special Net Rate**, and **FBR GST / Advance Tax** calculation based on the customer's Active/Non-Active FBR status.
3. **Credit Invoice Management (#11):**
   * Real-time credit gatekeeper. Before any draft order (manual or WhatsApp) can be converted into a Posted Invoice, the system calculates:
     $$\text{Projected Exposure} = \text{Current Ledger Balance} + \text{Current Draft Net Total}$$
   * It checks two rules:
     1. Does $\text{Projected Exposure} > \text{Customer Credit Limit}$?
     2. Does the shop have any unpaid invoice older than their $\text{Allowed Credit Days}$?
   * If either check triggers, the invoice is flagged **`CREDIT_HOLD`**. A standard KPO cannot post it; a Manager or Owner must either record a cash recovery first or click **"Authorize Credit Override"** (which logs their user ID and reason in the audit trail).
4. **Sales Returns & Credit Notes:**
   * Process returned medicines (damaged, near-expiry return, or order cancellation) linked directly to the original invoice number, restoring stock to the specific batch and crediting the shop’s ledger.

---

### 3.3 Inventory, Batch & Expiry Management (4M Modules #5, #9, #15, #24, #26, #29)
*Phase 1 MVP Core (Single Warehouse + Batch/Expiry) -> Phase 2 (Multi-Store Transfers)*

1. **Batch-Level Stock Ledger & FEFO Allocation:**
   * Unlike basic retail software that only counts total units, wholesale medicine/FMCG distribution requires **Batch-wise Inventory**.
   * A single medicine (*Augmentin 625mg*) may have 3 active batches in the warehouse:
     * `Batch A102` — Expiry: `Nov 2026` — Qty: `45 Boxes`
     * `Batch B409` — Expiry: `May 2027` — Qty: `200 Boxes`
   * **FEFO Rule (First-Expiry, First-Out):** When an order (manual or WhatsApp draft) requests 60 boxes of Augmentin, Ordexa automatically allocates 45 boxes from `Batch A102` (expiring sooner) and 15 boxes from `Batch B409`, showing both batch lines on the invoice.
2. **Expiry Intimation System (#24):**
   * Configurable warning thresholds (e.g., **Red Alert:** expiring in $< 90$ days; **Amber Warning:** expiring in $< 180$ days).
   * Prevents the AI or KPO from accidentally billing an expired batch or a batch with less than the retailer's minimum acceptable shelf life (unless explicitly overridden as a short-expiry promotional sale).
3. **Hot Stocks & Velocity Tracking:**
   * Continuously calculates daily/weekly movement velocity per SKU to highlight **"Current Hot Stocks"** on the Main Dashboard so the owner never runs out of high-demand seasonal medicines (e.g., dengue/flu season spikes).
4. **Auto Purchase Reorder (#9):**
   * Compares current salable stock against the SKU’s minimum reorder threshold and average 7-day sales velocity, automatically generating a draft Purchase Order for the supplier when stock drops into the danger zone.
5. **Stock Transfer / Receiving & Store Transfer Notes (#15, #26):**
   * Manage stock movement between a main godown (warehouse) and a front dispatch counter or secondary branch, ensuring goods-in-transit are tracked until acknowledged.

---

### 3.4 Purchase & Vendor Claims Management (4M Modules #3, #17)
*Phase 1 MVP Core (Purchases) -> Phase 2 (Auto Vendor Claims)*

1. **Purchase Entry & Goods Receipt Note (GRN):**
   * Record supplier invoices with Batch Number, Manufacturing Date, Expiry Date, Purchase Rate, Trade Price, Retail Price, and Supplier Bonus received. Posting a GRN immediately updates batch stock and credits the Supplier Payable Ledger.
2. **Auto Vendor Claims — Bonus / Discount / Expiry (#17):**
   * When a distributor offers a promotional trade discount or bonus to retail shops on behalf of a pharmaceutical manufacturer, or collects near-expiry stock from the market to return to the manufacturer, Ordexa tracks these separately in a **Vendor Claim Ledger** so the distributor can recover the exact amount from the supplier.

---

### 3.5 Financial, Payables, Receivables & Cheque Management (4M Modules #4, #6, #7, #8, #10)
*Phase 1 MVP Core (Receivables/Payables/Cash) -> Phase 2 (Cheque Lifecycle & Full GL)*

1. **Receivable Module & Retail Shop Khata (#7):**
   * Every retail shop has a real-time running ledger: Opening Balance, Invoices Billed (Debit), Cash/Bank Payments Received (Credit), Sales Returns (Credit), and Net Outstanding Balance.
   * Bill-by-bill allocation: When a shop pays PKR 50,000, the accountant can allocate it against specific older invoices to clear their overdue aging status.
2. **Payable Module (#6):**
   * Tracks amounts owed to manufacturers/importers, scheduled payment due dates, and vendor claim deductions.
3. **Cheque Management Module (#8):**
   * Wholesale collection in Pakistan relies heavily on **Post-Dated Cheques (PDCs)**.
   * Tracks every cheque across states: `In Hand (Post-Dated)` $\rightarrow$ `Deposited in Bank` $\rightarrow$ `Cleared` OR `Bounced / Dishonored`.
   * Important safeguard: A post-dated cheque is displayed on the customer’s profile as *"Uncleared Cheque in Hand"*, so the manager knows the customer has given a cheque, even before the actual ledger balance decreases upon bank clearance.
4. **Expenses Module (#10):**
   * Daily petty cash and operational expenses (fuel for delivery vans, electricity, packing tape, staff tea, godown rent) categorized for daily cash-book reconciliation and net profit reporting.

---

### 3.6 Omnichannel Communication & AI Order Desk (4M Modules #12, #13, #16, #30, #32 + Ordexa AI)
*Phase 1 MVP Flagship Differentiator*

1. **Inbound WhatsApp-to-ERP Automation (Ordexa Core Innovation):**
   * Captures incoming customer orders from WhatsApp, identifies the retail shop by phone number, extracts items/quantities via AI, validates stock/credit, and creates a Draft Invoice tagged with the green **`WhatsApp Order`** badge.
2. **Outbound WhatsApp & SMS Notifications (#12, #16, #30, #32):**
   * Once a WhatsApp draft order is reviewed and approved by the operator, Ordexa automatically sends a structured confirmation message and PDF Invoice back to the retailer on WhatsApp:
     > *"Al-Shifa Medical Store, aap ka Order #INV-4092 approve ho gaya hai. Total Bill: PKR 24,500. Dispatch sham 4 bajay tak pohanch jaye ga."*
   * Also supports automated payment receipt confirmations, overdue balance reminders, and PTA-portal SMS fallback (#12, #13).

---

### 3.7 Tax, HR, Field Apps & Enterprise Modules (4M Modules #14, #18, #20–#23, #25, #27–#29)
*Phase 2 & Phase 3 Roadmap*

* **Tax Module & FBR Integration (#18, #22):** Auto-generates monthly sales tax annexure files for the FBR portal and updates customer Active Taxpayer List (ATL) status to apply the correct withholding/advance tax rate under Pakistani tax law (Section 236G/236H).
* **Payroll / HR & Employee Targets (#20, #25):** Manage base salaries, attendance, advances, and salesman recovery/sales commission targets.
* **Android Field Apps (#14, #27, #28, #29):** Dedicated mobile views for field order-bookers (SPOs), managers (Web E-Reporting #21), and warehouse expiry checkers.
* **Document Scanning (#23):** Attach photos of signed delivery challans (bilties), physical supplier bills, or customer drug licenses directly to ERP transactions.

---

## 4. Deep-Dive UI/UX Screen Specifications (For Prototyping & Frontend Build)

This section provides the exact screen-by-screen blueprint, layout structure, data tables, interactive states, and visual components required to build your Figma prototypes and React/Next.js frontend.

### 4.1 Global Design System & Visual Language
* **Layout Grid:** Desktop-first B2B web application (`1440px` reference viewport) with a collapsible left sidebar (`240px` expanded / `64px` icon-only) and a sticky top utility header (`56px` height).
* **Color Palette & Semantic Badges:**
  * **Primary Brand:** Deep Slate Blue (`#0F172A` sidebar) + Royal Indigo (`#2563EB` primary buttons).
  * **WhatsApp Origin Accent:** Emerald Green (`#10B981` badge background tint with `#065F46` text and WhatsApp icon) — used consistently across the entire app whenever an order or draft originated from WhatsApp.
  * **Warning / Needs Review:** Amber (`#F59E0B`) — used for AI confidence warnings, low stock, or near-expiry batches.
  * **Danger / Blocked:** Crimson (`#EF4444`) — used for Credit Limit Exceeded, Out of Stock, or Expired Batch.
* **Typography & Bilingual Support:**
  * Clean sans-serif (`Inter` or `Plus Jakarta Sans`) for English UI and numeric tables; `Noto Nastaliq Urdu` / `Noto Sans Arabic` fallback with automatic `dir="auto"` alignment inside WhatsApp chat preview boxes so Urdu script renders cleanly alongside LTR financial tables.

---

### 4.2 Screen 1: Main Executive Dashboard (`/dashboard`)
**Purpose:** The single-screen command center for the Distributor Owner and Operations Manager. As requested, it immediately surfaces **Current Hot Stocks (Medicines)**, **Sales performance**, **Active Customers/Receivables**, **Inventory Expiry/Shortage risks**, and the **Live WhatsApp Order Queue**.

#### Wireframe Layout Structure
```
+--------------------------------------------------------------------------------------------------+
| [Ordexa ERP Logo]   | Search SKU, Shop, or Invoice (Ctrl+K) |  [+ Paste WhatsApp Order] [Bell] [User] |
+---------------------+----------------------------------------------------------------------------+
| SIDEBAR             | MAIN DASHBOARD WORKSPACE                                                   |
|                     |                                                                            |
| * Dashboard (Active)| +-----------------+ +-----------------+ +-----------------+ +------------+ |
| * AI Order Desk (8) | | TODAY'S SALES   | | WHATSAPP DRAFTS | | RECEIVABLES     | | HOT STOCK  | |
| * Invoices & Orders | | PKR 482,500     | | 8 Pending       | | PKR 3.42M       | | ALERTS     | |
| * Retail Shops      | | +14% vs yest.   | | 3 Need Review   | | 12 Shops Overdue| | 5 Critical | |
| * Medicines / Stock | +-----------------+ +-----------------+ +-----------------+ +------------+ |
| * Purchases & GRN   |                                                                            |
| * Accounts & Cheques| +-------------------------------------------+ +--------------------------+ |
| * Expiry & Reorder  | | CURRENT HOT STOCKS (FAST-MOVING MEDICINES)| | LIVE WHATSAPP ORDER FEED | |
| * Reports & FBR     | | Filter: [Today v] [All Categories v]      | | [Auto-Sync Active]       | |
| * Settings          | |-------------------------------------------| |--------------------------| |
|                     | | Medicine       | Sold  | In Stock| Status | | [WA] Al-Shifa Medical    | |
|                     | | Panadol 500mg  | 420 Bx| 85 Bx   | LOW!   | | "Bhai 10 box augmentin.."| |
|                     | | Augmentin 625  | 190 Bx| 310 Bx  | Healthy| | -> 4 items | [Review ->] | |
|                     | | Brufen Syrup   | 155 Bt| 18 Bt   | CRIT!  | |--------------------------| |
|                     | | Flagyl 400mg   | 120 Bx| 240 Bx  | Healthy| | [WA] Madina Pharmacy     | |
|                     | | Rigix 10mg     | 95 Bx | 0 Bx    | OUT!   | | "Panadol 5 carton bhej.."| |
|                     | +-------------------------------------------+ | -> Credit Hold | [Open]  | |
|                     |                                               +--------------------------+ |
|                     | +-------------------------------------------+ +--------------------------+ |
|                     | | RETAIL SHOPS & CREDIT SNAPSHOT            | | EXPIRY & REORDER ALERTS  | |
|                     | | Top Buyers Today | Over-Limit Shops       | | * 4 Batches < 60d Expiry | |
|                     | | 1. City Medicos  | * Care Chemist (+45k)  | | * 9 SKUs Below Reorder   | |
|                     | | 2. Al-Shifa      | * National Med (+18k)  | | [Generate Auto-PO ->]    | |
|                     | +-------------------------------------------+ +--------------------------+ |
+---------------------+----------------------------------------------------------------------------+
```

#### Detailed Component Breakdown on the Main Dashboard:
1. **Top KPI Summary Ribbon (4 Cards):**
   * **Card 1 — Today's Sales & Invoices:** Shows total value of posted invoices today (`PKR 482,500`), total invoice count (`64 bills`), split cleanly between **WhatsApp Orders (`41`)** and **Manual Orders (`23`)**.
   * **Card 2 — WhatsApp Draft Queue:** Shows how many incoming WhatsApp orders are sitting in `Draft / Needs Review` state right now. Clicking this card jumps directly to the Invoice/Order Desk filtered to WhatsApp drafts.
   * **Card 3 — Customer Receivables (Market Udhaar):** Total outstanding balance across all retail shops, highlighting how many shops have crossed their credit limit or credit days.
   * **Card 4 — Medicine Stock & Expiry Health:** Count of fast-moving medicines that are critically low + count of batches expiring within 90 days.
2. **Primary Widget: "Current Hot Stocks & Medicine Velocity" Table:**
   * Specifically designed to answer the owner's #1 daily question: *"Which medicines are selling the fastest right now, and do we have enough stock to cover afternoon orders?"*
   * **Columns:**
     1. `Medicine / SKU Name` (with Pack Size & Company badge, e.g., *GSK*).
     2. `Units Sold Today` (plus a 7-day sparkline trend showing if demand is spiking).
     3. `Current Available Stock` (aggregated across active non-expired batches).
     4. `Days of Stock Left` (calculated as $\frac{\text{Current Stock}}{\text{Avg Daily Sales}}$).
     5. `Stock Status Badge`:
        * `HEALTHY` (Green: $>7$ days cover)
        * `HOT - REORDER SOON` (Amber: $<3$ days cover)
        * `CRITICAL SHORTAGE` (Red: $<1$ day cover or Out of Stock)
     6. `Quick Action`: **`[+ Add to Reorder PO]`** button right on the row.
3. **Right-Hand Widget: "Live WhatsApp Incoming Orders Feed":**
   * Displays the most recent WhatsApp messages received from retail shops.
   * Each card shows:
     * **Green WhatsApp Icon + Shop Name** (e.g., *Al-Shifa Medical Store - Saddar*)
     * **Raw Message Snippet:** *"Salam 10 box augmentin 625 aur 20 panadol..."*
     * **AI Parse Summary Badge:** `5 Items Matched` · `1 Needs Clarification` · `Est. PKR 18,400`
     * **Action Button:** **`[Open Draft Invoice]`** (takes the operator straight to that shop's editable draft in the Invoice Section).
4. **Bottom Left Widget: "Customer & Retail Shop Activity":**
   * Two switchable tabs:
     * **Tab A — Top Ordering Shops Today:** Shows which retail pharmacies have placed the largest orders today and their payment status.
     * **Tab B — Credit Limit & Overdue Watchlist:** Lists shops currently blocked or near their credit limit so the owner can instruct recovery staff.
5. **Bottom Right Widget: "Expiry Intimation & Auto-Reorder Alerts":**
   * Lists specific medicine batches expiring in $<30$, $<60$, and $<90$ days with batch numbers and quantities on hand, allowing the owner to launch a clearance discount or initiate a vendor expiry return claim.

---

### 4.3 Screen 2: Invoices & Retail Shop Orders Section (`/invoices`)
**Purpose:** You specifically requested that in the Invoice section, the user can view orders organized by each **Retail Shop**, clearly see if an order came **via WhatsApp**, open any **Draft received from WhatsApp**, and **manually edit** every detail (items, quantities, bonuses, discounts, batches) before finalizing the invoice.

#### Wireframe Layout Structure (Master-Detail Retail Shop & Invoice Workbench)
```
+----------------------------------------------------------------------------------------------------+
| INVOICES & RETAIL SHOP ORDERS                               [+ New Manual Invoice] [+ Paste WA Msg]|
| Filter Origin: [All (64)] [WhatsApp Orders (41)] [Manual (23)] | Status: [Drafts (8)] [Posted (56)]|
+------------------------------+---------------------------------------------------------------------+
| LEFT PANEL: RETAIL SHOPS     | RIGHT PANEL: ACTIVE INVOICE / EDITABLE WHATSAPP DRAFT WORKBENCH     |
| Search Shop: [Al-Shifa...  ] |                                                                     |
|------------------------------| HEADER: Al-Shifa Medical Store (Code: CUST-104 | Area: Blue Area)   |
| > Al-Shifa Medical Store     | Badge: [WA ORDER DRAFT #DRF-908]   Received: Today 11:14 AM         |
|   [2 WA Drafts] | Bal: 145k  | Credit Limit: PKR 200,000 | Current Bal: PKR 145,000 | Avail: 55,000|
|                              |---------------------------------------------------------------------|
|   - #DRF-908 [WA Draft] NOW  | COLLAPSIBLE WHATSAPP SOURCE BAR:                                    |
|   - #INV-881 [Posted] 19 Oct | Original Msg: "Bhai 10 dabbi Augmentin 625, 20 panadol extra aur    |
|   - #INV-840 [Posted] 15 Oct | 5 brufen syrup bhej dena jaldi"              [View Full Chat Modal] |
|------------------------------|---------------------------------------------------------------------|
| > Madina Pharmacy            | EDITABLE INVOICE LINE ITEMS GRID:                                   |
|   [1 Credit Hold] | Bal: 210k| # | Medicine / SKU       | Batch / Exp |Stock| Qty |Bonus|Rate|Total|
|------------------------------|---|----------------------|-------------|-----|-----|-----|----|-----|
| > City Medicos               | 1 | Augmentin 625mg Tab  | B409 (05/27)| 310 | [10]| [1] | 450|4,500|
|   [All Posted]  | Bal: 40k   |   | [AI Matched: 98%]    | [Change v]  |     |     |     |    |     |
|------------------------------|---|----------------------|-------------|-----|-----|-----|----|-----|
| > National Chemist           | 2 | [!] "panadol extra"  | --          | --  | [20]| [0] | -- |  -- |
|   [1 WA Draft]  | Bal: 12k   |   | [Select SKU Dropdown: Panadol Extra 100s OR 200s? v]      |     |
|                              |---|----------------------|-------------|-----|-----|-----|----|-----|
|                              | 3 | Brufen Syrup 120ml   | A19 (12/26) | 18  | [5] | [0] | 140| 700 |
|                              |   | [AI Matched: 96%]    | [FEFO Auto] |     |     |     |    |     |
|                              |---------------------------------------------------------------------|
|                              | [+ Add Medicine Line Manually]                                      |
|                              |---------------------------------------------------------------------|
|                              | Gross: PKR 5,200 | Discount: [0%] | Tax: PKR 0 | NET: PKR 5,200     |
|                              | [Save Edited Draft]   [Reject/Cancel]   [Approve & Post Invoice ->] |
+------------------------------+---------------------------------------------------------------------+
```

#### Detailed Functionality of the Invoices Section:

1. **Left Panel — Retail Shop Selector & Shop-Wise Order Tree:**
   * Lists all retail shops that have active drafts or recent invoices.
   * Under each Retail Shop name, the operator sees:
     * The shop’s **Current Ledger Balance** and **Credit Status** (Green = OK, Red = Over Limit).
     * A badge showing how many **Pending WhatsApp Drafts** belong to that shop.
     * Expanding a shop reveals all of its orders chronologically, each marked with an **Origin Badge**:
       * **`[WA Draft]`** (Green WhatsApp icon + Amber "Needs Review" pill)
       * **`[WA Posted]`** (Green WhatsApp icon + Blue "Posted Invoice" pill)
       * **`[Manual]`** (Gray keyboard icon)
   * **Why this matters:** If a retail shop sends *three separate WhatsApp messages* within 20 minutes (*"10 Panadol bhej do"* ... *"Acha 5 Flagyl bhi daal dena"*), the operator sees both WhatsApp drafts under that shop's name and can either edit them individually or click **`[Merge Shop Drafts into Single Invoice]`**.

2. **Top Filter Bar (Global Invoice Queue View):**
   * Operators can switch between **"Shop-by-Shop View"** and **"All Invoices Table View"**.
   * Quick filter pills:
     * `All Orders`
     * `Order via WhatsApp` (filters strictly to orders that arrived via WhatsApp)
     * `Manual Orders`
     * `Drafts / Needs Review`
     * `Credit Hold`
     * `Posted / Dispatched`

3. **Right Panel — The Hybrid Manual + WhatsApp Editable Invoice Workbench:**
   * Whether an invoice was created from a **WhatsApp message** or clicked via **`[+ New Manual Invoice]`**, it opens in this unified, fully editable workbench:
   * **A. Shop & Credit Header:**
     * Displays Shop Name, Route/Area, Drug License validity, Credit Limit, Current Receivable Balance, and Remaining Credit Limit.
   * **B. Embedded WhatsApp Source Reference Box (Visible on all WhatsApp Orders):**
     * Shows the exact timestamp, the sender’s WhatsApp phone number, and the verbatim Urdu/Roman Urdu/English text message right above the invoice table.
     * As the operator hovers over Row 1 in the invoice grid, the corresponding words in the original WhatsApp message highlight so the operator can visually verify that the AI read the message accurately.
   * **C. Fully Editable Line-Item Grid:**
     * Every cell in the draft is manually editable by the operator before posting:
       * **Medicine / SKU Column:** If the AI matched with high confidence (e.g., $\ge 90\%$), the SKU is pre-filled with a green `AI Matched` tag. Even then, the operator can click the cell to swap it for a different pack size or substitute brand. If the AI encountered ambiguity (e.g., customer wrote *"Panadol"* and the distributor stocks both *Panadol Regular* and *Panadol Extra*), the row highlights in Amber with an inline dropdown showing the top candidates for 1-click selection.
       * **Batch & Expiry Column:** Automatically pre-filled with the earliest expiring valid batch (**FEFO**). The operator can click the dropdown to switch to another batch if the customer specifically requested fresh stock.
       * **Available Stock Column:** Shows real-time remaining stock in the selected batch. If the requested quantity exceeds available stock, the cell turns Red (`Short by 12 Boxes`) and offers a button: **`[Cap at Available Stock]`** or **`[Split to Backorder]`**.
       * **Quantity & Bonus Columns:** Number inputs (`Qty` and `Free/Bonus Units`). Operator can type directly using keyboard navigation (`Tab` / `Enter` speed-entry for KPOs).
       * **Rate & Discount Columns:** Pre-filled from the Medicine Master Trade Price (`TP`), with editable line discount `%` or flat `PKR` deduction.
     * **`[+ Add Medicine Line Manually]` Button:** If the retail shop called on the phone to add two more items to their WhatsApp order, or if the operator wants to add an item the AI missed, they simply click `+ Add Medicine Line` and type it in manually on the exact same invoice.
   * **D. Lifecycle Action Bar (Bottom Footer):**
     * **`[Save Draft]`**: Saves manual edits without deducting stock or posting to the ledger.
     * **`[Approve & Post Invoice]`**: Runs final server-side stock and credit checks, locks the invoice with a permanent sequential number (`INV-2026-0842`), deducts batch stock, updates the shop's receivable ledger, and (if configured) triggers an outbound WhatsApp invoice summary back to the customer.

---

### 4.4 Screen 3: Dedicated AI Order Desk (`/order-desk`)
**Purpose:** For high-volume peak hours, KPOs can use this specialized split-screen view to rapidly triage incoming WhatsApp messages and convert them into shop drafts.

* **Left Column (30% width) — Incoming WhatsApp Message Queue:**
  * Lists incoming order messages sorted by arrival time or urgency.
  * Includes a **`[+ Paste / Simulate WhatsApp Message]`** modal for the MVP phase (allowing you to test and demo the entire pipeline before connecting a live Meta Business API webhook, and allowing operators to paste messages forwarded from personal WhatsApp numbers).
* **Center Column (30% width) — Conversation & Extraction Inspector:**
  * Shows the chat bubble in original script (Urdu/Roman Urdu/English).
  * Shows extracted raw tokens:
    * Raw Phrase: `"10 dabbi augmentin 625"` $\rightarrow$ Parsed Item: `"augmentin 625"`, Parsed Qty: `10`, Parsed Unit: `"dabbi (Box)"`.
* **Right Column (40% width) — Instant Draft Preview:**
  * Shows the mapped Retail Shop and candidate invoice lines.
  * Clicking **`[Send to Invoice Workbench]`** or **`[Quick Approve]`** pushes it directly into the `/invoices` system.

---

### 4.5 Screen 4: Medicine Inventory, Batches & Expiry Screen (`/inventory`)
* **Master SKU Table:** Search by Brand Name, Generic Salt (e.g., *Azithromycin*), or Company (*Getz Pharma*).
* **Expandable Batch Drawer:** Clicking any medicine row expands its sub-table showing every batch currently in the warehouse:
  * `Batch No` | `Expiry Date` | `Days Left` | `Stock Qty` | `Trade Price` | `Status (Active / Near Expiry / Expired Quarantine)`
* **Quick Actions:**
  * **`[+ Stock Adjustment]`** (requires Manager role + audit reason for damaged/lost stock).
  * **`[Filter: Hot Stocks]`** (shows fast-moving items).
  * **`[Filter: Expiring < 90 Days]`** (4M Module #24 Expiry Intimation view).

---

### 4.6 Screen 5: Retail Shop Ledger, Receivables & Cheque Management (`/customers` & `/finance`)
* **Retail Shop Profile Header:** Shop details, WhatsApp phone number, Credit Limit bar (`PKR 145,000 / 200,000 used - 72.5%`), and Aging buckets (`0-15 Days`, `16-30 Days`, `31-60 Days`, `60+ Days Overdue`).
* **Complete Khata / Ledger Table:**
  * Chronological statement showing every Posted Invoice (with a **`[WA]`** badge if the order came via WhatsApp), Cash Receipt, Bank Transfer, Sales Return, and Running Balance.
* **Payment & Cheque Entry Modal (4M Module #8):**
  * Record payment via `Cash`, `Online Bank Transfer`, or `Cheque`.
  * If `Cheque` is selected, captures `Cheque Number`, `Bank Name`, `Cheque Date (Post-Dated)`, and `Amount`, placing it in the **Cheque Management Tracker** until marked `Cleared`.

---

## 5. Technical Pipeline Architecture: WhatsApp-to-ERP Automation

This section defines the exact engineering pipeline you will use to build the application, ensuring clean separation between the AI parser and the transactional ERP database.

### 5.1 End-to-End Architecture Diagram

```
+-----------------------------------------------------------------------------------+
| 1. INGESTION LAYER                                                                |
|   [A. MVP Mode: Operator Pastes WhatsApp Text / Uploads Chat Export]              |
|   [B. Production Mode: Meta WhatsApp Business Platform Webhook (POST /webhook)]   |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| 2. MESSAGE PRE-PROCESSOR & CUSTOMER RESOLVER                                      |
|   * Logs verbatim message to `source_messages` table (Immutable Audit Record).    |
|   * Matches sender phone number (+92-300-XXXXXXX) against `customers` table.      |
|   * Preserves Urdu UTF-8 script, Roman Urdu tokens, line breaks, and quantities.  |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| 3. AI EXTRACTION & CATALOGUE MATCHING SERVICE (Read-Only Database Access)         |
|   * Step 3A (LLM Structured Extraction):                                          |
|     Extracts JSON array of candidate lines:                                       |
|     `{ raw_text, product_mention, quantity, unit_mention, notes }`                |
|   * Step 3B (Hybrid Catalogue Matcher):                                           |
|     1. Exact/Normalized lookup against `product_aliases` & `products.sku_code`.   |
|     2. Trigram fuzzy / vector similarity search over `products.brand_name`.       |
|     3. Computes `confidence_score` (0.00 - 1.00) + top 3 alternative SKUs.        |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| 4. DETERMINISTIC ERP RULE ENGINE (Server-Side Validation)                         |
|   * Unit Conversion: Maps "carton" / "dabbi" / "patta" to base billing units.     |
|   * FEFO Batch Allocator: Queries `inventory_batches` where `expiry > today`      |
|     ordered by `expiry_date ASC`. Checks if `available_qty >= requested_qty`.     |
|   * Pricing & Bonus Engine: Pulls official Trade Price (TP) & active schemes.     |
|   * Credit Gatekeeper: Computes `customer.current_balance + draft_total` vs       |
|     `customer.credit_limit` and checks overdue invoices.                          |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| 5. DRAFT PERSISTENCE & HUMAN-IN-THE-LOOP WORKBENCH                                |
|   * Saves record in `sales_orders` with `status = 'DRAFT_NEEDS_REVIEW'` and       |
|     `origin = 'WHATSAPP'`.                                                        |
|   * Operator reviews in UI, resolves any Amber/Red flags, edits quantities/rates. |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
| 6. ATOMIC POSTING TRANSACTION (ACID Database Commit)                              |
|   * Triggered ONLY when authorized user clicks [Approve & Post Invoice].          |
|   * Inside a single PostgreSQL `BEGIN ... COMMIT` transaction with Idempotency:   |
|     1. Lock selected `inventory_batches` rows (`SELECT ... FOR UPDATE`).          |
|     2. Deduct stock & insert immutable rows into `stock_movements`.               |
|     3. Generate sequential `invoice_number` in `invoices`.                        |
|     4. Append Debit entry to `customer_ledger_entries` & update balance.          |
|     5. Write full diff (AI draft vs human final) to `audit_events`.               |
+-----------------------------------------------------------------------------------+
```

### 5.2 Structured JSON Contract Between AI Service & ERP Backend
When a WhatsApp message is processed, the AI Extraction Service must return strictly validated JSON conforming to this schema (enforced via Pydantic / Zod):

```json
{
  "message_id": "msg_wa_20261021_0941",
  "sender_phone": "+923001234567",
  "matched_customer_id": "CUST-104",
  "detected_language": "roman_urdu_mixed",
  "delivery_urgency_note": "jaldi",
  "extracted_lines": [
    {
      "line_index": 1,
      "source_span": "10 dabbi Augmentin 625",
      "raw_product_name": "Augmentin 625",
      "raw_quantity": 10,
      "raw_unit": "dabbi",
      "normalized_unit": "BOX",
      "candidate_matches": [
        {
          "sku_id": "MED-AUG-625",
          "sku_name": "Augmentin 625mg Tablets (GSK)",
          "confidence": 0.98,
          "match_reason": "exact_alias_match"
        }
      ],
      "resolution_status": "AUTO_MATCHED"
    },
    {
      "line_index": 2,
      "source_span": "20 panadol extra",
      "raw_product_name": "panadol extra",
      "raw_quantity": 20,
      "raw_unit": null,
      "normalized_unit": "UNSPECIFIED",
      "candidate_matches": [
        {
          "sku_id": "MED-PAN-EXT-100",
          "sku_name": "Panadol Extra 100s Box",
          "confidence": 0.64,
          "match_reason": "ambiguous_pack_size"
        },
        {
          "sku_id": "MED-PAN-EXT-STRIP",
          "sku_name": "Panadol Extra Single Strip (10 Tabs)",
          "confidence": 0.55,
          "match_reason": "ambiguous_unit"
        }
      ],
      "resolution_status": "NEEDS_HUMAN_SELECTION"
    }
  ]
}
```

### 5.3 Core Database Schema (PostgreSQL Relational Model)
To support both your prototype and production build, the database consists of 5 logical domains:

1. **Identity & Access:** `companies`, `users`, `roles`, `permissions`, `audit_events`
2. **Master Data:** `customers` (retail shops), `suppliers`, `products` (medicines/SKUs), `product_aliases` (Urdu/Roman Urdu mappings), `bonus_schemes`
3. **WhatsApp & AI Intake:** `source_messages`, `ai_extraction_runs`, `ai_extraction_lines`
4. **Inventory & Batches:** `warehouses`, `inventory_batches` (holds `batch_no`, `expiry_date`, `qty_on_hand`), `stock_movements`, `purchase_orders`, `goods_receipt_notes`
5. **Sales & Financials:** `sales_orders` (includes `origin_channel ENUM('MANUAL', 'WHATSAPP', 'SALESMAN_APP')` and `status`), `sales_order_lines`, `invoices`, `customer_ledger_entries`, `payment_receipts`, `cheque_records`

### 5.4 Recommended Tech Stack for Rapid MVP & Scalability
* **Frontend:** Next.js (React) + TypeScript + Tailwind CSS + shadcn/ui (ideal for high-density data tables, keyboard shortcuts, and split-screen modals).
* **Backend API & Business Logic:** Python (FastAPI) or Node.js (NestJS) — FastAPI is strongly recommended because it allows seamless integration of Pydantic structured LLM outputs alongside SQLAlchemy/Prisma database transactions.
* **Database:** PostgreSQL (Supabase or managed PostgreSQL) for strict ACID transactions and `pg_trgm` fuzzy text search on medicine names.
* **AI Layer:** OpenAI (`gpt-4o-mini` / `gpt-4o`) or Gemini API using **Structured Outputs** combined with local catalogue retrieval (RAG over the distributor's active SKU and alias table).

---

## 6. User Stories, Acceptance Criteria & Prioritized Product Backlog

### 6.1 Detailed User Stories (Mapped to UI Screens)

| ID & Priority | Role | User Story | Detailed Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **US-01 (P0)** | Owner / Manager | **Main Dashboard Hot Stocks & KPIs:** As an owner, I want to see Today's Sales, Pending WhatsApp Drafts, Customer Receivables, and Current Hot-Selling Medicines on the main dashboard. | 1. Dashboard loads 4 top KPI cards.<br>2. "Current Hot Stocks" widget ranks top-selling medicines by velocity and flags low stock in red/amber.<br>3. "Live WhatsApp Feed" lists unapproved WhatsApp order drafts with 1-click navigation to the Invoice screen. |
| **US-02 (P0)** | Order Desk Operator | **WhatsApp Order Ingestion & Tagging:** As an operator, I can paste or receive a WhatsApp message from a retail shop and have it automatically converted into a Draft Order tagged as `Order via WhatsApp`. | 1. Original Urdu/Roman Urdu/English text is saved and displayed verbatim.<br>2. Sender phone number automatically links to the matching Retail Shop.<br>3. Created order displays a distinct green `WhatsApp Order` badge across all tables. |
| **US-03 (P0)** | Order Desk Operator | **Retail Shop Invoice Workbench & Manual Editing:** As an operator, I can view all orders grouped by Retail Shop in the Invoice section, open a WhatsApp draft, and manually edit any medicine, batch, quantity, bonus, or rate. | 1. Left panel filters invoices by Retail Shop.<br>2. Right panel opens the editable invoice grid.<br>3. Operator can override AI-matched SKUs, change quantities, add new manual rows, or delete rows before posting.<br>4. Ambiguous AI rows (`confidence < 0.85`) block posting until the operator explicitly selects a SKU from the dropdown. |
| **US-04 (P0)** | Warehouse / Operator | **FEFO Batch & Expiry Validation:** As an operator, when an order is drafted, the system must automatically select the earliest-expiring valid medicine batch and warn me if a batch is near expiry or out of stock. | 1. System sorts available batches by `expiry_date ASC` (excluding expired batches).<br>2. Batches expiring within $<90$ days show an Amber `Near Expiry` warning badge.<br>3. Operator can manually switch the batch via dropdown if required. |
| **US-05 (P0)** | Manager / Accountant | **Credit Limit Gatekeeper:** As a manager, I want the system to warn or block an invoice if the retail shop's current balance plus the new order exceeds their credit limit. | 1. Header displays Credit Limit, Current Balance, and Remaining Limit.<br>2. Exceeding limit sets invoice status to `CREDIT_HOLD`.<br>3. Only a user with `MANAGER_OVERRIDE` permission can approve a credit-blocked invoice, recording a mandatory reason in the audit log. |
| **US-06 (P0)** | Accountant | **Shop Ledger & Payment/Cheque Recording:** As an accountant, I can record cash, bank, or post-dated cheque payments against a retail shop and see their updated ledger immediately. | 1. Posting an invoice debits the shop ledger once.<br>2. Recording a receipt credits the ledger and reduces outstanding exposure.<br>3. Post-dated cheques are tracked separately until marked `Cleared`. |
| **US-07 (P1)** | Operator | **Continuous Alias Learning:** As an operator, when I manually match an unrecognized Roman Urdu nickname to a medicine SKU, I can save that mapping so the AI recognizes it next time. | 1. Selecting a SKU on an unresolved WhatsApp line prompts a checkbox: *"Remember this spelling for [Medicine Name]"*.<br>2. Checking it inserts the phrase into `product_aliases`. |

### 6.2 Phased Product Backlog (Integrating 4M ERP + Ordexa AI)

* **Release 1 — Buildable Pilot MVP (Weeks 1–6):**
  * **Epic 1:** Master Setup (Company, Users/Roles, Medicine Catalogue + Aliases, Retail Shop Master with Credit Limits).
  * **Epic 2:** Batch & Expiry Inventory Engine (Purchase GRN entry, Batch stock ledger, FEFO allocation, Expiry Intimation alerts).
  * **Epic 3:** AI WhatsApp Order Desk (Message input/webhook, Urdu/Roman Urdu LLM extraction, Fuzzy/Alias SKU matcher, confidence scoring).
  * **Epic 4:** Retail Shop Invoice Workbench (Shop-wise order list, `Order via WhatsApp` badging, side-by-side chat + manual editing grid, atomic invoice posting).
  * **Epic 5:** Main Executive Dashboard (Hot Stocks velocity table, Sales/Receivables KPIs, Live WhatsApp Draft feed, Expiry alerts).
  * **Epic 6:** Retail Shop Khata & Basic Receivables (Customer ledger, cash/bank receipts, credit limit blocking).
* **Release 2 — Commercial Distribution Expansion (4M Advance Parity):**
  * Cheque Management lifecycle (PDC tracking), Auto Purchase Reorder PO generation, Vendor Bonus/Discount Claims ledger, Multi-store Stock Transfers, Outbound WhatsApp PDF invoice auto-dispatch.
* **Release 3 — Enterprise DMS (4M Advance+ Parity):**
  * FBR Tax Portal file generator & ATL status updater, Android Salesman Booking App (SPO app), Payroll/HR & Employee Target tracking, Document Scanning attachments.

---

## 7. Required Discover-Phase Deliverables (Ready for Submission)

Every required deliverable from your rubric is provided below in complete, submission-ready detail.

---

### Deliverable 1: AI Product Charter

#### 1.1 Problem Statement
Small and medium-sized wholesale distributors in Pakistan (particularly in pharmaceutical/medicine and FMCG distribution) receive a high volume of daily repeat orders from retail shops via unstructured WhatsApp messages written in Urdu script, Roman Urdu, English, and local trade shorthand. Currently, staff (Key Punch Operators) must manually read each message on a phone, interpret informal product nicknames, look up stock and batch expiry dates, verify the customer's credit limit (*khata*), and manually re-type every line into a traditional ERP or accounting system. This manual translation bottleneck causes delayed order dispatch, typing errors, wrong pack sizes shipped, unmonitored credit limit breaches, and high operational labor costs.

#### 1.2 Target User & Customer Segment
* **Primary Business Segment:** Owner-managed wholesale distribution businesses in Pakistan (starting with medicine/pharmaceutical and general FMCG distributors handling 50–400+ daily retail shop orders).
* **Primary End-Users:**
  1. **Order-Entry Operators (KPOs):** Who convert incoming WhatsApp messages into invoices.
  2. **Distributor Owners / Branch Managers:** Who monitor hot-selling stock, expiry risks, sales velocity, and customer credit exposure.
  3. **Warehouse & Accounts Staff:** Who pick batch-accurate stock and reconcile customer ledgers.

#### 1.3 Proposed Solution & AI Role
**Ordexa ERP** combines a comprehensive wholesale distribution ERP (modeled on the industry-standard 4M ERP baseline covering sales, purchases, batch/expiry inventory, customer ledgers, and credit control) with an integrated **AI WhatsApp Order Desk**.
* **How AI Works:** When a retail shop sends a WhatsApp order, the AI layer parses the mixed-language message, extracts product mentions and quantities, matches them against the distributor's approved catalogue and alias dictionary, and assigns a confidence score per line.
* **How Deterministic ERP Rules Work:** The ERP engine allocates valid stock batches (FEFO), applies trade prices/bonuses, and validates the shop’s credit limit.
* **Human-in-the-Loop Control:** The order appears in the Invoice section tagged as **`Order via WhatsApp (Draft)`**. The operator reviews the side-by-side chat and editable invoice grid, resolves any flagged ambiguities, makes manual adjustments if needed, and clicks **Approve & Post Invoice**.

#### 1.4 Key Assumptions & Validation Hypotheses
1. **Channel Volume Hypothesis:** Target distributors receive a significant share ($\ge 40\%$) of repeat retail orders via WhatsApp text messages.
2. **Workflow Friction Hypothesis:** Manual reading and re-entry into existing tools takes 2–5 minutes per multi-item order and results in preventable errors or credit oversights.
3. **AI Accuracy Hypothesis:** Combining structured LLM extraction with a shop/product alias dictionary can achieve $\ge 90\%$ line-level match accuracy on real Urdu/Roman Urdu wholesale orders.
4. **Adoption Hypothesis:** Operators and owners will trust and adopt an AI-assisted draft-and-approve workbench far more readily than an opaque, fully autonomous bot.

#### 1.5 Lean Canvas (Ordexa ERP)

| Lean Canvas Block | Ordexa ERP Hypothesis & Strategy |
| :--- | :--- |
| **1. Problem** | 1. Retail shops send informal orders on WhatsApp (Urdu/Roman Urdu/shorthand), forcing distributors to manually re-type every order into their ERP.<br>2. Stock availability, medicine batch expiry (FEFO), and customer credit limits (*khata*) are checked manually or too late.<br>3. Existing local ERPs (4M, PakERP, NavoBook) only use WhatsApp for outbound PDF sharing, not inbound order understanding. |
| **2. Customer Segments** | **Beachhead Market:** Small-to-medium Pharmaceutical/Medicine and FMCG Wholesale Distributors in Pakistan (owner-managed, 5–50 employees, 200–1,500 active retail shop accounts).<br>**Early Adopters:** Distributors frustrated by peak-hour KPO order-entry bottlenecks and credit leakage. |
| **3. Unique Value Proposition** | **"Turn everyday WhatsApp shop messages into stock-checked, credit-verified ERP invoices in seconds."**<br>A complete Pakistani wholesale ERP (with 4M-grade inventory, expiry, and ledger controls) featuring a built-in AI Order Desk that understands Roman Urdu and local trade lingo. |
| **4. Solution** | 1. **AI WhatsApp Order Desk:** Parses chat into structured Draft Invoices tagged as `WhatsApp Order`.<br>2. **Editable Invoice Workbench:** Side-by-side chat view and manual invoice editor grouped by Retail Shop.<br>3. **Core Wholesale ERP:** Hot Stocks dashboard, FEFO batch/expiry tracking, customer credit-limit gatekeeper, and receivable ledgers. |
| **5. Channels** | 1. Direct founder-led demos to wholesale medicine/FMCG markets (e.g., Rawalpindi/Islamabad, Lahore, Karachi wholesale hubs).<br>2. Partnerships with local ERP implementers and tax/accounting consultants.<br>3. Referral loops from pilot distributors. |
| **6. Revenue Streams** | 1. **One-Time Setup / Onboarding & Data Migration Fee:** (Competitive with 4M Basic/Advance tiers: PKR 50,000 – 150,000 depending on catalogue size).<br>2. **Monthly SaaS Subscription + AI Order Desk Tier:** (PKR 10,000 – 25,000/month covering cloud hosting, backups, support, and AI order volume). |
| **7. Cost Structure** | 1. Cloud hosting, managed PostgreSQL database, and automated backup storage.<br>2. LLM API inference costs (optimized via lightweight structured extraction + local alias caching).<br>3. Meta WhatsApp Business Platform API conversation/webhook fees (when live integration is enabled).<br>4. Engineering, customer onboarding, and catalogue cleanup support. |
| **8. Key Metrics** | 1. **Efficiency:** Median time from WhatsApp message receipt to Posted Invoice (Target: $\ge 40\%$ reduction vs. manual typing).<br>2. **AI Quality:** Line-level SKU + Quantity exact match rate (Target: $\ge 90\%$ on known aliases) and Human Correction Rate.<br>3. **Safety:** **0** unauthorized auto-posted invoices or silent product substitutions.<br>4. **Retention:** Daily percentage of distributor invoices processed through the Ordexa workbench. |
| **9. Unfair Advantage** | 1. Proprietary, compounding **Pakistani Trade & Medicine Alias Dictionary** (mapping colloquial Urdu/Roman Urdu nicknames to standard SKUs) that improves with every operator correction.<br>2. Deep integration of AI extraction directly into deterministic FEFO batch and credit-limit ERP rules. *(To be proven during pilot).* |
| **10. Existing Alternatives** | 1. **4M Technologies ERP / PakERP / NavoBook:** Strong local DMS features, but require manual KPO typing for incoming WhatsApp orders.<br>2. **Odoo:** Expensive customization required for local Roman Urdu parsing and pharma bonus/expiry workflows.<br>3. **WhatsApp + Excel / Paper Registers:** Prone to stock loss, expiry waste, and bad debt. |

#### 1.6 Ethics Checkpoint 1 (Responsible AI, Safety & Governance)

| Ethical & Operational Dimension | Identified Risk in Wholesale / Medicine ERP | Concrete Architectural Safeguard in Ordexa ERP |
| :--- | :--- | :--- |
| **1. Patient & Commercial Safety (Wrong Medicine / Dosage Risk)** | In pharmaceutical distribution, confusing *Augmentin 375mg* with *Augmentin 625mg*, or *Panadol Tab* with *Panadol Drops*, can cause severe financial loss or downstream clinical harm if dispatched incorrectly. | **Zero Autonomous Posting:** AI can *never* finalize an invoice. All WhatsApp extractions land strictly in `DRAFT_NEEDS_REVIEW`. Any line where pack size, strength, or unit is ambiguous is highlighted in Amber/Red and blocks invoice approval until a human operator explicitly selects the SKU from the dropdown. |
| **2. Financial Integrity & Hallucination Prevention** | An LLM might hallucinate a price, invent a discount, or approve an order for a customer who owes money. | **Deterministic Separation of Concerns:** The AI service has **read-only** access to product names/aliases and **zero access** to pricing, stock deduction, or ledger tables. Prices, bonuses, batch expiry (FEFO), and credit limits are computed 100% by deterministic server-side ERP code. |
| **3. Data Privacy & Commercial Confidentiality** | WhatsApp messages contain retail shop phone numbers, purchasing volumes, and negotiated credit balances, which are sensitive trade secrets. | 1. Explicit pilot consent and data processing agreements with distributors.<br>2. PII redaction in evaluation datasets.<br>3. Zero use of customer financial data to train public foundation models (API configured with zero data retention / enterprise privacy controls).<br>4. Role-based access control (KPOs cannot view owner profit reports). |
| **4. Language Equity & Dialect Bias** | Shopkeepers write in diverse styles: Urdu script (`اردو`), inconsistent Roman Urdu (`"bhj dn"`, `"dbb"`), regional spellings, or English shorthand. Poor handling could penalize non-English speakers. | 1. Side-by-side display of the verbatim customer message so operators always see the original context.<br>2. Continuous local **Alias Dictionary** learning per distributor so regional spellings become first-class exact matches over time.<br>3. Evaluation metrics disaggregated by script (Urdu vs. Roman Urdu vs. English). |
| **5. Human Accountability & Auditability** | If a wrong order is dispatched, staff might blame "the AI" without traceability. | Every posted invoice permanently logs: `source_message_id`, `ai_initial_json`, `human_edits_diff`, `approved_by_user_id`, and `approved_at_timestamp`. Accountability for final approval always rests with the authenticated staff member. |

---

### Deliverable 2: Interview Evidence Log

> **Important Note on Evidence Integrity:** As discussed, your initial discovery conversations were conducted informally and you do not have verbatim written transcripts. Per strict academic and product-discovery standards, **no fake participant names, dates, or fabricated quotes have been invented below.**  
> Below is the exact 3-row submission table pre-structured around the real operational themes we discussed, with bracketed `[VERIFY / FILL FROM RECOLLECTION]` markers where you must plug in the specific details of the three real people you spoke with before submitting.

| Conv. ID | Date (Approx.) & Channel | Participant Role & Business Type (Anonymized) | Core Problem Described (Reconstructed from Real Conversation — Do Not Invent Quotes) | Current Workaround Used Today | Concrete Example / Pain Severity Shared | Key Insight & Impact on Ordexa MVP Design |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **INT-01** | `[Fill Approx. Date, e.g., Early Oct 2026]`<br>*Informal In-Person / Phone Conversation* | `[Fill Role, e.g., Owner / Operations Contact at a Medicine / Wholesale Distributor in City]` | Described how retail shops/medical stores send daily orders over WhatsApp in informal text/Roman Urdu rather than using structured portals. Staff must read messages from the phone and manually punch each medicine and quantity into their billing software. `[Verify & adjust to match exact conversation]` | Dedicated data-entry operator (KPO) sits with a WhatsApp phone beside the computer and types bills manually one by one. | `[Fill real example recalled, e.g., Peak morning rush creates a backlog of unread WhatsApp orders, or typing mistakes on medicine pack sizes/strengths require bill corrections.]`<br>**Severity:** High daily operational friction. | Validated that WhatsApporders must appear *inside* the ERP as an editable **Draft Invoice** with the original message visible, rather than forcing retailers to use a new app. |
| **INT-02** | `[Fill Approx. Date]`<br>*Informal Conversation* | `[Fill Role, e.g., Order Booker / KPO / Accounts Staff at a Wholesale Business]` | Highlighted that when entering orders quickly from WhatsApp messages, operators don't always know immediately which batch is expiring soonest, which fast-moving items ("hot stocks") are running out, or whether the retail shop has already crossed its credit limit (*khata*). `[Verify & adjust to match exact conversation]` | Operator either calls the warehouse/accountant to ask about stock and credit balance, or punches the bill first and discovers the shortage/credit issue later during packing. | `[Fill real example recalled, e.g., Order packed for a shop whose previous bill was overdue, or a popular item ran out mid-day without the owner noticing early.]`<br>**Severity:** Medium-High (causes dispatch delays and credit risk). | Directly drove the design of the **Main Dashboard (Hot Stocks + Expiry Alerts)** and the **Retail Shop Invoice Header** showing live Credit Limit and FEFO batch selection. |
| **INT-03** | `[Fill Approx. Date]`<br>*Informal Conversation* | `[Fill Role, e.g., Wholesale Trader / Distributor Manager familiar with local ERP packages like 4M]` | Pointed out that existing local ERP systems (such as 4M ERP packages) are strong at billing, ledgers, expiry intimation, and sending outbound WhatsApp bills, but still require manual order entry for incoming WhatsApp messages. Switching ERPs is only worthwhile if the core ERP features remain intact. `[Verify & adjust to match exact conversation]` | Using traditional local ERP / accounting software for ledgers and stock, while handling incoming WhatsApp chats completely outside the ERP. | `[Fill real example recalled, e.g., Reluctance to adopt a standalone AI tool if it doesn't also handle standard invoicing, shop ledgers, and stock records.]`<br>**Severity:** High strategic blocker if core ERP is missing. | Confirmed our core strategy: Use the **4M ERP feature set** as the foundational ERP baseline and embed the AI WhatsApp-to-Draft workflow natively inside the Invoice module. |

---

### Deliverable 3: One-Page Pitch Summary (The 8 Pitch Questions)

**Product Name:** Ordexa ERP — *AI-Enabled Wholesale & Distribution Management*

1. **What is the problem and who has it?**  
   Small and medium-sized wholesale distributors in Pakistan (starting with medicine/pharmaceutical and FMCG distributors) receive hundreds of daily repeat orders from retail shops via unstructured WhatsApp messages in Urdu, Roman Urdu, and trade shorthand. Today, operators must manually read these chats on a phone, interpret informal medicine/product names, check batch stock and customer credit limits (*khata*), and re-type every line into legacy ERP software—causing peak-hour delays, dispatch mistakes, and credit leaks.
2. **How do they solve it today, and why do current solutions fall short?**  
   Distributors use local packages like **4M ERP**, **PakERP**, or **NavoBook** alongside manual data-entry staff (KPOs), or rely on Excel and paper registers. While packages like 4M ERP provide solid inventory, accounting, and *outbound* WhatsApp bill sharing, none of them can read an *incoming* conversational WhatsApp order and convert it into a validated ERP transaction.
3. **What is your proposed solution?**  
   **Ordexa ERP** is a cloud-first wholesale ERP built on the proven 4M ERP functional baseline (Sales, Purchases, Batch/Expiry Inventory, Retail Shop Ledgers, Credit Control, and Hot Stock Dashboards) supercharged with an **AI WhatsApp Order Desk**. When a retailer texts an order on WhatsApp, Ordexa captures it, tags it as **`Order via WhatsApp`**, extracts the items and quantities, matches them to the medicine catalogue, allocates the earliest-expiring valid batch (FEFO), checks the shop’s credit limit, and places an editable **Draft Invoice** directly into the operator's workbench.
4. **Why is AI the right approach, and where do deterministic rules take over?**  
   Rule-based bots fail because shopkeepers refuse to fill out rigid templates—they write naturally (*"Bhai 10 dabbi Augmentin 625 aur 20 panadol bhej do"*). AI (LLM structured extraction + fuzzy alias matching) excels at translating messy, multilingual human intent into candidate SKU lines. Once extracted, **deterministic ERP rules immediately take over** to calculate official trade prices, bonus schemes, batch expiry allocation, and credit exposure.
5. **How does the human stay in control (Human-in-the-Loop)?**  
   AI never auto-posts a financial or inventory transaction. Every WhatsApp order lands in the **Retail Shop Invoice Workbench** as a reviewable Draft alongside the verbatim WhatsApp message. Uncertain matches are highlighted in Amber/Red, and the operator can manually edit any SKU, batch, quantity, or discount before clicking **Approve & Post Invoice**.
6. **How will you measure technical and business success?**  
   * **Technical Metrics:** Line-level SKU + Quantity exact match accuracy (target $\ge 90\%$ on pilot catalogue), ambiguity abstention precision, and **zero** unauthorized auto-posted errors.
   * **Business Metrics:** Median order-entry time reduction from message receipt to posted invoice (target $\ge 40\%$ faster than manual typing) and daily share of orders processed through Ordexa.
7. **What are the biggest risks (ethical, technical, commercial) and how do you mitigate them?**  
   * *Wrong medicine/pack dispatched:* Mitigated by mandatory human approval, confidence thresholds, and explicit pack-size disambiguation dropdowns.
   * *Low AI accuracy on local slang:* Mitigated by a per-distributor **Alias Dictionary** that learns from operator corrections.
   * *WhatsApp API friction/cost:* Mitigated by supporting manual message paste/import in MVP Release 1 while integrating official Meta Business webhooks in Release 2.
8. **What is your immediate validation and MVP execution plan?**  
   Build the Phase 1 MVP covering the Main Dashboard (Hot Stocks, Sales, Receivables, Expiry Alerts), Medicine & Batch Master, Retail Shop Khata, and the Split-Screen WhatsApp Invoice Workbench. Run a supervised 2–4 week pilot with a local distributor using consented real order messages to benchmark speed and accuracy against manual KPO entry.

---

### Deliverable 4: AI-Use Disclosure

> **AI-Use Disclosure Statement:**  
> *"During the preparation of the Ordexa ERP Discover-phase deliverables and product specification, I used generative AI tools (ChatGPT and Google Gemini) to help structure the product documentation, synthesize competitor comparisons against the 4M ERP package baseline, organize user stories and database/pipeline architectures, and format the UI/UX screen specifications and rubric templates. All product direction, domain selection (Pakistani wholesale and medicine distribution), and architectural decisions were directed and reviewed by me. No customer interview transcripts, participant identities, or empirical validation metrics were fabricated by AI or presented as verified facts."*