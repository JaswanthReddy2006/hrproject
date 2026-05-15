from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_ALIGN_VERTICAL
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import datetime

doc = Document()

# Page margins
for section in doc.sections:
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1.25)
    section.right_margin = Inches(1.25)

def add_heading(doc, text, level=1, color=RGBColor(0x1E, 0x3A, 0x55)):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = p.add_run(text)
    run.bold = True
    run.font.color.rgb = color
    run.font.size = Pt(16 if level==1 else 13 if level==2 else 11)
    if level == 1:
        p.paragraph_format.space_before = Pt(18)
        p.paragraph_format.space_after = Pt(6)
        # Bottom border
        pPr = p._p.get_or_add_pPr()
        pBdr = OxmlElement('w:pBdr')
        bottom = OxmlElement('w:bottom')
        bottom.set(qn('w:val'), 'single')
        bottom.set(qn('w:sz'), '6')
        bottom.set(qn('w:space'), '1')
        bottom.set(qn('w:color'), '1E3A55')
        pBdr.append(bottom)
        pPr.append(pBdr)
    else:
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(4)
    return p

def add_body(doc, text, bullet=False):
    p = doc.add_paragraph()
    if bullet:
        p.style = 'List Bullet'
    run = p.add_run(text)
    run.font.size = Pt(11)
    run.font.color.rgb = RGBColor(0x2D, 0x3F, 0x55)
    p.paragraph_format.space_after = Pt(4)
    return p

def add_table_row(table, cells_data, header=False):
    row = table.add_row()
    for i, text in enumerate(cells_data):
        cell = row.cells[i]
        cell.text = text
        for para in cell.paragraphs:
            for run in para.runs:
                run.bold = header
                run.font.size = Pt(10)
                run.font.color.rgb = RGBColor(0xFF,0xFF,0xFF) if header else RGBColor(0x2D,0x3F,0x55)
        if header:
            tc = cell._tc
            tcPr = tc.get_or_add_tcPr()
            shd = OxmlElement('w:shd')
            shd.set(qn('w:val'), 'clear')
            shd.set(qn('w:color'), 'auto')
            shd.set(qn('w:fill'), '0F1C2E')
            tcPr.append(shd)

# ─── TITLE PAGE ───
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_before = Pt(60)
run = p.add_run("CHANDIGARH UNIVERSITY")
run.bold = True
run.font.size = Pt(20)
run.font.color.rgb = RGBColor(0x0F, 0x1C, 0x2E)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run("Department of Computer Science & Engineering")
run.font.size = Pt(13)
run.font.color.rgb = RGBColor(0x60, 0x7D, 0x99)

doc.add_paragraph()
doc.add_paragraph()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run("HRM PORTAL")
run.bold = True
run.font.size = Pt(32)
run.font.color.rgb = RGBColor(0x5B, 0x5F, 0xEF)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run("Next-Generation Human Resource Management System")
run.font.size = Pt(14)
run.font.color.rgb = RGBColor(0x60, 0x7D, 0x99)
run.italic = True

doc.add_paragraph()
doc.add_paragraph()

for label, value in [
    ("Course Code:", "HRM204"),
    ("Assessment:", "CA2 — Project Report"),
    ("Student Name:", "________________________"),
    ("Roll Number:", "________________________"),
    ("Submitted To:", "________________________"),
    ("Date:", datetime.date.today().strftime("%B %d, %Y")),
]:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r1 = p.add_run(f"{label}  ")
    r1.bold = True
    r1.font.size = Pt(11)
    r1.font.color.rgb = RGBColor(0x2D, 0x3F, 0x55)
    r2 = p.add_run(value)
    r2.font.size = Pt(11)
    r2.font.color.rgb = RGBColor(0x5B, 0x5F, 0xEF)

doc.add_page_break()

# ─── ABSTRACT ───
add_heading(doc, "Abstract")
add_body(doc, "The HRM Portal is a full-stack, gamified Human Resource Management web application designed to streamline workforce operations. It enables three distinct roles — HR Admin, Team Lead, and Employee — to collaborate on task management, performance evaluation, and organizational analytics through a modern, responsive interface. The system incorporates an automated points engine that rewards task completion based on speed, quality, difficulty, and streak bonuses, promoting productivity and transparency within the organization.")

doc.add_paragraph()

add_heading(doc, "1. Introduction")
add_body(doc, "Human Resource Management (HRM) is the backbone of any successful organization. Traditional HR systems are often siloed, manual, and opaque. This project presents the HRM Portal — a modern, gamified solution built using React.js (Vite), Tailwind CSS, and Recharts, with Gemini AI integration. The portal provides a unified platform where:")
for item in ["HR Admins manage salaries, approve performance points, and generate AI-driven reports.", "Team Leads assign tasks, write evaluations, and monitor team performance.", "Employees complete tasks, track streaks, and view leaderboards."]:
    add_body(doc, item, bullet=True)

add_heading(doc, "2. Objectives")
for item in [
    "Design a role-based access control (RBAC) system for three user types.",
    "Implement a gamified task and points engine with automated scoring.",
    "Provide real-time analytics through interactive dashboards and charts.",
    "Integrate a Gemini AI chatbot for contextual HR assistance.",
    "Ensure financial privacy — only HR and the individual Employee can view salary data.",
    "Create a responsive, premium UI with a dark-navy sidebar and light content area.",
]:
    add_body(doc, item, bullet=True)

add_heading(doc, "3. System Design")
add_heading(doc, "3.1 Architecture Overview", level=2)
add_body(doc, "The application follows a Single-Page Application (SPA) architecture using React Router v7 for client-side routing. State is managed at the MainLayout component level and passed via props. The system is designed to be backend-agnostic, enabling easy migration to a REST API.")

add_heading(doc, "3.2 Role-Based Access Control", level=2)
table = doc.add_table(rows=1, cols=4)
table.style = 'Table Grid'
add_table_row(table, ["Feature", "HR Admin", "Team Lead", "Employee"], header=True)
rows = [
    ["Dashboard", "✓ Full", "✓ Team view", "✓ Personal"],
    ["Tasks — Assign", "✓", "✓", "✗"],
    ["Tasks — Complete", "✗", "✗", "✓"],
    ["Performance Review", "✓ Approve", "✓ Submit", "✓ View own"],
    ["Salary View", "✓ All", "✗ No Access", "✓ Own only"],
    ["Grace Points", "✓ Award", "✗", "✗"],
    ["Leaderboard", "✓", "✓", "✓"],
    ["Compare Tool", "✓", "✓", "✓"],
    ["AI Chatbot", "✓", "✓", "✓"],
]
for r in rows:
    add_table_row(table, r)

doc.add_paragraph()

add_heading(doc, "4. Key Features")
add_heading(doc, "4.1 Gamified Points Engine", level=2)
add_body(doc, "Tasks are scored automatically based on four parameters:")
for item in [
    "Base Points — Determined by difficulty: Easy (10), Medium (25), Hard (40), Critical (60).",
    "Speed Bonus — Awarded when tasks are completed ahead of ETA. Penalty applied for late submissions.",
    "Quality Bonus — Derived from the Team Lead's star rating (1–5 stars → up to +10 pts).",
    "Streak Bonus — Consecutive early completions trigger multipliers: 3-streak (+20%), 5-streak (+35%), 10-streak (+50%).",
]:
    add_body(doc, item, bullet=True)

add_heading(doc, "4.2 Two-Stage Review Workflow", level=2)
add_body(doc, "Points are not awarded automatically. The workflow requires:")
for s in ["Team Lead submits a qualitative review (rating + notes).", "Task moves to 'Awaiting HR Approval' state.", "HR Admin reviews the provisional breakdown and approves final points.", "Employee's score and streak are updated only after HR approval."]:
    add_body(doc, s, bullet=True)

add_heading(doc, "4.3 Grace Points", level=2)
add_body(doc, "HR Admins can award special Grace Points for exceptional contributions outside the task system (e.g., client presentations, critical incident response). These appear separately in the performance report and on the leaderboard.")

add_heading(doc, "4.4 Leaderboard & Compare Tool", level=2)
add_body(doc, "The leaderboard ranks all employees by total points with a podium view for the top 3. Clicking any employee reveals a quick-stats modal. The Compare tool renders a side-by-side Radar Chart and head-to-head table (Points, Streak, Attendance, Tasks Done, On-Time rate).")

add_heading(doc, "4.5 AI-Powered Chatbot", level=2)
add_body(doc, "A floating chatbot powered by Google Gemini 2.0 Flash is embedded in the portal. It is context-aware — it receives a summary of employee stats and task status with every query, allowing it to answer questions like 'Who is the top performer?' or 'How are streaks calculated?'")

add_heading(doc, "5. Technology Stack")
table2 = doc.add_table(rows=1, cols=3)
table2.style = 'Table Grid'
add_table_row(table2, ["Layer", "Technology", "Purpose"], header=True)
for r in [
    ["Frontend Framework", "React 18 + Vite", "SPA with fast HMR"],
    ["Routing", "React Router v7", "Client-side navigation"],
    ["Styling", "Tailwind CSS v4 + Custom CSS", "Utility + design tokens"],
    ["Charts", "Recharts", "Bar, Area, Radar charts"],
    ["AI Integration", "Google Gemini 2.0 Flash API", "Contextual HR chatbot"],
    ["Typography", "Inter (Google Fonts)", "Premium readability"],
    ["Icons", "Unicode Emoji", "Sidebar & UI icons"],
    ["State Management", "React useState (prop drilling)", "Demo in-memory state"],
]:
    add_table_row(table2, r)

doc.add_paragraph()

add_heading(doc, "6. Module Descriptions")
modules = [
    ("Dashboard", "Role-specific landing page. HR/Lead sees team overview with charts. Employee sees personal stats, salary summary, peer radar comparison, and task history."),
    ("Tasks Page", "Full task lifecycle management: Assign → In Progress → Awaiting Lead Review → Awaiting HR Approval → Reviewed. Filters by status, priority, and difficulty."),
    ("Reviews Page", "Team Leads submit qualitative reviews. HR Admins see provisional points breakdowns and approve them. Employees can generate their own AI performance report."),
    ("Salary Page", "Visible only to HR and the individual Employee. Displays base salary, bonuses, deductions, and net pay in Indian Rupees (INR) with realistic values."),
    ("Attendance Page", "Managers mark daily attendance (Present/Absent/Leave) for each employee. Employees view their own attendance history."),
    ("Leaderboard", "Real-time rankings with animated podium, progress bars, and a click-to-view stats modal for any employee."),
    ("Compare Tool", "Radar chart and stat table for head-to-head performance comparison between any two employees."),
    ("HR Helpdesk", "Employees submit anonymous or named tickets. HR Admins view all tickets and post resolutions."),
    ("AI Chatbot", "Floating 🤖 button opens a Gemini-powered chat panel with quick-question shortcuts and markdown rendering."),
]
for name, desc in modules:
    p = doc.add_paragraph()
    r1 = p.add_run(f"{name}: ")
    r1.bold = True
    r1.font.size = Pt(11)
    r1.font.color.rgb = RGBColor(0x5B, 0x5F, 0xEF)
    r2 = p.add_run(desc)
    r2.font.size = Pt(11)
    r2.font.color.rgb = RGBColor(0x2D, 0x3F, 0x55)
    p.paragraph_format.space_after = Pt(5)

add_heading(doc, "7. UI/UX Design Principles")
for item in [
    "Dual-tone Theme: Dark navy sidebar (#0F1C2E) paired with warm white content area (#F0F4F8) for clear visual hierarchy.",
    "Glassmorphism Login: Animated mesh background with frosted-glass card and glowing indigo accents.",
    "Micro-animations: Cards lift on hover, buttons have depth transitions, charts animate on load.",
    "Premium Typography: Inter font with precise weight and letter-spacing for a modern SaaS feel.",
    "Color Coding: Indigo-violet (primary), Emerald (success), Amber (warnings/streaks), Rose (errors), Pink (HR/grace).",
    "Responsive Sidebar: Collapsible to icon-only mode for maximizing content space.",
]:
    add_body(doc, item, bullet=True)

add_heading(doc, "8. Salary & Financial Features")
add_body(doc, "All financial data is formatted in Indian Rupees (INR) using the Intl.NumberFormat API with the 'en-IN' locale. Sample salary ranges:")
for item in ["Junior Employee: ₹38,000 base + ₹2,000 bonus", "Mid-level: ₹52,000 base + ₹6,000 bonus", "Senior Engineer: ₹75,000 base + ₹12,000 bonus"]:
    add_body(doc, item, bullet=True)
add_body(doc, "The Salary tab is completely removed from the Team Lead navigation — even direct URL access is blocked.")

add_heading(doc, "9. Limitations & Future Scope")
add_heading(doc, "9.1 Current Limitations", level=2)
for item in ["State is stored in memory only — refreshing the page resets all data.", "No real backend/database; all data is hardcoded as initial state.", "Authentication is demo-only (email: demo@gmail.com, password: 123)."]:
    add_body(doc, item, bullet=True)
add_heading(doc, "9.2 Future Enhancements", level=2)
for item in ["Integrate Node.js/Express backend with MongoDB for persistent storage.", "Implement JWT-based authentication with role verification.", "Add PDF export for performance reports.", "Introduce email notifications for task assignments and review completions.", "Build mobile app using React Native."]:
    add_body(doc, item, bullet=True)

add_heading(doc, "10. Conclusion")
add_body(doc, "The HRM Portal successfully demonstrates a modern approach to human resource management by combining gamification, AI assistance, and role-based access control in a visually premium interface. The two-stage review workflow ensures fairness in point allocation, while the leaderboard and compare tools promote healthy competition. The integration of the Gemini AI chatbot adds significant value by making the platform self-documenting and accessible to all user roles.")

add_heading(doc, "11. References")
for ref in [
    "React Documentation — https://react.dev",
    "React Router v7 — https://reactrouter.com",
    "Recharts Library — https://recharts.org",
    "Google Gemini API — https://ai.google.dev",
    "python-docx Library — https://python-docx.readthedocs.io",
    "Tailwind CSS v4 — https://tailwindcss.com",
    "Inter Font — https://fonts.google.com/specimen/Inter",
]:
    add_body(doc, ref, bullet=True)

doc.add_page_break()

# Signature Page
add_heading(doc, "Declaration & Signatures")
add_body(doc, "I hereby declare that the project 'HRM Portal' submitted as part of the course requirement is my own original work and has not been submitted elsewhere for any other degree or examination.")
doc.add_paragraph()
doc.add_paragraph()

table3 = doc.add_table(rows=3, cols=2)
table3.style = 'Table Grid'
cells_data = [
    ["Student Name:", "________________________"],
    ["Roll Number:", "________________________"],
    ["Signature:", "________________________"],
]
for i, (label, value) in enumerate(cells_data):
    row = table3.rows[i]
    row.cells[0].text = label
    row.cells[1].text = value
    for cell in row.cells:
        for para in cell.paragraphs:
            for run in para.runs:
                run.font.size = Pt(11)

doc.add_paragraph()
doc.add_paragraph()

p = doc.add_paragraph()
r = p.add_run("Faculty Supervisor Signature: ________________________")
r.font.size = Pt(11)
r.font.color.rgb = RGBColor(0x2D, 0x3F, 0x55)

p2 = doc.add_paragraph()
r2 = p2.add_run("Date: ________________________")
r2.font.size = Pt(11)

out = r"d:\project hrm\HRM204CA2_ProjectReport.docx"
doc.save(out)
print(f"Report saved: {out}")
