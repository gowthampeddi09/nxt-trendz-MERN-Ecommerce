# Cloud Deployment Guide ☁️

![Enterprise AWS Architecture](aws_architecture.png)

## Step 1: Push Code to GitHub
Your code needs to be on GitHub so Vercel and Render can read it.

Commit and Push your latest changes:
```bash
git add .
git commit -m "Ready for Cloud Deployment"
git push origin main
```
*(If you haven't set up a repo yet, create one on GitHub.com and follow their instructions to push).*

## Step 2: Deploy Backend (Render.com)
Host your Node.js API for free.

1.  Sign up/Login to [dashboard.render.com](https://dashboard.render.com).
2.  Click **New + -> Web Service**.
3.  Connect your GitHub repository.
4.  **Configure Settings**:
    *   **Name**: `nxt-trendz-backend` (or similar)
    *   **Region**: Singapore (or closest to you)
    *   **Branch**: `main`
    *   **Root Directory**: `server` **IMPORTANT** (Because your backend is in the server folder).
    *   **Runtime**: Node
    *   **Build Command**: `npm install`
    *   **Start Command**: `node server.js`
5.  **Environment Variables** (Scroll down to "Advanced"):
    *   `MONGO_URI`: `your_mongodb_connection_string_from_atlas`
    *   `JWT_SECRET`: `your_secret_key`
    *   **`CLIENT_URL`**: `https://your-frontend-project.vercel.app` **CRITICAL ADDITION**
        *   *Why?* Your app uses Secure Cookies. You strictly tell the backend to "Allow this specific Frontend URL". Without this, your Vercel app will get CORS Errors.
        *   *Tip:* You might need to deploy Vercel first to get this URL, or just guess it (`https://project-name.vercel.app`) and update it later.
6.  Click **Create Web Service**.
7.  **Wait**: Render will install and start your server.
8.  **Copy URL**: Once live, copy the URL (e.g., `https://nxt-trendz-backend.onrender.com`). Save this.

## Step 3: Deploy Frontend (Vercel)
Host your React App for free.

1.  Sign up/Login to [vercel.com](https://vercel.com).
2.  Click **Add New... -> Project**.
3.  Import your GitHub repository.
4.  **Configure Project**:
    *   **Framework**: Create React App (Should be detected automatically).
    *   **Root Directory**: `./` (Default is fine).
5.  **Environment Variables**:
    *   Expand the "Environment Variables" section.
    *   **Key**: `REACT_APP_API_URL`
    *   **Value**: `https://nxt-trendz-backend.onrender.com/api` Paste your Render URL here and add `/api` at the end.
6.  Click **Deploy**.
7.  **Wait**: Vercel will build your site (~1 min).
8.  **Done!** Your app is live at `https://nxt-trendz-frontend.vercel.app`.
https://[YOUR_RENDER_BACKEND_URL].onrender.com/api

## Step 4: Verification
1.  Open your Vercel URL on your phone or laptop.
2.  Try to **Login**.
    *   It should work instantly because we configured `CLIENT_URL` to allow the connection.
3.  Enjoy! Your app is now accessible to the world.
