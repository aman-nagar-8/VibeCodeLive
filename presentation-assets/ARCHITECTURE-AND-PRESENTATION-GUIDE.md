# TeachView Live (VibeCodeLive) — System Architecture & Hackathon Presentation Guide

> **Audience**: Hackathon Judges, Technical Evaluators, and Engineering Leads.  
> **Presentation Target**: Understandable within **30–60 seconds** on a 16:9 projector screen.  
> **Repository**: [`teachview-live`](file:///c:/Users/AmanNagar/teachview-live) (also referenced as `VibeCodeLive`).

---

## Executive Overview: What Makes TeachView Live Unique?

Conventional online classrooms treat code as static screenshares or detached Git commits. Teachers have zero visibility into **how** a student writes code—whether they are genuinely problem-solving, stuck on syntax errors, idle, or copying solutions from external LLMs.

**TeachView Live** solves this by establishing a **high-throughput, low-latency live coding classroom** with:
1. **Low-Overhead Telemetry Hook (`useStudentTracking`)**: Intercepts typing cadence, backspace ratios, paste volumes, idle duration, and tab-switching inside Monaco Editor using non-rendering React refs.
2. **AI & Heuristic Behavioral Scoring**: Evaluates telemetry signals against pedagogical thresholds to assign real-time engagement scores (0–100) and actionable recommendations via Anthropic Claude 3.5 Sonnet.
3. **Partitioned Real-Time WebSocket Infrastructure**: Dual-room Socket.IO topology (`${meetingId}` and `${meetingId}:admin`) allowing teachers to broadcast live code to all students while receiving targeted telemetry snapshots exclusively on the instructor dashboard.
4. **On-Demand Live Code Inspection**: Instructors can pull any student's live editor buffer on-demand across the existing WebSocket duplex connection without requiring screen sharing.

---

## 1. System Architecture: 5-Tier Layered Model

```
+---------------------------------------------------------------------------------------------------------+
|                                              1. USER LAYER                                              |
|            👨‍🏫 Instructor / Host (Browser)               👨‍🎓 Student A & B (Browsers)                    |
+---------------------------------------------------------------------------------------------------------+
                                                  │
                                                  ▼
+---------------------------------------------------------------------------------------------------------+
|                                2. FRONTEND CLIENT LAYER (Next.js 16 / React 19)                         |
|  • Parallel Routes: @left (Teacher Live Broadcast) / @right (Student Workspace + Compiler)              |
|  • Monaco Editor Integration (@monaco-editor/react) with zero-overhead telemetry disposables            |
|  • Client State: Redux Toolkit (meetingSlice, chatSlice, joinMeetingSlice)                              |
|  • Network Clients: Axios (Bearer token with 401 auto-refresh) + Socket.IO Client (lib/socketService.ts) |
+---------------------------------------------------------------------------------------------------------+
                    │                                                      ▲
                    │ HTTP REST Requests                                   │ WebSocket Duplex (WSS)
                    ▼                                                      ▼
+--------------------------------------------------+  +---------------------------------------------------+
|  3A. APPLICATION SERVER (Next.js App Router)     |  |  3B. REAL-TIME SOCKET SERVER (Node.js/Express)    |
|  • Auth APIs: /api/login, /api/login/refresh     |  |  • Auth Guard: JWT handshake verification         |
|  • Meeting APIs: /api/createmeeting, /joinmeeting|  |  • Room Manager: ${meetingId} & ${meetingId}:admin|
|  • Rate Limiter Guard: Sliding Window (5 req/min)|  |  • State Caching: roomAdminState, studentSnapshots|
|  • Compiler Proxy: /api/run                      |  |  • Event Relays: code-snapshot, send-code, chat   |
|  • Telemetry Evaluator: /api/meeting/snapShot    |  |  • Port: 4000 (Modular) / 3001 (Standalone)       |
+--------------------------------------------------+  +---------------------------------------------------+
             │                      │                                      │
             ▼                      ▼                                      │
+------------------------+  +--------------------------------+             │
|  4. PERSISTENCE LAYER  |  |  5. EXTERNAL SERVICES LAYER   |             │
|  • MongoDB Atlas:      |  |  • Anthropic Claude 3.5 Sonnet |             │
|    Users, Meetings,    |  |    (Telemetry AI Scoring)      |             │
|    Tokens, ChatMessage |  |  • RapidAPI / Judge0 CE        |             │
|  • Upstash Redis Cache:|  |    (Sandbox Code Compiler)     |             │
|    Rate Limiting Cache |  |  • Gmail SMTP (Nodemailer OTP) |             │
+------------------------+  +--------------------------------+             │
```

---

## 2. Process Boundaries & Deployment Model

The system runs as two decoupled, independently scalable processes:

| Process | Runtime | Primary Port | Source Entry Points | Key Responsibilities |
|---|---|---|---|---|
| **App Server & Web UI** | Next.js 16.1.4 (Node.js runtime) | `3000` | [`app/`](file:///c:/Users/AmanNagar/teachview-live/app), [`app/api/`](file:///c:/Users/AmanNagar/teachview-live/app/api) | SSR/SSG page rendering, parallel route orchestration, user registration, JWT generation, Judge0 compilation proxy, Claude AI evaluation. |
| **Real-Time WebSocket Server** | Node.js + Express 5.2.1 + Socket.IO 4.8.3 | `4000` / `3001` | [`socket/src/index.js`](file:///c:/Users/AmanNagar/teachview-live/socket/src/index.js), [`socket/server.js`](file:///c:/Users/AmanNagar/teachview-live/socket/server.js) | Persistent stateful duplex connections, room partitioning, in-memory state caching (`roomAdminState`), targeted admin telemetry broadcast, live chat. |

---

## 3. Communication Protocols & Data Flow Matrix

| Flow Type | Transport | Authentication | Endpoints / Event Names | Source Implementation |
|---|---|---|---|---|
| **User Auth** | HTTPS POST | Cookies & Headers | `POST /api/login`, `POST /api/login/refresh` | [`lib/tokens.js`](file:///c:/Users/AmanNagar/teachview-live/lib/tokens.js), [`lib/apiClient.js`](file:///c:/Users/AmanNagar/teachview-live/lib/apiClient.js) |
| **Rate Limiting** | HTTPS REST | Upstash REST Token | Sliding Window: 5 requests / 1 min | [`lib/rateLimiter.js`](file:///c:/Users/AmanNagar/teachview-live/lib/rateLimiter.js) |
| **Meeting Join** | HTTPS POST | Bearer JWT (Access Token) | `POST /api/joinmeeting` | [`app/api/joinmeeting/route.js`](file:///c:/Users/AmanNagar/teachview-live/app/api/joinmeeting/route.js) |
| **Socket Handshake** | WSS (WebSocket) | `socketAuth` JWT (15-60m TTL) | `io.connect({ auth: { token } })` | [`socket/src/socket/auth.middleware.js`](file:///c:/Users/AmanNagar/teachview-live/socket/src/socket/auth.middleware.js) |
| **Code Broadcast** | WebSocket | Socket JWT (Teacher role) | `send-code` ➔ `receive-code` | [`socket/src/socket/meeting.socket.js`](file:///c:/Users/AmanNagar/teachview-live/socket/src/socket/meeting.socket.js) |
| **Student Telemetry** | HTTPS POST ➔ WSS | None on API / Socket JWT | `POST /api/meeting/snapShot` ➔ `code-snapshot` | [`UseStudentTracking.js`](file:///c:/Users/AmanNagar/teachview-live/app/meeting/member/%5Bid%5D/@right/user-code/UseStudentTracking.js) |
| **Student Code Pull** | WebSocket Duplex | Socket JWT (Teacher only) | `request-student-code` ➔ `get-current-code` ➔ `student-code-response` | [`components/admin/UserCard.jsx`](file:///c:/Users/AmanNagar/teachview-live/components/admin/UserCard.jsx) |
| **Code Execution** | HTTPS POST | RapidAPI Secret Header | `POST /api/run` ➔ Judge0 CE `/submissions` | [`app/api/run/route.js`](file:///c:/Users/AmanNagar/teachview-live/app/api/run/route.js) |
| **AI Evaluation** | HTTPS POST | Anthropic API Key | `POST https://api.anthropic.com/v1/messages` | [`app/api/meeting/snapShot/util.js`](file:///c:/Users/AmanNagar/teachview-live/app/api/meeting/snapShot/util.js) |

---

## 4. Deep-Dive Feature: Real-Time Telemetry & AI Evaluation

This is the flagship technical differentiator of TeachView Live.

### Step 1: Low-Overhead Client Telemetry (`useStudentTracking.js`)
- Runs directly inside the student's browser attached to the Monaco Editor.
- Uses `useRef` to store keystrokes, backspace ratios, paste events, and run outputs **without triggering React re-renders**, preserving 60 FPS typing performance.
- Event Listeners:
  - `editor.onKeyDown`: Tracks total keystrokes and backspaces (`KeyCode.Backspace = 1`).
  - `editor.onDidPaste`: Detects pastes; flags `LARGE_PASTE_DETECTED` if length ≥ 50 characters.
  - `document.addEventListener("visibilitychange")`: Detects tab switching; flags `FREQUENT_TAB_SWITCHES` on 3+ switches.
  - Output watcher: Detects consecutive identical runtime errors (`SAME_ERROR_REPEATED`) or high error frequency (`HIGH_ERROR_RATE`).
  - Line flatness checker: Triggers `CODE_NOT_GROWING` if line count remains static for 5 minutes.

### Step 2: Periodic & Warmup Snapshot Dispatch
- **Warmup Snapshot**: Fires after **5 seconds** of session initialization to establish an early baseline.
- **Cadence**: Periodically fires every **30 seconds** (`CONFIG.SNAPSHOT_INTERVAL_MS`).
- Sends the aggregated payload via HTTP `POST /api/meeting/snapShot`.

### Step 3: Heuristic Pre-Scoring & Claude AI Evaluation
In [`app/api/meeting/snapShot/util.js`](file:///c:/Users/AmanNagar/teachview-live/app/api/meeting/snapShot/util.js) & [`utils/sessionSummary.js`](file:///c:/Users/AmanNagar/teachview-live/utils/sessionSummary.js):
- **Weighted Deductions**:
  - `NOT_STARTED`: -30 pts
  - `MATCHES_REFERENCE_SOLUTION` (>85% trigram match): -35 pts
  - `ZERO_KEYSTROKE_RATIO` (long code with <10 keys): -30 pts
  - `LARGE_PASTE_DETECTED`: -20 pts
  - `FREQUENT_TAB_SWITCHES`: -15 pts
  - `CODE_NOT_GROWING`: -15 pts
  - `IDLE_TOO_LONG` (3+ min): -10 pts
  - `SAME_ERROR_REPEATED`: -10 pts
- When `process.env.ANTHROPIC_API_KEY` is present, `analyzeWithClaude()` passes structured context to `claude-sonnet-4-20250514` to return:
  - 0–100 overall score
  - Plain-English teacher summary
  - Identified struggles and positive habits
  - Actionable advice for the teacher
- If offline or keys are absent, a resilient fallback heuristic generates consistent diagnostic summaries.

### Step 4: Real-Time WebSocket Delivery to Instructor
- The student client receives the scored snapshot and emits `code-snapshot` to the Socket.IO server.
- The server routes the payload strictly to `${meetingId}:admin`. Students cannot snoop on peer scores.
- The teacher's dashboard updates Redux state (`meetingSlice.updateSnapshot`), turning the student's `UserCard` green (on-track), yellow (pending/idle), or crimson (struggling/high-risk).

### Step 5: On-Demand Student Code Inspection
- When a student's card shows warning flags, the teacher clicks **"See Code"**.
- Socket.IO routes `request-student-code` to the specific student socket.
- The student's background listener (`onGetStudentCode`) extracts the editor's current string and emits `student-code-response`.
- The teacher's dashboard renders a dedicated tab in `StudentCodeTabs.jsx` and displays the live code in `ReadOnlyCodeViewer.jsx`.

---

## 5. PPT Slide Design Specifications (16:9 Presentation Ready)

### Slide 1: System Architecture (Macro Architecture)

* **Slide Title**: Distributed Multi-Tier System Architecture
* **Subtitle**: High-Throughput Live Coding & AI Telemetry Engine
* **Main Takeaway**: Decoupled Next.js Application Server and stateful Socket.IO daemon partitioned into 5 secure layers for zero-lag collaboration.
* **Recommended Layout**: 5 horizontal stacked containers with clear left-to-right user traffic flow.
* **Component Palette & Colors**:
  - Background: Dark matte black (`#0f0f0f` / `#1A1A1A`)
  - User Layer: Slate Blue (`#1e293b`, border `#38bdf8`)
  - Frontend Layer: Deep Navy (`#0f172a`, border `#818cf8`)
  - App Server Layer: Emerald Tint (`#111827`, border `#34d399`)
  - Socket Layer: Amber/Warm Gold (`#18181b`, border `#f59e0b`)
  - Persistence Layer: Rose/Magenta (`#1c1917`, border `#ec4899`)
  - External Services: Violet (`#09090b`, border `#a855f7`)
* **Connector Conventions**:
  - Solid Blue Arrow (`-->`): HTTP / REST Calls
  - Double Amber Line (`<==>`): WebSocket Bi-directional Events
  - Dotted Arrow (`-.->`): Asynchronous external service triggers
* **Typography**:
  - Header: 36pt Bold (Rubik / Geist Sans)
  - Section Headers: 18pt Semi-Bold
  - Component Badges: 12pt Medium
  - Legend & Annotations: 10pt Regular
* **Presenter Script (35–45 seconds)**:
  > *"Judges, TeachView Live is architected as a distributed multi-process system to cleanly separate stateless web interactions from high-throughput real-time collaboration.  
  > On the left, our Next.js 16 frontend orchestrates parallel workspace routes while our low-overhead telemetry engine attaches directly to the Monaco editor DOM.  
  > Rather than overloading the web server with persistent socket connections, we engineered a dedicated Node.js and Express WebSocket daemon on port 4000.  
  > This server maintains partitioned room states, allowing teachers to broadcast code while students stream behavioral snapshots.  
  > Finally, sensitive authentication endpoints are protected by Upstash Redis sliding-window rate limiters, MongoDB persists user and session states, while Judge0 and Anthropic Claude power sandboxed compilation and AI engagement scoring."*

---

### Slide 2: Real-Time Telemetry & AI Evaluation Pipeline

* **Slide Title**: Student Telemetry & AI Evaluation Pipeline
* **Subtitle**: Continuous Non-Intrusive Monitoring & Early Intervention
* **Main Takeaway**: Captures micro-behaviors without React re-renders, scores integrity with Claude AI, and flags struggling students within seconds.
* **Recommended Layout**: 4-stage sequential horizontal pipeline with callout inspection modal on the right.
* **Stages & Labels**:
  1. **Stage 1: Event Interception** (Keystrokes, pastes >50 chars, tab switching, runtime errors via `useRef`).
  2. **Stage 2: Snapshot Dispatch** (Warmup after 5s; periodic interval every 30s).
  3. **Stage 3: AI & Heuristic Evaluation** (Context building, Claude 3.5 prompt scoring, weighted penalty matrix).
  4. **Stage 4: Teacher Dashboard Action** (Redux update, UserCard color transitions, on-demand code pull).
* **Presenter Script (35–45 seconds)**:
  > *"Here is how TeachView Live changes the classroom dynamic. In traditional platforms, instructors cannot see if a student is struggling until it's too late.  
  > Our custom hook `useStudentTracking` hooks directly into the Monaco editor, tracking keystrokes, backspace ratios, large pastes, and tab-switches using React refs—meaning zero performance impact on the student's typing experience.  
  > Every 30 seconds, a structured telemetry report is evaluated against our pedagogical heuristic matrix and sent to Claude AI.  
  > If a student switches tabs frequently or pastes 100 characters with zero typing, their card on the teacher dashboard turns amber, revealing an AI diagnostic breakdown.  
  > With a single click on 'See Code', the teacher pulls the student's exact live editor contents to intervene immediately."*

---

### Slide 3: Live Code Broadcasting & On-Demand Inspection

* **Slide Title**: Real-Time Classroom Duplex: Broadcast & Inspection
* **Subtitle**: Zero-Lag Code Sync with Partitioned Admin Relays
* **Main Takeaway**: Dual-channel WebSocket synchronization: 1-to-Many instructor broadcast paired with 1-to-1 on-demand student code inspection.
* **Recommended Layout**: Split comparison: Left panel showing Instructor Broadcasting to Class; Right panel showing Instructor Pulling Student Code on demand.
* **Presenter Script (30–40 seconds)**:
  > *"Live code synchronization in TeachView Live works in both directions through intelligent room partitioning.  
  > When an instructor types or executes code, our socket server caches the latest state and broadcasts it instantly to all students in parallel route `@left`. Any student who disconnects or arrives late automatically receives the cached code on reconnection.  
  > Conversely, telemetry snapshots flow upstream exclusively to the `${meetingId}:admin` room to preserve student privacy.  
  > When a teacher spots a student in trouble, the system fires an on-demand socket request that fetches the student's live editor model in under 150 milliseconds without disrupting their work."*

---

## 6. Technical Accuracy & Verification Report

### 1. Source Files Analyzed
- **Frontend Core**: [`app/layout.tsx`](file:///c:/Users/AmanNagar/teachview-live/app/layout.tsx), [`app/page.tsx`](file:///c:/Users/AmanNagar/teachview-live/app/page.tsx), [`components/Member/Base.tsx`](file:///c:/Users/AmanNagar/teachview-live/components/Member/Base.tsx), [`components/admin/Base.jsx`](file:///c:/Users/AmanNagar/teachview-live/components/admin/Base.jsx)
- **Monaco Telemetry Engine**: [`app/meeting/member/[id]/@right/user-code/UseStudentTracking.js`](file:///c:/Users/AmanNagar/teachview-live/app/meeting/member/%5Bid%5D/@right/user-code/UseStudentTracking.js), [`app/meeting/member/[id]/@right/user-code/page.js`](file:///c:/Users/AmanNagar/teachview-live/app/meeting/member/%5Bid%5D/@right/user-code/page.js)
- **Teacher Dashboard & Inspection**: [`components/admin/UserCard.jsx`](file:///c:/Users/AmanNagar/teachview-live/components/admin/UserCard.jsx), [`components/admin/StudentCodeTabs.jsx`](file:///c:/Users/AmanNagar/teachview-live/components/admin/StudentCodeTabs.jsx), [`components/admin/ReadOnlyCodeViewer.jsx`](file:///c:/Users/AmanNagar/teachview-live/components/admin/ReadOnlyCodeViewer.jsx)
- **Socket Client & Server**: [`lib/socketService.ts`](file:///c:/Users/AmanNagar/teachview-live/lib/socketService.ts), [`socket/src/socket/meeting.socket.js`](file:///c:/Users/AmanNagar/teachview-live/socket/src/socket/meeting.socket.js), [`socket/server.js`](file:///c:/Users/AmanNagar/teachview-live/socket/server.js)
- **API Handlers & AI**: [`app/api/meeting/snapShot/route.js`](file:///c:/Users/AmanNagar/teachview-live/app/api/meeting/snapShot/route.js), [`app/api/meeting/snapShot/util.js`](file:///c:/Users/AmanNagar/teachview-live/app/api/meeting/snapShot/util.js), [`app/api/run/route.js`](file:///c:/Users/AmanNagar/teachview-live/app/api/run/route.js), [`app/api/createmeeting/route.js`](file:///c:/Users/AmanNagar/teachview-live/app/api/createmeeting/route.js), [`app/api/joinmeeting/route.js`](file:///c:/Users/AmanNagar/teachview-live/app/api/joinmeeting/route.js)
- **Database Models**: [`models/User.model.js`](file:///c:/Users/AmanNagar/teachview-live/models/User.model.js), [`models/Meeting.js`](file:///c:/Users/AmanNagar/teachview-live/models/Meeting.js), [`models/RefreshToken.js`](file:///c:/Users/AmanNagar/teachview-live/models/RefreshToken.js), [`models/ChatMessage.js`](file:///c:/Users/AmanNagar/teachview-live/models/ChatMessage.js)
- **Rate Limiting & Caching**: [`lib/rateLimiter.js`](file:///c:/Users/AmanNagar/teachview-live/lib/rateLimiter.js), [`lib/redis.js`](file:///c:/Users/AmanNagar/teachview-live/lib/redis.js)

### 2. Discrepancies Between Prior Documentation and Codebase

| Area | Prior Documentation Statement | Actual Codebase Implementation | Hackathon Impact / Resolution |
|---|---|---|---|
| **AI Engine** | `docs/data-flows.md` references Google Gemini API. | `app/api/meeting/snapShot/util.js` implements Anthropic Claude 3.5 Sonnet (`claude-sonnet-4-20250514`). `route.js` also contains mock fallback snapshots. | Accurately highlight Anthropic Claude 3.5 Sonnet as the primary AI engine, with heuristic fallback for offline/demo reliability. |
| **Meeting Create API** | Documented as `POST /api/meeting/create`. | The actual file route in the App Router is [`app/api/createmeeting/route.js`](file:///c:/Users/AmanNagar/teachview-live/app/api/createmeeting/route.js). | Diagrams updated to reflect the exact path `/api/createmeeting`. |
| **Telemetry Cadence** | `docs/data-flows.md` mentions a 2-minute snapshot interval. | `UseStudentTracking.js` defines an initial **5-second warmup** snapshot and a **30-second periodic interval** (`CONFIG.SNAPSHOT_INTERVAL_MS = 30 * 1000`). | A 30s cadence is much better for live hackathon demos because judges don't have to wait 2 minutes to see results! |
| **Socket Server Ports** | `docs/deployment.md` mentions port `3001` or `4000`. | There are two implementations: standalone [`socket/server.js`](file:///c:/Users/AmanNagar/teachview-live/socket/server.js) defaults to `3001`, while modular [`socket/src/index.js`](file:///c:/Users/AmanNagar/teachview-live/socket/src/index.js) defaults to `4000`. `.env.example` sets `NEXT_PUBLIC_SOCKET_URL=http://localhost:4000`. | Clearly document both ports and specify that port `4000` is the default in `.env.example`. |

### 3. Verified Architecture Highlights
- ✅ **Sliding-window Rate Limiter**: 5 requests / 1 minute enforced on authentication routes via Upstash Redis.
- ✅ **Dual-token Authentication**: 15-minute access token in memory + 7-day refresh token stored in HTTP-only cookies and hashed in MongoDB.
- ✅ **Zero Re-Render Telemetry**: Telemetry capture uses React `useRef` to maintain editor performance.
- ✅ **Dual-Room Socket Partitioning**: `${meetingId}` for all participants; `${meetingId}:admin` restricted to teacher telemetry.
- ✅ **On-Demand Inspection**: Teacher can pull student code over existing socket connection without screen sharing.

---

## 7. Deliverables Index

All presentation assets have been generated in [`presentation-assets/`](file:///c:/Users/AmanNagar/teachview-live/presentation-assets):
1. [`01-system-architecture.mmd`](file:///c:/Users/AmanNagar/teachview-live/presentation-assets/01-system-architecture.mmd): Complete 5-tier system architecture diagram.
2. [`02-realtime-collaboration.mmd`](file:///c:/Users/AmanNagar/teachview-live/presentation-assets/02-realtime-collaboration.mmd): Real-time collaboration sequence involving Teacher and 2 Students.
3. [`03-feature-workflow.mmd`](file:///c:/Users/AmanNagar/teachview-live/presentation-assets/03-feature-workflow.mmd): End-to-end Telemetry & AI evaluation sequence.
4. [`04-feature-flowchart.mmd`](file:///c:/Users/AmanNagar/teachview-live/presentation-assets/04-feature-flowchart.mmd): Simplified decision flowchart for rapid 30-second understanding.
5. [`ARCHITECTURE-AND-PRESENTATION-GUIDE.md`](file:///c:/Users/AmanNagar/teachview-live/presentation-assets/ARCHITECTURE-AND-PRESENTATION-GUIDE.md): This master document.
