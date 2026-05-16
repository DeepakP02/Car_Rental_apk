# Car Rental Management: Full Project Flow & Backend Logic

This document explains the step-by-step logic, data flow, and functionality of the application to guide backend development.

---

## 🏗️ 1. Core Data Entities (Database Schema)

Before starting the backend, you need to understand these 4 main tables:

1.  **Vehicles**: `id`, `name`, `model`, `plateNumber`, `dailyPrice`, `status` (Available, Rented, Maintenance), `insuranceRequired` (Boolean).
2.  **Customers**: `id`, `name`, `email`, `phone`, `address`, `status` (Active/Inactive), `outstandingBalance`.
3.  **Rentals**: `id`, `vehicleId`, `customerId`, `startDate`, `endDate`, `totalAmount`, `status` (Booking Request, Active, Completed, Cancelled).
4.  **Documents**: `id`, `customerId`, `documentType` (driver_license, insurance), `fileUri` (S3/Cloudinary Link), `status` (Uploaded, Approved, Rejected).

---

## 👨‍💼 2. Admin Workflow (The Management Flow)

### Step 1: Authentication & Entry
*   **Entry Point**: `AppNavigator.js` checks if the admin is logged in.
*   **Action**: Admin logs in to access the `MainNavigator`.

### Step 2: Inventory Setup
*   **Action**: Admin goes to **Vehicles** tab -> **Add Vehicle**.
*   **Logic**: Set `dailyPrice` and toggle `insuranceRequired`. 
*   **QR Generation**: Every vehicle has a unique QR code (URL contains `vehicleId`).

### Step 3: Managing Rentals
*   **Action**: Admin goes to **Rentals** tab.
*   **Logic**: Admin can manually create a rental for a walk-in customer (choosing an existing vehicle and customer).

### Step 4: Compliance & verification (The New "Documents" Menu)
*   **Action**: Admin goes to **Documents** tab.
*   **Logic**: Admin sees a list of all documents uploaded by customers (ordered by date).
*   **Decision**: Admin reviews the image -> Hits **Approve** (marks customer as verified) or **Reject** (notifies customer to re-upload).

---

## 📱 3. Customer Workflow (The QR Booking Flow)

This is a **Public Flow** (No Login Required).

1.  **Scan**: Customer scans the QR code on a car.
2.  **Screen**: Opens `QRBookingScreen.js` (with `vehicleId` automatically selected).
3.  **Step A (Details)**: Customer enters Name, Phone, Email. 
    *   *Backend Logic*: Check if customer phone already exists. If yes, link to existing ID; if no, create new Customer record.
4.  **Step B (Documents)**:
    *   **Always**: Upload Driver's License (Camera/Gallery).
    *   **Conditional**: If vehicle `insuranceRequired` is true, show "Upload Insurance" field.
5.  **Step C (Submission)**:
    *   *Backend Logic*: Create a **Rental** record with status `booking_request`. 
    *   *Backend Logic*: Create **Document** records linked to the Customer.
6.  **Exit Point**: Customer sees "Booking Submitted" success screen.

---

## 🔁 4. Integration Logic (Connecting the Dots)

### How a "Request" becomes a "Rental":
1.  **Trigger**: Customer submits via QR.
2.  **Admin Check**: Admin sees a new **Booking Request** in the Rentals list AND new **Documents** in the Documents list.
3.  **Verification**: Admin approves documents.
4.  **Activation**: Admin edits the Rental status from `booking_request` to `active`. Gaadi ab "Rented" status mein chali jayegi and inventory se hide ho jayegi.

---

## 💻 5. Backend API Recommendations

You will need these main API endpoints:

*   **Auth**: `POST /auth/login` (Admin only).
*   **Vehicles**: `GET /vehicles`, `POST /vehicles`, `PUT /vehicles/:id`.
*   **Customers**: `GET /customers`, `GET /customers/:id/documents`.
*   **Rentals**: `GET /rentals`, `POST /rentals` (for Admin and QR), `PUT /rentals/:id/status`.
*   **Documents**: `POST /upload` (Upload to Cloudinary/S3), `PUT /documents/:id/status` (Approve/Reject).

---

## 📍 6. Folder Entry Points in Code

*   **Navigation Logic**: `src/navigation/MainNavigator.js` (This defines the flow between tabs).
*   **State Management**: `src/context/` (This is where data is globally managed before the backend replaces it).
*   **Public Flow**: `src/screens/admin/QRBookingScreen.js` (Even though it is in the admin folder, it is the screen used by the customer via QR).

---

## ✅ Summary for Backend Devs
Focus on a **Relational Database** (PostgreSQL/MySQL). The most complex part is the **Document Status Flow**: 
`Uploaded` ➔ `Admin Review` ➔ `Approved/Rejected`. 

**Approved documents** mean the Rental can be started. **Rejected documents** mean the Gaadi cannot be handed over.
