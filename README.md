

# Internship Tracker

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application that helps students track internship and job applications, deadlines, job description documents, interview stages, and personal notes in one clean, editable table.

---

## Problem Statement

Students applying to dozens of internships and jobs often lose track of application deadlines, job descriptions (`.pdf` / `.docx`), current interview rounds, and company-specific notes across scattered spreadsheets and emails. **Internship Tracker** centralizes all of this into a single, structured dashboard where every field remains editable as an application progresses.

---

## Features & Functionality

- **Add & Delete Applications:** Add new applications from the toolbar above the table; delete individual rows or bulk-delete multiple selected rows with confirmation prompts.
- **Row Edit Mode:** Click **Edit** on any row to update every column (`Company Name`, `Job Role`, `Job Description` file, `Deadline`, `Status`, and `Notes`), then **Save** or **Cancel**.
- **Flexible Status Tracking:** Choose from preset stages (`Applied`, `Shortlisted for Technical Round`, `Shortlisted for the Interview`) or select **Custom status...** to enter any custom stage.
- **Cloud Job Description Storage:** Upload `.pdf`, `.doc`, or `.docx` files (up to 5 MB) stored in **Cloudinary** as `raw` resources, with clickable view/download links and automatic cleanup when replaced or deleted.
- **Search & Filter:** Filter applications by status or search across company name, job role, and notes in real time.
- **Validation & Error Handling:** Server-side and client-side validation for required fields, MongoDB `ObjectId` format, file types/size limits, and clear error banners in the UI.

---

## Technologies Used

- **Frontend:** React 19, Vite, CSS3, Fetch API (`FormData`)
- **Backend:** Node.js, Express.js 5, Multer (in-memory file parsing), CORS, dotenv
- **Database:** MongoDB Atlas & Mongoose
- **Cloud File Storage:** Cloudinary (`raw` resource uploads for PDF/DOC/DOCX)

---

## Application Architecture

```text
Internship_Tracker/
├── src/                          # React + Vite frontend
│   ├── api/
│   │   └── applicationsApi.js    # REST API client (fetch + FormData)
│   ├── components/
│   │   └── StatusSelector.jsx    # Preset + custom status input component
│   ├── constants/
│   │   └── statuses.js           # Preset status definitions
│   ├── App.jsx                   # Main tracker UI, table, Row Edit Mode
│   ├── App.css                   # Application styling
│   └── index.css                 # Base styles
└── server/                       # Express + Node.js backend
    ├── config/
    │   ├── db.js                 # MongoDB Atlas connection
    │   └── cloudinary.js         # Cloudinary upload/delete helpers
    ├── controllers/
    │   └── applicationController.js  # CRUD business logic
    ├── middleware/
    │   └── upload.js             # Multer file filter & 5 MB size limit
    ├── models/
    │   └── Application.js        # Mongoose schema
    ├── routes/
    │   └── applicationRoutes.js  # /api/applications routes
    └── server.js                 # Express app entry point
```

### API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check confirming backend is running |
| `GET` | `/api/applications` | Fetch all applications (newest first) |
| `POST` | `/api/applications` | Create application (supports `multipart/form-data` with optional `jobDescriptionFile`) |
| `PUT` | `/api/applications/:id` | Update any field and/or replace job description file |
| `DELETE` | `/api/applications/:id` | Delete application and remove its Cloudinary file (if any) |

---

## Setup & Installation

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB Atlas** account (or local MongoDB instance)
- **Cloudinary** account (for PDF/DOCX uploads)

### 1. Clone the Repository
```bash
git clone https://github.com/manjaresiddhesh16/application-tracker
cd Internship_Tracker
```

### 2. Install Frontend Dependencies
```bash
npm install
```

### 3. Install Backend Dependencies
```bash
cd server
npm install
```

### 4. Configure Environment Variables
Create `server/.env` with your own credentials:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/internship_tracker?retryWrites=true&w=majority
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

> **Note:** In Cloudinary **Settings → Security**, enable **"Allow delivery of PDF and ZIP files"** so uploaded PDFs can be opened directly from the browser.

---

## Running the Application

Open **two terminals**:

**Terminal 1 — Start the Backend (`server/`):**
```bash
cd server
npm run dev
```
The API server runs at `http://localhost:5000`.

**Terminal 2 — Start the Frontend (project root):**
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Screenshots / Demonstration


>
> - Main Tracker Table & Add Job Form
> - <img width="1736" height="870" alt="Screenshot 2026-12-20 145233" src="https://github.com/user-attachments/assets/f9f70b1c-1612-4f2c-aed7-fd4292a527c4" />

> - Row Edit Mode & Custom Status
> - <img width="1816" height="891" alt="Screenshot 2026-12-20 145222" src="https://github.com/user-attachments/assets/0ed328ea-c7ec-4199-9312-febb374845f1" />

> 
> - 
> - Uploaded PDF/DOCX Viewing

---

## AI Development Experience (Code0 VS Code Extension)

During development, I used the **Code0 VS Code Extension** to accelerate scaffolding, understand backend internals, and troubleshoot integration bugs while independently testing and verifying every step.

### Specific Development Tasks Using Code0

1. **Initial Express Backend Setup & Code Understanding**
   - **How Code0 helped:** Generated the initial `server.js` setup (`express.json()`, `cors`, `dotenv`, `/api/health`) and provided a line-by-line explanation of how middleware and environment variables work.
   - **Independent verification:** Tested `GET http://localhost:5000/api/health` and confirmed the JSON response.
   - **Outcome:** Clean, working backend entry point configured for the Vite frontend (`http://localhost:5173`).

2. **MongoDB Atlas Integration & Mongoose Schema Design**
   - **How Code0 helped:** Designed `config/db.js`, `models/Application.js`, and the REST CRUD controller/routes (`GET`, `POST`, `PUT`, `DELETE`).
   - **Independent verification:** Set up MongoDB Atlas database access, diagnosed a URI parsing issue caused by an unescaped `@` character in the password (encoded as `%40`), and verified `MongoDB connected` and `GET /api/applications`.
   - **Outcome:** Persistent cloud database storage with input and `ObjectId` validation.

3. **Cloud File Uploads (Multer + Cloudinary) & Debugging**
   - **How Code0 helped:** Implemented `middleware/upload.js` (`.pdf`/`.doc`/`.docx` validation, 5 MB limit) and `config/cloudinary.js` for `raw` file uploads and cleanup.
   - **Independent verification:** Tested real PDF uploads; caught and fixed a `Must supply api_key` error caused by `dotenv.config()` running after route imports, and diagnosed a `401 Unauthorized` response on uploaded PDFs by enabling **"Allow delivery of PDF and ZIP files"** in Cloudinary Security settings.
   - **Outcome:** End-to-end PDF/DOCX upload, viewing, replacement, and deletion working in Cloudinary.

4. **React Table UI, Row Edit Mode & Error Handling**
   - **How Code0 helped:** Built `App.jsx`, `StatusSelector.jsx` (preset + custom status), and `applicationsApi.js` (`FormData` requests).
   - **Independent verification:** Ran `npm run build` (`vite build`), tested creating, editing, filtering, and deleting applications in the browser, and improved non-JSON HTTP error parsing in `applicationsApi.js`.
   - **Outcome:** Responsive, single-page tracker UI with full CRUD and file management.

---

## Testing & Known Limitations

- **Verified Workflows:** Backend health check, MongoDB Atlas connection, Cloudinary upload/delete, `vite build` production compilation, and end-to-end Add / Edit / Custom Status / Delete / PDF view flows in the browser.
- **Known Limitations:**
  - Single-user application (no user authentication/login implemented yet).
  - No automated unit/integration test suite yet (verified manually via browser and API requests).
  - Requires Cloudinary's **"Allow delivery of PDF and ZIP files"** security setting to be enabled for direct browser viewing of `.pdf` files.
