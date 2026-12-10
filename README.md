# Northstar People — Leave Management Demo

A responsive leave application and approvals dashboard built with React 18, TypeScript, and Vite. This is a standalone preview and does not change or connect to the SPFx solution.

## Run locally

```bash
cd leave-preview
npm install
npm run dev
```

Open [http://localhost:5173/](http://localhost:5173/). Vite prints the local URL after startup.

## Demo behavior

- Applications are saved in this browser's `localStorage`; they are not stored in SharePoint.
- The first launch seeds a small set of sample requests. Submissions and approval decisions persist after refresh.
- Use **Applications → Clear demo data** to remove all browser demo records. Clearing saves an empty data set, so sample data will not immediately be seeded again.
- Leave totals count inclusive calendar days. Requests cannot start in the past.

## Deploy to Netlify

1. In Netlify, import `dhrumilbhojani/leave-management-demo` from GitHub.
2. Leave the **Base directory** blank; this repository contains only the Vite app at its root.
3. Set the **Build command** to `npm run build`.
4. Set the **Publish directory** to `dist`.
5. Deploy. Netlify will provide a public HTTPS URL for the demo.

Each visitor's data remains in that visitor's browser and is not shared with other users. For the future SharePoint implementation, connect the application to the `LeaveApplications` list through the SPFx solution and a real authenticated SharePoint data service; this preview intentionally includes no SharePoint API or authentication code.
