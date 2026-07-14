# Vyomanta LMS — Local & Offline Deployment Guide

This repository contains a fully containerized Learning Management System (LMS) built with **Next.js**, **Frappe Bench**, and **TiDB**, designed to run completely offline without cloud database or Redis dependencies.

---

## 🚀 Quick Start Setup (For Another System)

Follow these steps to deploy this application on a new machine.

### 1. Prerequisites
Ensure the target machine has the following installed:
- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)

### 2. Configure Environment Variables
Create a `.env` file in the project root directory and add your Gemini API Key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```
*(No Cloud database credentials or Cloud Redis tokens are required. They will automatically fall back to local offline equivalents).*

### 3. Restore and Boot the Stack
Make sure `backend/backup.sql` exists in the folder structure (this is your database snapshot). Then run:
```bash
docker compose up -d --build
```
On startup, the backend container automatically detects the local backup file, drops any empty configurations, imports all 334 tables/views/sequences, clears the site cache, and boots the system immediately. 

The application will be accessible at:
- **Frontend (LMS App)**: `http://localhost:3000`
- **Backend (Frappe Admin Panel)**: `http://localhost:8000`

---

## 🌐 Exposing the App Online (Cloudflare Tunnels)

To make your local installation accessible securely over HTTPS to external users (without buying a domain name or opening ports on your router), use a Cloudflare Tunnel.

### Step 1: Install the Cloudflare CLI (`cloudflared`)

#### **Windows (PowerShell)**
Install via Winget:
```powershell
winget install Cloudflare.cloudflared
```
*Note: Restart your terminal after installation so the path updates.*

#### **macOS (Terminal)**
Install via Homebrew:
```bash
brew install cloudflare/cloudflare/cloudflared
```

#### **Linux**
Download and install the Debian/RPM packages directly:
```bash
# Ubuntu/Debian
curl -L --output cloudflared.deb https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb
sudo dpkg -i cloudflared.deb
```

---

### Step 2: Establish the Secure Tunnel

Expose the Next.js frontend application (running on port `3000`) to the public internet:

```bash
cloudflared tunnel --url http://localhost:3000
```

### Step 3: Share the URL
The command will print output to the console containing a secure public link, for example:
```text
+-------------------------------------------------------------+
|  Your quick tunnel has been created! Visit it at:           |
|  https://some-random-subdomain.trycloudflare.com            |
+-------------------------------------------------------------+
```
Copy and share this URL (`https://...`) with your users. Any external requests will be securely routed straight to your local setup over HTTPS.

---

## 🛠️ Architecture & Tech Stack

- **LMS Frontend (Port 3000)**: Next.js app serving student dashboards, tutor chats, and course lessons. Proxy requests automatically inject the `X-Frappe-Site-Name: lms.localhost` header to allow clean multi-tenant routing to the backend.
- **LMS Backend (Port 8000)**: Frappe Bench container executing whitelist API endpoints, background jobs, and document processors.
- **Local Database (Port 4000)**: Standing TiDB container storing schema configurations, user roles, and lessons.
- **Local Redis Cache**: The frontend automatically checks for Upstash Redis variables. If they are missing, it falls back to a high-speed, local in-memory cache to handle chat session history, facts, and token tracking.
