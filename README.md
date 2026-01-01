# Universal Video Downloader 🎥

A professional, full-stack web application designed to download high-quality videos and audio from **YouTube** (Videos & Shorts) and **Instagram** (Reels & Posts).

![Project Status](https://img.shields.io/badge/status-production-success)
![License](https://img.shields.io/badge/license-MIT-blue)
![Backend](https://img.shields.io/badge/backend-Node.js%20%7C%20Express-green)

---

## 🌟 Features

### 1. Multi-Platform Support
-   **YouTube**: Download standard videos and Shorts in up to 4K resolution.
-   **Instagram**: Paste any public Reel or Post link to download the video immediately.

### 2. Intelligent Filenaming
-   The app fetches metadata **before** downloading.
-   The downloaded file is automatically named after the original video title or Instagram caption.
-   Filenames are sanitized to be safe for all operating systems (Windows/Mac/Linux).

### 3. Format & Quality Control
-   **Video (MP4)**: Choose from 'Best Available', '1080p', '720p', or '480p'.
    -   *Tech Note*: The backend automatically merges separate video and audio streams (using FFmpeg) to ensure 1080p+ downloads have sound.
-   **Audio (MP3)**: Extract high-quality audio tracks from any video link.

### 4. Premium User Interface
-   **Glassmorphism Design**: A modern, translucent UI with blurred backgrounds.
-   **Responsive**: Works flawlessly on mobile phones, tablets, and desktops.
-   **Real-time Feedback**: Loading spinners and status messages keep you informed.

---

## 🏗️ Architecture & Backend "Deep Dive"

This project is not just a UI wrapper; it's a robust streaming server. Here is exactly how it works under the hood:

### The Stack
-   **Runtime**: Node.js (v18+)
-   **Server**: Express.js
-   **Core Engine**: `ytdlp-nodejs` (A wrapper for `yt-dlp`)
-   **Processing**: FFmpeg (for media merging)

### The Request Lifecycle
1.  **Input**: You paste a URL (e.g., `instagram.com/reel/...`) and click Download.
2.  **Metadata Fetching**:
    -   The server receives the request at `POST /download`.
    -   Before downloading, it calls `ytdlp.getInfoAsync(url)` to retrieve the video title/caption.
    -   This title is cleaned (removing emojis/symbols) to create a valid filename.
3.  **Stream Setup**:
    -   The server tells the browser "I am sending a file" via `Content-Disposition` headers containing the specific filename.
    -   A **Child Process** is spawned on the server running `yt-dlp`.
4.  **Piping (Streaming)**:
    -   Instead of downloading the file to the server's disk first (slow!), the server **pipes** the data directly from YouTube/Instagram -> Server -> Browser.
    -   This means the download starts almost instantly for the user.

---

## 🚀 How to Build & Run (Step-by-Step)

Want to recreate this? Follow these steps carefully.

### prerequisites
-   **Node.js**: Install from [nodejs.org](https://nodejs.org/).
-   **Terminal**: Use PowerShell, Command Prompt, or VS Code Terminal.

### Step 1: Initialize Project
Create a folder and initialize a Node.js project.
```bash
mkdir yt-downloader
cd yt-downloader
npm init -y
```

### Step 2: Install Dependencies
We need Express for the server and the downloader library.
```bash
npm install express cors ytdlp-nodejs
```
*Note: `ytdlp-nodejs` will automatically try to download the necessary `yt-dlp` binary and `ffmpeg` when you first run it.*

### Step 3: Create The Backend (`server.js`)
Create a file named `server.js`. This is where the magic happens.
*(Refer to the source code for the full content, but essentially requires setting up Express, initializing YtDlp, and creating the /download route)*.

### Step 4: Create The Frontend
Create a `public` folder and add:
-   `index.html`: The structure.
-   `style.css`: The "Glassmorphism" styling.
-   `script.js`: The logic to send requests to your server.

### Step 5: Run It
Start your server:
```bash
node server.js
```
Open `http://localhost:5000` in your browser.

---

## 🎨 Design System

-   **Typeface**: 'Outfit' (Google Fonts).
-   **Colors**:
    -   Primary Red: `#ff0000` (YouTube Brand).
    -   Primary Pink: `#E1306C` (Instagram Brand).
    -   Background: `#0f0f0f` (Deep Dark).

---

## 👤 Author

**Prakhar**
-   Website: [prakhar.dev](https://prakharcodes.netlify.app)
-   Project Type: Full Stack Web App

---
*Disclaimer: This tool is for educational purposes. Only download content you have the right to use.*
