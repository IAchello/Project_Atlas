# Project Atlas

Version 2 is at the root of the repository; **version 1 is kept unchanged in the `v1/` folder**
(and under the git tag `v1.0`): `https://<user>.github.io/Project_Atlas/v1/`. The two versions keep
their projects separately in the browser; version 2 opens the version 1 project the first time it starts.


Project planning and contract management in the browser: WBS, Gantt chart, resources,
budget and cash flow, procurement plan, contracts. French / English.

Open `index.html`, or publish the repository with GitHub Pages (no build step, no server):
Settings > Pages > Source *Deploy from a branch* > choose the branch and `/ (root)` > Save.
The app is then at `https://<user>.github.io/Project_Atlas/`.
Projects are kept in the browser and saved to `.atlas` files.

## What it does

- **WBS and Gantt are one structure**: a box added in the WBS diagram is a task in the Gantt, and the reverse.
- **Project definition, stakeholders, risks** (version 2): project definition with results chain, logical framework
  with indicators and assumptions linked to WBS components, KPIs; stakeholder analysis grid, power / interest matrix,
  engagement sheets and communication plan; risk register with P × I matrix, response control plan, EMV reserves
  and issue log. All exported to Excel and the printed report.
- **Version 2.4**: a **start window** (create a new project, continue the kept one, upload a document, load an example)
  and a visual **stage chooser** for a new project (whole cycle, or start at Design, Definition, Planning, Contract
  management or Monitoring and control); the problem tree board now allows **several links per note**, link by dragging
  a round + handle, add a note above, below, left or right, pan with the right mouse button, select several notes with a
  frame or Ctrl + click, and change colours; a third Design panel, the **Results chain**, that feeds the logical
  framework; a second example, **Kalanga Safe Drinking Water in Rural Areas** (design, planning and earned value);
  procurement and consultant selection methods aligned on the World Bank Procurement Regulations, 7th edition
  (18 methods, with a methods guide; older files are converted on opening); interface in **Spanish, Portuguese and
  Swahili** besides English and French.
- **Version 2.3**: a **Design** category before Definition with a Miro-like **problem tree** board (sticky notes
  for the core problem, its causes and effects, moved and written live by every participant of a shared project)
  and an **objectives tree** (positive statement of each note) that builds the results chain of the logical framework;
  the contract detail is now the SETYM **contract planning form**, sections A to N (identification, parties, price and
  payment terms, provisional sums and contingency, price adjustment, schedule and milestones, securities and insurance,
  quality, performance / key personnel / ESHS, variation orders, claims with FIDIC deadlines, disputes, contract risks,
  approval and closure) with the automatic figures, alerts, a printable form and Excel sheets.
- **Version 2.2**: WBS drag and drop fixed (any box can be dropped on any other, the canvas scrolls near the edges);
  Gantt columns can be resized, several tasks can be selected by dragging down the row numbers and indented with Tab;
  earned value progress entry shows actual start, actual finish and remaining days, and gains an Indicators section
  (values recorded per status date) and a Status report (rating and comment per knowledge area); the Project tab is
  split into General information, Time-related, Budget-related and Sharing & data.
- **Navigation** (version 2.1): six categories (Dashboard, Project, Definition, Planning, Contract Management,
  Monitoring and Reporting) with sub-menus; each user can show or hide modules from the Dashboard.
- **Version 2 additions**: currency list and duration unit on the Project tab, budget lines, movable and foldable WBS boxes with zoom,
  resource drop-down and task filter in the Gantt, resources on summary tasks, up to ten baselines, accounting categories
  and material capacities for resources, multi-selection of contracts, simultaneous editing of shared projects.
- **Scheduling**: critical path method, four link types (FS, SS, FF, SF) with lag or lead, date constraints,
  working days and holidays, milestones, whole-project tasks, total float, baseline, progress.
- **Resources**: work, material and cost resources, rates, assignments, workload chart, over-allocation warnings.
- **Costs**: fixed costs, monthly rates and resource costs, rolled up the WBS; budget by component and
  expense category; monthly, quarterly or yearly cash-flow plan.
- **Earned value**: status dates with % complete and actual cost, PV/EV/AC, SPI, CPI, EAC, earned-schedule
  forecast, S-curve; opens EVM Project Tracker `.json` files.
- **Procurement**: method and review suggested from editable thresholds; procurement steps generated as
  linked tasks ending with the contract signature.
- **Contracts**: register, milestones, payment schedule, guarantees, amendments, claims and penalties, alerts.
- **Online sharing** (optional): share a project by link and work on it with several people at the same time;
  changes are sent automatically and merged. Needs a free Supabase project: see [`supabase/README.md`](supabase/README.md).
- **Files**: MS Project XML import and export (MS Project, ProjectLibre), Excel and CSV, print / PDF reports.
- **Example**: Azuriya Health Project (File › Load the example).

## Code

| File | Content |
|---|---|
| `js/core.js` | dates, working calendar, data model, undo, autosave |
| `js/schedule.js` | scheduling engine, costs, cash flow, task operations |
| `js/procure.js` | procurement methods and steps, contract figures, planning form and alerts |
| `js/io.js` | MS Project XML, Excel / CSV, report tables |
| `js/example.js`, `js/example-kalanga.js` | the Azuriya and Kalanga examples |
| `js/i18n.js` | Spanish, Portuguese and Swahili texts, generated by `tools/i18n-build.js` from the list made by `tools/i18n-extract.js` |
| `js/welcome.js` | start window and new project stage chooser |
| `js/evm.js` | earned value calculations, EVM Tracker import, ABCDE example |
| `js/pm.js`, `js/ui-pm.js` | project definition, logical framework, stakeholders, risks and issues |
| `js/tree.js`, `js/ui-tree.js` | problem tree and objectives tree board |
| `js/cloud.js`, `js/config.js` | online shared projects and their settings |
| `supabase/setup.sql` | database script for online sharing |
| `js/ui*.js`, `js/app.js` | screens |
| `css/atlas.css` | styles; brand colours are the variables at the top |
| `vendor/xlsx.full.min.js` | SheetJS 0.18.5 (Apache-2.0), Excel read/write |

Engine tests: `node tests/engine.test.js`
