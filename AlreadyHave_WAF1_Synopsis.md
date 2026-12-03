# WAF-I Project Synopsis
**Web Application Frameworks – I | PES University**
**Department of Computer Applications**

---

## 1. Title of the Project

**AlreadyHave – Household Inventory Management System**

---

## 2. Domain

Web Application Framework (React.js + Node.js + Express.js + MongoDB)

---

## 3. Abstract

AlreadyHave is a smart household inventory management web application that solves a common yet costly problem: people forget what they already own at home, leading to duplicate purchases, food waste from expired items, and unplanned shopping trips driven entirely by memory. Despite living in a world where bank balances are tracked to the rupee and online orders are traced in real-time, household physical inventory remains invisible and untracked. AlreadyHave bridges this gap by providing a real-time, centralised digital inventory of everything a household currently owns.

The application allows users to add items manually, scan grocery bills using OCR (Optical Character Recognition), or scan individual product barcodes using the device camera. The inventory is shared across all household members in real-time, ensuring everyone knows what is available, what is running low, and what should not be repurchased. Built using React.js for the frontend and Node.js with Express.js backed by MongoDB, AlreadyHave is a full-stack MERN application that reduces household waste, saves money, and eliminates the mental load of remembering stock levels.

---

## 4. Specific Algorithm / Technique Planned to Implement

| # | Technique | Purpose |
|---|-----------|---------|
| 1 | **OCR (Optical Character Recognition)** | Extracts item names, quantities, and prices from scanned grocery bill images using `Tesseract.js`. The parsed text is tokenised and matched against a product dictionary to auto-populate inventory entries. |
| 2 | **Barcode Scanning** | Uses `react-zxing` or `QuaggaJS` to access the device camera and decode product barcodes. The decoded barcode number is looked up via a product database/API to fetch item details automatically. |
| 3 | **Expiry Date Priority Sorting** | A min-heap / sort-based algorithm orders items by days remaining before expiry. Items within 7 days of expiry are surfaced first with alert badges, implementing an urgency-priority queue. |
| 4 | **React State & Prop Management (JSX)** | `useState` and `useEffect` hooks manage live inventory state across components. Parent-to-child prop drilling and Context API ensure inventory data is consistent across the dashboard, alerts, and don't-buy list pages. |
| 5 | **JWT Authentication** | JSON Web Tokens secure user sessions. On login, a token is issued and stored client-side, attached to all subsequent API requests to authorise household-specific data access. |

---

## 5. Project Functionalities

| # | Functionality | Description |
|---|---------------|-------------|
| 1 | **User Authentication** | Register and login with hashed passwords (bcrypt) and JWT-based session management. Each user belongs to a household. |
| 2 | **Live Inventory Dashboard** | Displays all household items with name, quantity, category, purchase date, and expiry date. Summary cards show total items, low-stock count, and expiring-soon count. |
| 3 | **Add Item Manually** | Form-based entry for item name, quantity, unit (kg/litre/pcs), category, purchase date, and expiry date. Data saved to MongoDB via a POST API. |
| 4 | **Scan Bill (OCR)** | User uploads or captures a photo of a grocery bill. OCR processes the image, extracts item names and quantities, and presents a review list before adding to inventory. |
| 5 | **Barcode Scanner** | Camera-based barcode scan identifies a product and auto-fills item details for quick inventory addition. |
| 6 | **Expiry Alerts** | In-app visual alerts for items expiring within 7 days, sorted by urgency. Helps users consume or use items before wastage. |
| 7 | **Don't Buy List** | Auto-generated list of items that have sufficient stock. Designed for reference during shopping to avoid duplicate purchases. |
| 8 | **Shared Household Inventory** | Multiple family members can join the same household and view/update the same real-time inventory, eliminating coordination problems. |
| 9 | **Item Consumption / Update** | Users can mark items as partially or fully consumed, decrementing quantity or removing the item from inventory. |
| 10 | **Search & Filter** | Filter inventory by category (groceries, dairy, household supplies), expiry status, or search by item name for quick lookup. |

---

## 6. Webpages Planned

| # | Page | Route | Description |
|---|------|--------|-------------|
| 1 | Landing Page | `/` | App introduction, key features overview, and Login/Signup call-to-action |
| 2 | Register / Login | `/auth` | User authentication — sign up with household creation or join existing household via invite code |
| 3 | Dashboard | `/dashboard` | Inventory overview with summary cards (total items, low stock, expiring soon), quick-access buttons |
| 4 | Inventory List | `/inventory` | Full paginated item list with search, category filter, and sort by expiry or name |
| 5 | Add Item | `/add-item` | Manual item entry form with validation |
| 6 | Scan Bill | `/scan-bill` | Upload grocery bill image, OCR processing, and review extracted items before saving |
| 7 | Barcode Scanner | `/scan-barcode` | Live camera view for barcode scanning and product lookup |
| 8 | Expiry Alerts | `/alerts` | Items expiring within 7 days, sorted by urgency with colour-coded badges |
| 9 | Don't Buy List | `/dont-buy` | Shopping-assist page listing items with sufficient stock |
| 10 | Household Settings | `/settings` | Manage household members, invite new members, update profile |

---

## 7. Use-Case Diagram

```
                        +---------------------------+
                        |     <<AlreadyHave App>>   |
                        +---------------------------+
                                     |
           +-------------------------+-------------------------+
           |                         |                         |
    [Household Member]         [Household Member]        [System]
           |                         |                         |
    +------+-------+         +-------+------+         +-------+------+
    |              |         |              |         |              |
 [Register /    [View      [Add Item    [Scan       [Send Expiry  [Auto-update
  Login]        Inventory]  Manually]   Bill/       Alerts]       Don't Buy
                                        Barcode]                   List]
       |              |          |           |
       v              v          v           v
  +----------+  +-----------+ +-------+ +--------+
  | Create / |  |  Search / | | Fill  | | OCR /  |
  | Join     |  |  Filter   | | Form  | |Barcode |
  | Household|  | Inventory | |       | | Scan   |
  +----------+  +-----------+ +-------+ +--------+
                     |
              +------+-------+
              |              |
         [Mark as        [Update
          Consumed]       Quantity]

Actors:
  - Household Member  : Any authenticated user in the household
  - System            : Automated background tasks (expiry check, list generation)

Primary Use Cases:
  UC1 : Register / Login
  UC2 : View Live Inventory
  UC3 : Add Item (Manual / Scan Bill / Barcode)
  UC4 : Receive Expiry Alerts
  UC5 : View Don't Buy List
  UC6 : Mark Item as Consumed / Update Quantity
  UC7 : Invite/Manage Household Members
```

---

## 8. Real-Time Implementation of the Chosen Problem Statement

**Problem in Real Life:**
Every day, households across India purchase items they already own simply because they cannot remember current stock. This leads to:
- **Duplicate purchases** — buying 2 packets of sugar when 1 full packet is already at home
- **Food wastage** — vegetables and dairy products expire unused in refrigerators
- **Financial drain** — money wasted on unnecessary repeats, especially in middle-income households
- **Coordination gaps** — in a family of 4, each member is unaware of what others have already bought

**How AlreadyHave Solves It (Real-Time Scenario):**

*Scenario 1 – After Shopping:*
Household member returns from D-Mart with a grocery bill. They open AlreadyHave, navigate to "Scan Bill," photograph the receipt. OCR extracts items: "Tata Salt 1kg × 2, Amul Butter 500g × 1, Maggi 70g × 5." These are reviewed and added to the MongoDB inventory in one click. All family members' dashboards instantly reflect the updated stock.

*Scenario 2 – Before Shopping:*
Another family member is about to go to BigBasket. They open the "Don't Buy List" — it shows Sugar (2kg in stock), Amul Milk (3 litres available), and Atta (sufficient till next week). They avoid buying these, saving an estimated ₹350 on that trip.

*Scenario 3 – Expiry Alert:*
The system flags that "Paneer 200g" expires in 2 days. A notification appears on the dashboard. The family plans a meal using the paneer, avoiding wastage.

**Technical Real-Time Flow:**
```
User scans bill  →  OCR API (Tesseract.js)  →  Parsed item list
      ↓
React state updates  →  POST /api/inventory (Express)  →  MongoDB Atlas
      ↓
All household members' React clients re-fetch  →  Live dashboard update
      ↓
Expiry check (Node cron job)  →  Alert flagged in DB  →  UI badge shown
```

This application is a direct, deployable solution to a real household problem, built entirely using WAF-I technologies: **React.js (UI, JSX, state/props), Node.js + Express.js (REST API), and MongoDB (database).**

---

**Tech Stack Summary:**
- Frontend: React.js (Functional Components, Hooks, React Router, JSX)
- Backend: Node.js, Express.js (REST APIs)
- Database: MongoDB (via Mongoose ODM)
- Additional Libraries: Tesseract.js (OCR), QuaggaJS (Barcode), bcrypt (Auth), JWT, Axios
