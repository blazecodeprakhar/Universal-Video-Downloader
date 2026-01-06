# 🚀 Universal Video Downloader (Pro Version)

A powerful, production-ready video downloader for **YouTube (Video, Shorts, Music)** and **Instagram (Reels, Posts)**.
Built with **Node.js**, **Express**, and **yt-dlp**, featuring a modern, fully responsive UI.

![Project Preview](https://via.placeholder.com/800x400.png?text=Universal+Downloader+Preview)

## ✨ Features

*   **⚡ High-Speed Downloads**: Optimized backend for instant link analysis.
*   **🎥 Multi-Platform Support**:
    *   **YouTube**: 1080p, 720p, 480p videos (MP4), Shorts.
    *   **Music**: Extract High-Quality MP3 from any video.
    *   **Instagram**: Reels & Post downloads.
*   **📱 Fully Responsive**: "Glassmorphism" design that looks perfect on Mobile & PC.
*   **🛠️ Smart Format Merging**: Automatically merges high-quality video and audio streams using `ffmpeg` to prevent "silent video" issues.
*   **🛡️ Bot Bypass Engine**: Uses advanced headers (`android_testsuite`) to bypass YouTube's "Sign in" restrictions without needing cookies.
*   **🌙 Dark Mode**: Beautiful dark/light theme toggle.
*   **🔒 Privacy Focused**: No logs, no tracking, files deleted after download.

---

## 🏗️ Tech Stack

*   **Frontend**: HTML5, Vanilla JS, CSS3 (Modern Variables, Flexbox/Grid).
*   **Backend**: Node.js, Express.js.
*   **Core Engine**: `yt-dlp` (The gold standard for media extraction).
*   **Processing**: `ffmpeg` (For audio/video merging and conversion).

---

## 🚀 Installation & Setup

### 1. Prerequisites
Ensure you have **Node.js** installed.
You also need **FFmpeg** installed on your system path (or the app will try to download it automatically).

### 2. Install Project
```bash
# Clone the project (if using git) or unzip folder
cd yt-downloader

# Install Node dependencies
npm install
```

### 3. Run the Server
```bash
npm start
```

*   The backend will start at `http://localhost:5000`.
*   Open your browser and go to `http://localhost:5000` to use the app.

---

## ⚠️ Troubleshooting

**"Access Denied" / "Sign in to confirm you're not a bot"**

My code uses a special 'Android Testsuite' bypass to fix this automatically. However, if YouTube strictly blocks your IP:
1.  **Restart your Router** (to get a new IP).
2.  **Wait 10-15 minutes**.
3.  **Use a VPN** (if testing locally).

**"FFmpeg not found"**
The app attempts to download FFmpeg automatically. If that fails:
*   **Windows**: Download FFmpeg zip, extract, and add `bin` folder to System PATH.
*   **Linux**: `sudo apt install ffmpeg`

---

## 📂 Project Structure

```
yt-downloader/
├── public/              # Frontend (HTML, CSS, JS, Images)
│   ├── index.html       # Main UI
│   ├── style.css        # Responsive Styling
│   ├── script.js        # Frontend Logic
│   └── favicon.png      # App Icon
├── server.js            # Main Backend Logic (Express + yt-dlp)
├── package.json         # Dependencies
└── README.md            # Documentation
```

## 📝 License
Free for personal and educational use.
**Note**: Downloading copyrighted content/music without permission may violate YouTube's Terms of Service. Use responsibly.

---
**Designed & Developed with ❤️ by [prakhar.dev](https://prakharcodes.netlify.app/)**
