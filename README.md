Career Compass
Career Compass is a Hinglish dashboard for comparing career paths and software business ideas. Use it to test an idea, record what happened, and plan what to try next.
**[Open the live app](https://career-compass-ali.goodgranola32.chatgpt.site/)**

How it works
1. Set up your workspace. Add your career stage, available hours per week, and experiment budget in ₹.
2. Explore your options. Answer guided self-assessment questions, track your skills, and compare job paths and business ideas. Starter options include Java backend, GenAI/LLM engineering, applied ML, and small software products.
3. Run an experiment. Link a project, customer interview, or market research task to a path. Record what happened and rate your interest, capability, the need, and the market signal.
4. Review the evidence. The Decision Summary updates when you complete a linked experiment with a written outcome and all four ratings. Use the weekly planner to schedule the next test and track learning milestones, costs, and income.
Accounts and saved progress
Mode	Where progress is saved
Guest	In the current browser. Clearing site data removes browser-saved progress.
Signed in	In your account workspace. Sign in with the same account to access your progress on another device.


If you already used the app as a guest, choose Guest data import after signing in to a new account workspace in the same browser. Check for Account mein saved before closing the tab or signing out.
Tech stack
- Frontend: HTML, CSS, and vanilla JavaScript.
- Backend: Cloudflare-compatible Worker with a same-origin workspace API.
- Storage: Cloudflare D1 for account workspaces and browser storage for guest progress.
- Authentication: Managed sign-in through the hosting platform.
- Tests: Node.js test runner with an in-memory SQLite database.
The API scopes reads and writes to the authenticated account. Workspace revisions prevent a stale tab or device from silently overwriting a newer save.
Build and test on Windows
Install Git and Node.js 24 or later. Extract the project ZIP and open PowerShell in the folder containing package.json.
node --version
git --version
npm.cmd test
npm.cmd run build
The project has no npm package dependencies. The build creates dist/server/index.js. The test suite covers account isolation, saving and retrieving progress, and rejection of stale writes. To use the dashboard with managed login, open the hosted app. Opening web/index.html directly skips the Worker and its workspace API.
Project structure
Path	Purpose
web/	Dashboard markup, styles, and browser logic
worker/index.js	Asset serving and authenticated workspace API
drizzle/	D1 database migration
scripts/build.mjs	Packages the frontend and Worker for deployment
test/	Workspace API tests
.openai/hosting.json	Hosting project and database binding configuration


Publish the source to GitHub
For a first upload, create an empty career-compass repository on GitHub. Run these commands from the extracted project folder in PowerShell. Replace the remote URL if your repository has a different owner or name.
git init -b main
git add .
git commit -m "Initial commit: Career Compass"
git remote add origin https://github.com/its-aliworld/career-compass.git
git push -u origin main
If the repository is already set up and you're only replacing this README, run:
git add README.md
git commit -m "Improve project documentation"
git push
Deploy the live app
The deployment includes the built Worker, hosting manifest, and D1 migration. The current hosting platform supplies the sign-in routes and authenticated identity used by the workspace API. Moving to a different host requires adapting that integration. GitHub Pages serves static files and cannot run the Worker or its database-backed login flow.

The proposed custom domain is careercompass.site. To connect it, control the domain and add the DNS routing and verification records supplied by the hosting platform. After DNS and HTTPS verification, check sign-in, saving, and re-login on the custom hostname.
