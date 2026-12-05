ET5001 — Foundations of Innovation and Entrepreneurship
Five-Day Intensive Teaching & Assessment Package
7–11 December 2026 · NTUpreneur

LIVE WEBSITE
------------
https://lerwen2018.github.io/et5001-intensive/

FACILITATOR DASHBOARD
---------------------
https://lerwen2018.github.io/et5001-intensive/dashboard.html
Local-only tool: import student CSVs, match pre/post codes, view section
averages, track the eight teams, and export a Google Sheets-ready summary.
No student data is uploaded to the site.

CONTENTS
--------
index.html
    The course website: overview, five-day plan, assessment, pre/post
    surveys, QR access, landscape cards, student preparation and downloads.

dashboard.html
    Facilitator dashboard: survey overview, team progress, Google Forms /
    Sheets configuration, question blueprint and CSV exports.

01_ET5001_Teaching_and_Assessment_Plan.docx
    Faculty-facing master document: course architecture, assessment briefs,
    the simplified four-category rubric, day-by-day run sheets, teaching
    notes, student guide, survey blueprint and templates.

02_ET5001_Student_Pre-Course_Pack.docx
    Student-facing pre-course guide: what to bring, the five-day journey,
    assessment at a glance, pre/post survey instructions and QR code,
    customer discovery, AI rules and reflection prompts.

03_ET5001_Team_Workbook.docx
    Printable team templates: charter, framework canvas, interview guide,
    evidence log, landscape canvas, BMC, financial model, pitch storyboard,
    peer forms and reflection planner.

04_ET5001_Assessment_Gradebook.xlsx
    Gradebook with 40 students pre-loaded, assessment weights, team marks,
    peer averages, Individual Contribution Index (ICI) formulas, the
    four-category rubric summary, a quick marking sheet, grade scale and
    team planning sheet.

05_ET5001_Website_Print.pdf
    Print-ready PDF of the website.

06_ET5001_Survey_QR_Slides.pptx
    Three slides with QR codes for the pre-class survey, post-class survey
    and facilitator dashboard.

07_ET5001_Survey_Question_Blueprint.csv
    The 22 survey items, six sections and scales for copying into Google
    Forms or an LMS.

08_ET5001_Google_Forms_Setup.gs
    Google Apps Script that creates the pre-class form, the post-class form
    and two linked Google Sheets with all 22 items. Run setupET5001() once.

ET5001_Complete_Package.zip
    All teaching files in one archive.

ASSESSMENT AT A GLANCE
----------------------
Every component uses four categories, 25% each:
1. Opportunity & Insight — creative thinking; ILO 1, 2, 3, 4
2. Evidence & Viability — competence; ILO 4, 6
3. Communication & Influence — communication; ILO 3, 5, 7
4. Growth & Contribution — collaboration, resilience, care; ILO 5, 7

Components: participation 20%; individual reflection 30%; pitch 15%;
evaluation 15%; report 20%. The three team components are peer-adjusted
with the Individual Contribution Index (ICI).

SURVEYS
-------
The website includes pre-class and post-class versions of the same 22-item
survey, adapted from the ET5131 pre-course survey. Students use a 6-digit
matching code both times. Responses are stored in the browser and can be
downloaded as a CSV for submission, or imported into the facilitator
dashboard. If centralized collection is preferred, run 08_ET5001_Google_Forms_Setup.gs
in Google Apps Script, then paste the published URLs into assets/config.js
(or use the dashboard to generate config.js) and redeploy.

GOOGLE FORMS SETUP (5 MINUTES)
-------------------------------
1. Go to https://script.google.com and create a new project.
2. Replace Code.gs with 08_ET5001_Google_Forms_Setup.gs.
3. Run setupET5001() and authorise the script.
4. Open the "ET5001 Survey Setup" sheet or View → Logs to copy the two
   published form URLs and the two response-sheet URLs.
5. Paste the form URLs into assets/config.js (or use the dashboard's
   "Download config.js"), then redeploy the site. Students will see an
   "Official form" button on the matching survey tab.

QR CODES
--------
The pre/post survey QR code points to:
https://lerwen2018.github.io/et5001-intensive/#surveys
The dashboard QR code points to:
https://lerwen2018.github.io/et5001-intensive/dashboard.html

KEY ASSUMPTIONS TO CONFIRM
--------------------------
1. Dates: Monday 7 – Friday 11 December 2026, 08:30–17:50 daily.
2. Day 1 fireside chat: Shayak Mazumder, 7 Dec, 14:00–15:00, LHN-TR+12,
   The Arc. Confirm 40-seat class access.
3. Day 2 Adya workshop: 8 Dec, 09:00–17:00, LHN-TR+12. Confirm 40-seat
   capacity and whether the workshop is a closed cohort.
4. Day 5 cultural intelligence: 17:00–17:50 in class, with an optional
   10-minute continuation to 18:00.
5. Assessment: the outline's Team/Individual column says "Individual" for
   the Opportunity Pitch but the description says "team-based". This package
   treats it as a team submission with peer adjustment.

Prepared for Dr Lerwen Liu · Draft v1.2 · 6 December 2026
