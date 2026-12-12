# StudyFlow – Smart Study Planner 📚⚡

> **A Full-Stack College Mini Project for B.Tech / Academic Demonstrations**  
> Built with **React.js + Vite**, **Node.js + Express.js**, and **SQLite**.

---

## 📖 Overview

**StudyFlow** is an intelligent, full-stack study planning application designed to help college students optimize their exam preparation. Unlike simple to-do lists, StudyFlow implements a **transparent, rule-based algorithmic recommendation engine** that prioritizes subjects based on upcoming exam dates, subject difficulty, and syllabus gaps.

---

## ✨ Key Features

### 1. 📊 Central Dashboard
- Real-time KPI summary cards: **Total Subjects**, **Total Tasks**, **Completed Tasks**, **Pending Tasks**, **Nearest Exam Countdown**, and **Average Syllabus Progress**.
- **Smart Study Recommendation Spotlight**: Instantly surfaces which subject requires immediate focus today and why.
- **Upcoming Exams Timeline** and **Quick Task Checklist** with interactive checkoff.

### 2. 📚 Subject Management
- Add, Edit, and Delete academic courses with form validation.
- Fields: **Subject Name**, **Exam Date**, **Difficulty** (*Easy*, *Medium*, *Hard*), and **Syllabus Covered (0–100%)**.
- Color-coded difficulty badges and visual progress bars.
- Automatic countdown tag (e.g., *"In 4 days"*, *"Today!"*, *"Passed"*).

### 3. ⚡ Smart Study Planner (Algorithmic Recommendation Engine)
- Transparent, deterministic prioritization formula based on:
  - **Exam Urgency:** Days remaining until exam (exponential weight for 1–5 days).
  - **Subject Difficulty:** Cognitive complexity weights (*Hard* = 30 pts, *Medium* = 20 pts, *Easy* = 10 pts).
  - **Syllabus Gap:** Percentage of unstudied material `(100 - Completion)`.
  - **Pending Tasks:** Active study tasks assigned to the course.
- Outputs **Ranked Priority**, **Priority Level** (*Critical*, *High*, *Medium*, *Low*), **Suggested Study Duration** (e.g., *2.5 Hours*), and **Human-Readable Reason**.
- *Note for Viva:* Clearly explain that this is a rule-based algorithm, NOT machine learning.

### 4. ✅ Study Task Management
- Add tasks, link them to specific subjects, and set optional due dates.
- One-click completion toggle with visual strikethrough.
- Filter by status (**All**, **Pending**, **Completed**) and filter by **Subject**.
- Automatically synchronizes with Dashboard statistics.

### 5. 📈 Academic Progress & Analytics
- **Syllabus Coverage Comparison Bar Chart:** Displays all subjects against a 75% target benchmark.
- **Task Velocity Circular Donut Chart:** Visual breakdown of completed vs. pending tasks.
- **Exam Readiness Index (0–100):** Weighted composite metric evaluating preparation depth.
- Comprehensive schedule and readiness status table.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 18 + Vite | Fast, responsive single-page application |
| **Icons** | Lucide React | Clean, modern iconography |
| **Styling** | Vanilla CSS (Variables & Responsive Grid) | Beautiful blue/purple/white aesthetic without heavy CSS frameworks |
| **API Client** | Native Fetch API | Direct communication with backend endpoints |
| **Backend** | Node.js + Express.js | RESTful API server with input validation & error handling |
| **Database** | SQLite (`sqlite3`) | Permanent local file-based database (`studyflow.db`) |
| **Process Manager** | Concurrently | Run frontend and backend concurrently with one terminal command |

---

## 📂 Project Structure

```text
StudyFlow/
├── client/                     # Frontend Application
│   ├── src/
│   │   ├── components/         # Modular UI Components
│   │   │   ├── Dashboard.jsx        # Summary KPIs & quick actions
│   │   │   ├── Navbar.jsx           # Top header navigation & API health indicator
│   │   │   ├── ProgressTracker.jsx  # SVG charts & readiness score
│   │   │   ├── SmartPlanner.jsx     # Rule-based recommendation engine & viva card
│   │   │   ├── SubjectList.jsx      # Subject card grid with search & filters
│   │   │   ├── SubjectModal.jsx     # Add/Edit subject modal dialog
│   │   │   └── TaskList.jsx         # Study tasks management & filtering
│   │   ├── utils/
│   │   │   └── planner.js           # Priority calculation algorithm
│   │   ├── App.jsx                  # Main application container & state management
│   │   ├── App.css                  # Modern responsive design system
│   │   ├── index.css                # CSS resets & color variables
│   │   └── main.jsx                 # React root renderer
│   ├── index.html              # HTML entry point
│   ├── package.json            # Client dependencies (React, Vite, Lucide)
│   └── vite.config.js          # Vite config with backend API proxy (/api -> 5000)
├── server/                     # Backend API & Database
│   ├── data/
│   │   └── studyflow.db        # Permanent SQLite database file (auto-generated)
│   ├── database.js             # SQLite initialization & sample data seeding
│   ├── package.json            # Server dependencies (Express, CORS, SQLite3)
│   └── server.js               # Express REST API routes & validation
├── .gitignore                  # Git ignore rules
├── package.json                # Root package with concurrently scripts
└── README.md                   # Project documentation & viva presentation guide
```

---

## 🚀 Getting Started in VS Code

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **VS Code**

### 1. Open the Project
Open the `StudyFlow` folder on your Desktop in VS Code:
```bash
File -> Open Folder -> Desktop/StudyFlow
```

### 2. Install Dependencies
Dependencies for root, server, and client can be installed using:

```bash
# In the root StudyFlow folder:
npm install

# Install server dependencies:
npm install --prefix server

# Install client dependencies:
npm install --prefix client
```

*(Note: On Windows PowerShell, if you receive a script execution policy notice, use `npm.cmd` instead of `npm`, e.g. `npm.cmd install`)*.

### 3. Start Both Services (Single Command)
Run both backend and frontend together from the root folder:

```bash
npm run dev
```

The terminal will launch:
- **Backend API:** `https://studyflow-1ewd.onrender.com
- **Frontend App:** `http://localhost:5173`

Open your web browser and navigate to:
👉 **`http://localhost:5173`**

---

### Alternative: Running Individually

If you prefer running frontend and backend in two separate terminal tabs:

**Terminal 1 (Backend):**
```bash
npm run server
# or: cd server && npm start
```

**Terminal 2 (Frontend):**
```bash
npm run client
# or: cd client && npm run dev
```

---

## 🔌 REST API Reference

All backend endpoints are prefixed with `/api`:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server health check |
| `GET` | `/api/subjects` | Retrieve all subjects |
| `POST` | `/api/subjects` | Create a new subject |
| `PUT` | `/api/subjects/:id` | Update subject details or syllabus % |
| `DELETE` | `/api/subjects/:id` | Delete a subject |
| `GET` | `/api/tasks` | Retrieve all tasks (with joined subject details) |
| `POST` | `/api/tasks` | Create a new study task |
| `PUT` | `/api/tasks/:id` | Update task details or toggle completion |
| `DELETE` | `/api/tasks/:id` | Delete a task |

---

## 🧠 Smart Study Planner: The Algorithm (Viva Explanation)

During your project viva or presentation, explain the prioritization formula clearly:

$$\text{Priority Score} = \text{Urgency}(days) + \text{Complexity}(difficulty) + \text{Gap}(syllabus) + \text{TaskBonus}$$

1. **Exam Proximity (Urgency - Max 50 pts):**
   - $\le 0$ days: 50 pts (Exam today or overdue)
   - $1 - 2$ days: 48 pts (Immediate crisis)
   - $3 - 5$ days: 40 pts (High proximity)
   - $6 - 10$ days: 30 pts (Approaching)
   - $> 10$ days: 10–20 pts (Sufficient runway)

2. **Subject Complexity (Difficulty - Max 30 pts):**
   - **Hard:** 30 pts (Requires multiple revisions & cognitive focus)
   - **Medium:** 20 pts (Standard revision)
   - **Easy:** 10 pts (Quick brush-up)

3. **Syllabus Gap (Max 30 pts):**
   - Calculated as: `( (100 - Syllabus_Completion) / 100 ) * 30`
   - Example: 20% covered leaves an 80% gap $\rightarrow$ $+24$ priority points!

4. **Study Duration Rules:**
   - **Critical ($\ge 75$ pts):** 2.5 to 3.0 Hours/day
   - **High ($55 - 74$ pts):** 2.0 Hours/day
   - **Medium ($35 - 54$ pts):** 1.0 to 1.5 Hours/day
   - **Low ($< 35$ pts):** 45 Minutes/day

---

## 📤 Uploading to GitHub

1. Open your terminal in `C:\Users\dell\Desktop\StudyFlow`.
2. Initialize git and commit:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: StudyFlow complete full-stack project"
   ```
3. Create a new public or private repository on [GitHub](https://github.com/new) named `StudyFlow`.
4. Link and push:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/StudyFlow.git
   git push -u origin main
   ```

> ⚠️ **Deployment Note:**  
> GitHub repositories store and showcase your source code. To run a full-stack project live on the internet, static hosting like **GitHub Pages is not enough** because it cannot run Node.js/Express servers or maintain a local SQLite database.  
> To deploy live, host the backend on platforms like **Render**, **Railway**, or **Fly.io**, and host the frontend on **Vercel** or **Netlify**.

---

## 🎓 College Viva & Presentation Tips

1. **What is the problem statement?**
   - Students often suffer from poor exam scheduling, studying easy subjects first and neglecting difficult or imminent subjects until the night before the exam.
2. **How does StudyFlow solve it?**
   - It automates priority calculation using transparent multi-factor scoring (days remaining + syllabus gap + difficulty) to guide students daily.
3. **Why SQLite?**
   - Lightweight, zero-configuration, serverless, and stores persistent data locally without needing heavy external database server setups.
4. **Why React + Vite?**
   - Fast hot module replacement (HMR), component-driven UI architecture, and seamless state reactivity.
