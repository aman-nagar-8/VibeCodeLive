# "How TeachView Live Works" — Slide Notes & Design Guide

> **Slide Title**: How TeachView Live Works  
> **Subtitle**: Seamless 5-Stage Live Coding & Pedagogical Feedback Loop  
> **Audience**: Hackathon Judges, Technical Evaluators, and Educators  
> **Slide Format**: 16:9 Widescreen (PowerPoint / Keynote / Google Slides)

---

## 1. Five-Stage Workflow Overview

```
[ Stage 1: Setup ] ───► [ Stage 2: Join ] ───► [ Stage 3: Live Coding ]
                                                      ▲            │
                                     Guidance Loop    │            ▼
[ Stage 4: Monitor & Inspect ] ◄──────────────────────┴── [ Stage 5: AI Insights ]
```

### Stage 1: Instructor Creates a Meeting
* **User Action**: The instructor enters a session title and optional custom entry fields on the dashboard ([`app/meeting/create`](file:///c:/Users/AmanNagar/teachview-live/app/meeting/create)).
* **Platform Processing**: The backend (`POST /api/createmeeting`) generates a unique meeting slug and 8-character secure code (`slug-nanoid`), initializes the session in MongoDB, and signs an admin `socketAuth` token.
* **Output**: A shareable meeting URL (e.g., `/meeting/member/dsa-graphs-a8f9b2c1`) ready for distribution.

### Stage 2: Students Join the Classroom
* **User Action**: Students click the meeting link or enter the meeting code via the join portal ([`app/meeting/join`](file:///c:/Users/AmanNagar/teachview-live/app/meeting/join)).
* **Platform Processing**: The system validates session status (`POST /api/joinmeeting`), records membership in MongoDB, and establishes a secure WebSocket connection to the real-time server (`port 4000/3001`).
* **Output**: The student enters the dual-workspace layout (`@left` live teacher code viewer, `@right` Monaco code editor).

### Stage 3: Students Code and Participate
* **Student Experience**:
  * **Writing & Testing**: Students code in the Monaco Editor with syntax highlighting, auto-formatting, and multi-language support (JavaScript, Python, C++, Java).
  * **Execution**: Students click "Run", executing their code in sandboxed Docker containers via Judge0 CE (`POST /api/run`), seeing compilation outputs in real time.
  * **Dual-View Learning**: Students view the instructor's live broadcast code in their left panel while coding in their right panel.
  * **Live Classroom Chat**: Students ask questions and collaborate using the real-time chat room (`send-chat-message`).

### Stage 4: Instructor Monitors and Guides Students
* **Instructor Experience**:
  * **Live Class Grid**: The instructor dashboard displays live `UserCard` components for every connected student, showing real-time presence, run attempts, and error indicators.
  * **On-Demand Code Inspection**: When a student encounters difficulty, the instructor clicks **"See Code"**. The platform sends a lightweight WebSocket request (`request-student-code`) that fetches the student's live Monaco editor buffer in under 150ms without interrupting their flow.
  * **Zero-Interruption Visibility**: The student does not need to screen-share or push commits.

### Stage 5: AI-Generated Insights and Feedback Loop
* **Platform Telemetry**: A low-overhead client hook ([`useStudentTracking.js`](file:///c:/Users/AmanNagar/teachview-live/app/meeting/member/%5Bid%5D/@right/user-code/UseStudentTracking.js)) captures keystroke velocity, backspace ratios, paste events (>50 chars), idle pauses (>3 min), and tab switches using non-rendering React refs.
* **4-Point Diagnostic Snapshot**: Every 30 seconds (with an initial 5s warmup), the platform processes telemetry into a structured diagnostic card:
  1. **Status**: Real-time activity indicator (`coding`, `debugging`, `idle`, `not_started`).
  2. **Observed Progress**: Lines of code added, run count, test outputs achieved.
  3. **Identified Struggles**: Syntax/runtime error loops (`SAME_ERROR_REPEATED`), long pauses on a single line (`STUCK_ON_LINE`).
  4. **Actionable Advice**: Pedagogical hint generated for the teacher (e.g., *"Student hit 3 consecutive IndexError exceptions on line 14; prompt them to check array boundaries"*).
* **The Interaction Loop**: With one click, the instructor can broadcast a code snippet (`send-code`) or send targeted advice via classroom chat, completing the continuous learning loop.

---

## 2. Pedagogical Framing: Activity Indicators vs. Intent

> [!IMPORTANT]
> **Hackathon Presentation Best Practice**: TeachView Live is a **supportive teaching platform**, not a punitive proctoring tool.
>
> In your presentation:
> - Frame telemetry (such as tab-switching or large pastes) as **signals of student struggle or external research**, not definitive proof of misconduct.
> - Emphasize that AI snapshots provide **context for early pedagogical intervention**, enabling instructors to rescue students before they fall behind.

---

## 3. Slide Visual Design Specification (16:9)

| Visual Element | Specification |
|---|---|
| **Canvas Ratio** | 16:9 Widescreen |
| **Color Palette** | • Background: Dark Matte (`#0f0f0f` / `#18181b`)<br/>• Instructor Accent: Sky Blue (`#38bdf8`)<br/>• Student Accent: Indigo / Periwinkle (`#818cf8`)<br/>• Platform & Real-Time: Emerald Mint (`#34d399`)<br/>• AI Insights & Diagnostic: Amber Gold (`#f59e0b`)<br/>• Guidance Feedback Loop: Rose / Coral (`#f43f5e`) |
| **Typography** | • Title: 32pt Bold (Rubik / Inter / Geist Sans)<br/>• Stage Headers: 16pt Semi-Bold<br/>• Card Bullet Points: 11–12pt Regular<br/>• Role Labels: 10pt Uppercase Bold |
| **Connector Rules** | • **Solid Green Arrows (`==>`)**: Primary sequential forward journey.<br/>• **Dotted Pink/Rose Loop (`-.->`)**: Returning feedback loop from Instructor to Students. |
| **Icons Used** | 👨‍🏫 Instructor · 👨‍🎓 Student · ⚡ TeachView Real-Time · 🤖 AI Telemetry · 💬 Chat · 🔍 Inspection |

---

## 4. Current Implementation Status vs. Future Enhancements

### Currently Implemented & Verified in Codebase
* ✅ Instant meeting creation with custom slug and dynamic joining codes.
* ✅ Multi-student classroom joining with dual-token authentication and guest support.
* ✅ Monaco code editor with multi-language execution (Judge0 CE Docker sandboxes).
* ✅ 1-to-many live instructor code and terminal output broadcasting (`send-code`).
* ✅ Low-overhead DOM telemetry hook capturing keystrokes, backspace ratios, pastes, idle times, and tab switches without re-renders.
* ✅ 4-point student diagnostic snapshot generation via Anthropic Claude 3.5 Sonnet / Heuristic engine.
* ✅ 1-to-1 on-demand student code inspection (`request-student-code` ➔ `receive-student-code`).
* ✅ Full real-time classroom chat with in-memory persistence (`roomChatMessages`).

### Planned Future Enhancements (Mentioned separately if asked by judges)
* 🔮 **Automated Unit Test Evaluation**: Instructor-uploaded test suites running against student code in background workers.
* 🔮 **Audio/Video Breakout Channels**: WebRTC integration for direct 1-on-1 voice guidance within the coding workspace.
* 🔮 **Historical Class Analytics**: Longitudinal retention and struggle tracking across multiple semester sessions.
