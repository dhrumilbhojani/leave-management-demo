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

1. Push the project to a Git provider or use Netlify's manual deploy flow.
2. In Netlify, set the **Base directory** to `leave-preview`.
3. Set the **Build command** to `npm run build`.
4. Set the **Publish directory** to `dist`.
5. Deploy. Netlify will provide a public HTTPS URL for the demo.

If deploying directly from the `leave-preview` folder, leave the base directory blank and use the same build and publish settings.

Each visitor's data remains in that visitor's browser and is not shared with other users. For the future SharePoint implementation, connect the application to the `LeaveApplications` list through the SPFx solution and a real authenticated SharePoint data service; this preview intentionally includes no SharePoint API or authentication code.
