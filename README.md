# Career Compass

A public Hinglish workspace for comparing career paths and software business ideas, running experiments, and tracking goals.

## Build and test

Use Node.js 24 or later. The project has no npm dependencies.

```sh
npm test
npm run build
```

The build outputs a Cloudflare-compatible Worker at `dist/server/index.js`. The app is hosted through ChatGPT Sites. Sites provides the sign-in and sign-out routes and injects the authenticated identity at its trusted hosting boundary. Deploy the Worker through Sites alongside `.openai/hosting.json` and the D1 migration under `drizzle/`. Deploying the Worker directly somewhere else requires implementing a trusted authentication provider and adapting the identity lookup. GitHub Pages can serve static content only and cannot run this account API.

## Data and accounts

Guests can use the planner in the current browser. Signed-in users save to their own D1 workspace and can access it from another device with the same ChatGPT account. On a new account workspace, **Guest data import** copies existing guest progress from the current browser if available. The account save status confirms when changes are stored.

## Publish the source to GitHub

Create an empty repository and extract this archive. From the extracted project directory run:

```sh
git init -b main
git add .
git commit -m "Add Career Compass"
git remote add origin https://github.com/its-aliworld/career-compass.git
git push -u origin main
```

Change the remote URL if you pick another GitHub account or repository name. The GitHub repository stores source code. The live site runs on Sites.

## Connect your domain

Register or control `careercompass.site`, then use the DNS verification and apex routing records shown by Sites for the hostname. Once Sites verifies DNS and TLS, test the dashboard and sign-in on the custom hostname. The public hosted URL can be shared while the domain is pending.
