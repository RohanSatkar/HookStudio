# HookStudio 🎬

### Short-Form Video Production & Hook Masterclass

HookStudio is a web-based learning and video production planning platform designed to help aspiring content creators, social media influencers and brand editors create engaging short-form videos for Instagram Reels, YouTube Shorts and other digital platforms.

The platform combines structured learning with practical creator tools to simplify the video production process, from developing an idea to preparing a complete shooting plan.

---

## 📌 Project Overview

- **Project Name:** HookStudio
- **Project ID:** 62
- **Developer:** Rohan Satkar
- **Project Type:** Internship Project
- **Category:** EdTech and Content Creation
- **Platform:** Responsive Web Application
- **Version:** 3.0

---

## 🎯 Problem Statement

Many aspiring content creators face difficulties when creating short-form videos due to a lack of knowledge about audience engagement, storytelling, scripting, video pacing and mobile cinematography.

Common challenges include:

- Difficulty creating attention-grabbing opening lines.
- Poor video structure and storytelling.
- Lack of knowledge about camera angles and lighting.
- Difficulty managing video duration.
- Limited access to structured learning resources.
- Lack of practical video production planning tools.

HookStudio aims to address these challenges by providing structured educational content and practical production tools within a single platform.

---

## 💡 Proposed Solution

HookStudio provides an interactive learning environment where users can learn short-form video production techniques and apply their knowledge through integrated creator tools.

Users can generate hook suggestions, prepare scripts, plan camera shots, practise delivery, manage projects and evaluate their creative work.

---

## 🚀 Key Features

### 1. User Authentication

- Email and password registration.
- Secure user login.
- User profile management.
- Optional guest access.
- Cloud backup and restoration.

### 2. Learning Management System

- Six structured learning modules.
- Twelve interactive lessons.
- Practical assignments.
- Knowledge assessment quizzes.
- Learning progress tracking.
- Bookmark functionality.

### 3. Hook Lab

- Topic-based hook suggestions.
- Five different hook formats.
- Editable opening lines.
- Rule-based writing evaluation.
- Hook improvement suggestions.

### 4. Script Studio

- Structured script creation.
- Multiple video duration options.
- Automatic time allocation.
- Estimated speaking duration.
- Script editing and management.

Supported video durations:

- 15 seconds
- 30 seconds
- 45 seconds
- 60 seconds

### 5. Storyboard Planner

- Scene-by-scene video planning.
- Camera direction planning.
- Visual storytelling preparation.
- Time-based scene organisation.
- Subtitle file generation.

### 6. Shooting Checklist

- Camera preparation.
- Lighting and framing checks.
- Audio quality checks.
- Equipment preparation.
- Final production review.

### 7. Rehearsal Timer

- Real-time rehearsal timer.
- Script pacing assistance.
- Pause and resume functionality.
- Duration monitoring.
- Adjustable reading text size.

### 8. Template Library

- Nine ready-to-use script templates.
- Category-based filtering.
- Template search functionality.
- Bookmark and reuse templates.

### 9. Project Management

- Create and manage multiple projects.
- Save and reopen drafts.
- Production plan export.
- Project self-assessment.
- Subtitle export in SRT format.

### 10. Admin Dashboard

- Administrator authentication.
- Learner progress monitoring.
- Dashboard statistics.
- Workshop creation and management.
- Quiz management for workshops.
- User feedback management.
- Backup access management.

---

## 📚 Learning Modules

| Module | Topic | Learning Objective |
|--------|-------|--------------------|
| 01 | Short-Form Foundations | Understand audiences and storytelling |
| 02 | Hook Mastery | Create engaging video openings |
| 03 | Scripting and Pacing | Structure and manage video duration |
| 04 | Mobile Cinematography | Learn framing, lighting and camera techniques |
| 05 | Editing and Accessibility | Improve editing and caption readability |
| 06 | Publishing and Review | Evaluate and improve video content |

---

## 🛠️ Technology Stack

| Technology | Purpose |
|------------|---------|
| React.js | Frontend development |
| JavaScript | Application logic |
| Tailwind CSS | Responsive styling |
| HTML5 | Web structure |
| CSS3 | User interface design |
| Supabase | Backend services |
| PostgreSQL | Database management |
| Supabase Auth | User authentication |
| Lucide React | Icons |
| esbuild | Application bundling |
| Git | Version control |
| GitHub | Source code management |
| Vercel | Deployment platform |

---

## 🏗️ System Architecture

HookStudio follows a component-based architecture consisting of three primary layers.

### Presentation Layer

- User interface
- Learning dashboard
- Creator tools
- Admin dashboard

### Application Layer

- Script timing calculations
- Hook generation logic
- Progress tracking
- Project management
- Form validation

### Data Layer

- Supabase authentication
- PostgreSQL database
- Browser local storage
- Cloud backup management

---

## 📂 Project Structure

```text
HookStudio/
│
├── src/
│   ├── main.jsx
│   ├── Workspace.jsx
│   └── style.css
│
├── web/
│   ├── media/
│   ├── index.html
│   ├── content.js
│   ├── logic.js
│   ├── robots.txt
│   └── sitemap.xml
│
├── supabase/
│   ├── setup.sql
│   └── owner.sql
│
├── tests/
│   ├── logic.test.cjs
│   └── db.mjs
│
├── .gitignore
├── build.mjs
├── package.json
├── package-lock.json
├── tailwind.config.cjs
├── vercel.json
├── Deploy-Windows.cmd
├── CREDITS.txt
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

- Node.js 22 or 24
- npm
- Git
- Supabase account for cloud features
- Vercel account for deployment

### Step 1 — Clone the Repository

```bash
git clone https://github.com/RohanSatkar/HookStudio.git
```

### Step 2 — Navigate to the Project

```bash
cd HookStudio
```

### Step 3 — Install Dependencies

```bash
npm ci
```

### Step 4 — Build the Application

```bash
npm run build
```

### Step 5 — Run Locally

```bash
npx serve dist
```

Open the localhost URL displayed in the terminal.

---

## 🗄️ Database Configuration

HookStudio uses Supabase and PostgreSQL for cloud-based functionality.

### Database Tables

| Table | Purpose |
|-------|---------|
| learners | Stores learner progress and project backups |
| workshops | Stores additional learning content and quizzes |
| feedback | Stores user feedback |
| owners | Manages administrator permissions |

### Supabase Setup

1. Create a project in Supabase.
2. Open the SQL Editor.
3. Execute the `supabase/setup.sql` file.
4. Enable email and password authentication.
5. Configure email confirmation and SMTP.
6. Configure the application environment variables.
7. Register the administrator account.
8. Replace the user ID placeholder in `owner.sql` and execute it.

### Environment Variables

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

Add these variables to the build environment or Vercel project settings.

Never expose database passwords, secret keys or service-role keys in the repository.

---

## 🔐 Security Features

- Role-based access control.
- Database-level permission checks.
- Protected administrative operations.
- User-specific cloud storage.
- Input validation.
- Backup conflict detection.
- Account data deletion functionality.

---

## 🧪 Testing

The project includes automated tests for application logic and database functionality.

Run the test suite using:

```bash
npm test
```

Testing covers:

- Script duration calculations.
- Hook generation.
- Writing evaluation.
- Quiz and curriculum validation.
- Database permissions.
- User data isolation.
- Workshop management.
- Feedback management.
- Backup and restoration operations.

---

## ☁️ Deployment

The application is configured for deployment on Vercel.

1. Sign in to Vercel.
2. Import the GitHub repository.
3. Select the project root directory.
4. Configure environment variables.
5. Deploy the application.

### Build Configuration

| Setting | Value |
|---------|-------|
| Framework Preset | Other |
| Build Command | npm run build |
| Output Directory | dist |
| Install Command | npm install |

The repository includes a `vercel.json` configuration file.

---

## 👥 Target Audience

- Beginner content creators
- Instagram Reel creators
- YouTube Shorts creators
- Social media managers
- Digital marketing students
- Freelance video editors
- Small business owners
- Brand content creators

---

## 🌟 Unique Value Proposition

HookStudio combines learning and practical video production planning within a single platform.

Its core advantages include:

- Beginner-friendly learning experience.
- Practical application of educational concepts.
- Mobile-first video production guidance.
- Integrated scripting and rehearsal tools.
- Structured production workflow.
- Accessible creator resources.
- Centralised project management.

---

## 📊 Project Status

| Component | Status |
|-----------|--------|
| Frontend Development | Implemented |
| Learning Modules | Implemented |
| Hook Generator | Implemented |
| Script Studio | Implemented |
| Storyboard Planner | Implemented |
| Rehearsal Timer | Implemented |
| Admin Dashboard | Implemented |
| Database Schema | Implemented |
| Authentication | Requires Supabase configuration |
| Cloud Storage | Requires Supabase configuration |
| Vercel Deployment | Pending |
| Production User Testing | Pending |

---

## 🔮 Future Enhancements

- AI-powered personalised hook recommendations.
- AI-based video analysis.
- Audience retention analytics.
- Multilingual learning support.
- Hindi and Marathi content assistance.
- React Native mobile application.
- Advanced instructor dashboard.
- Course completion certificates.
- Collaborative project management.
- Community discussion platform.
- Premium learning programmes.

---

## 📖 Project Documentation

A detailed 62-page Product Requirements Document (PRD) has been prepared covering:

- Product vision and objectives.
- Competitor analysis.
- Functional requirements.
- Technical requirements.
- User journeys.
- Database architecture.
- Security requirements.
- Testing strategies.
- Future development roadmap.

---

## 👨‍💻 Developer

**Rohan Satkar**

Engineering Student 

GitHub: [RohanSatkar](https://github.com/RohanSatkar)

---

## Acknowledgements

This project was developed as part of an internship assignment focused on short-form video production, creator education and practical digital content creation.

AI-assisted development tools were used for research, documentation, implementation and testing.

Third-party media and asset credits are documented in CREDITS.txt.

---

© 2026 HookStudio | Developed by Rohan Satkar
