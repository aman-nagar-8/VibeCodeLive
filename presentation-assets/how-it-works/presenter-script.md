# Presenter Speech Scripts: "How TeachView Live Works"

> **Slide**: How TeachView Live Works (5-Stage Workflow Diagram)  
> **Target Speaking Time**: **35–45 seconds**  
> **Tone**: Confident, conversational, product-focused, and high-energy.

---

## 🎙️ Primary Hackathon Pitch Script (Recommended · ~38 Seconds)

*(Point to Stage 1 & 2 on the left)*  
> "The workflow begins in seconds: an instructor creates a live coding session, generating a shareable link that students use to instantly enter the classroom.

*(Point to Stage 3 in the center)*  
> Inside the workspace, students write and execute code in real time while following the teacher’s live broadcast code side-by-side. 

*(Point to Stage 4 & 5 on the right)*  
> But what makes TeachView Live transformative is what happens under the hood. As students code, our platform analyzes telemetry—like typing pace, repeated errors, and idle pauses—without slowing down their editor. Every thirty seconds, an AI diagnostic gives the teacher a clear four-point snapshot: who is on track, who is stuck, and exactly why.

*(Trace the feedback loop arrow returning to Stage 3)*  
> With a single click, the instructor can pull a struggling student’s live code, broadcast a targeted hint, or answer questions in chat.  
> It turns passive classrooms into a continuous, real-time learning loop."

---

## ⏱️ Quick Cue Cards (If Presenting from Notecards)

* **Stage 1 & 2 (Setup & Join · 8s)**:  
  *"Teacher creates session ➔ Students click link and connect instantly."*
* **Stage 3 (Live Coding · 10s)**:  
  *"Students code, run tests, and follow teacher's broadcast code side-by-side."*
* **Stage 4 & 5 (Monitoring & AI Insights · 12s)**:  
  *"Telemetry captures struggle signals ➔ AI delivers 4-point diagnostic snapshots to teacher dashboard."*
* **Feedback Loop (Intervention · 8s)**:  
  *"Teacher inspects live code with one click and pushes instant guidance back to students."*

---

## 🌟 15-Second Elevator Pitch Version

> "TeachView Live bridges the gap between students and teachers during live coding. Teachers create a room, students code in a browser IDE, and our platform translates micro-telemetry into actionable AI snapshots—empowering teachers to spot stuck students and intervene with live code hints before anyone falls behind."

---

## 🗣️ Anticipated Judge Questions & 10-Second Answers

**Q1: "Is this a surveillance or anti-cheating tool?"**  
> *"No, TeachView Live is a pedagogical assistance platform. Indicators like repeated errors or tab-switches aren’t used to penalize students—they are early warning signals that help teachers know when a student needs guidance."*

**Q2: "Does the telemetry slow down the student's typing?"**  
> *"Not at all. We engineered our tracking hook using non-rendering React refs and event disposables. Keystrokes are captured in a background buffer without causing React component re-renders, preserving full 60 FPS typing performance."*

**Q3: "Can students see each other's AI scores?"**  
> *"No. The WebSocket server partitions rooms: students only access classroom-wide broadcasts and chat, while all diagnostic snapshots are delivered exclusively to the teacher’s authenticated admin channel."*
