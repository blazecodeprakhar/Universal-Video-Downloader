const express = require("express");
const cors = require("cors");
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");
const { YtDlp } = require("ytdlp-nodejs");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const DOWNLOAD_DIR = path.join(__dirname, "downloads");
if (!fs.existsSync(DOWNLOAD_DIR)) fs.mkdirSync(DOWNLOAD_DIR);

// Library instance for dependency management
const ytdlp = new YtDlp();

// Paths
const BIN_DIR = path.join(__dirname, "node_modules", "ytdlp-nodejs", "bin");
// Handle spaces in path by wrapping in quotes when used in exec
const YT_BINARY = path.join(BIN_DIR, process.platform === 'win32' ? "yt-dlp.exe" : "yt-dlp");

// -----------------------------
// 0. CHECK DEPENDENCIES
// -----------------------------
(async () => {
  try {
    console.log("Checking dependencies...");
    await ytdlp.downloadFFmpeg();
    console.log("Dependencies prepared under:", BIN_DIR);
  } catch (e) {
    console.error("Dependency check failed:", e);
  }
})();

// -----------------------------
// HELPER: Run Command
// -----------------------------
function run(cmd) {
  return new Promise((resolve, reject) => {
    // Increase buffer for large JSON output
    exec(cmd, { maxBuffer: 1024 * 1024 * 50 }, (err, stdout, stderr) => {
      if (err) reject(stderr || err.message);
      else resolve(stdout);
    });
  });
}

function sanitizeFilename(name) {
  if (!name) return "download";
  return name.replace(/[^a-zA-Z0-9 \-_\.]/g, "")
    .replace(/\s+/g, "_")
    .substring(0, 80);
}

// -----------------------------
// 1. ANALYZE (INFO)
// -----------------------------
app.post("/info", async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: "URL required" });

  try {
    // BYPASS LOGIC: Use 'android_testsuite' client
    const cmd = `"${YT_BINARY}" -j --flat-playlist --no-warnings --extractor-args "youtube:player_client=android_testsuite" "${url}"`;
    const stdout = await run(cmd);
    const info = JSON.parse(stdout);

    // Audio Availability Check
    // If acodec is 'none' for ALL formats, then audio is missing.
    // However, -j returns a video object which implies best format.
    // Better to check 'formats' list.
    const hasAudio = info.formats ? info.formats.some(f => f.acodec !== 'none') : (info.acodec !== 'none');

    res.json({
      title: info.title || "Media",
      thumbnail: info.thumbnail,
      duration: info.duration_string,
      hasAudio: hasAudio,
      isImage: false
    });

  } catch (e) {
    console.error("Analyze error:", e);
    if (e.toString().includes("Sign in")) {
      return res.status(429).json({ error: "YouTube Rate Limit: Please try again in 1 minute." });
    }
    res.status(500).json({ error: "Failed to fetch video info." });
  }
});

// -----------------------------
// 2. DOWNLOAD (Universal)
// -----------------------------
app.post("/download", async (req, res) => {
  const { url, type, quality } = req.body; // type: 'video' | 'audio'
  if (!url) return res.status(400).json({ error: "URL required" });

  const requestId = Date.now() + "_" + Math.random().toString(36).substr(2, 5);
  // Default output template (yt-dlp will handle extension handling via merge-output-format)
  let outputTemplate = path.join(DOWNLOAD_DIR, `${requestId}.%(ext)s`);

  // BASE COMMAND
  // We use the Local Binary + FFmpeg Location + Wrapper Bypass
  let cmd = `"${YT_BINARY}" --ffmpeg-location "${BIN_DIR}" --no-playlist --no-warnings --extractor-args "youtube:player_client=android_testsuite" -o "${outputTemplate}" "${url}"`;

  if (type === 'audio') {
    // 🎵 AUDIO MODE
    // Logic: Extract audio, convert to MP3, best quality (0)
    cmd += ` -x --audio-format mp3 --audio-quality 0`;
  } else {
    // 🎥 VIDEO MODE
    // Logic: Best Video (MP4) + Best Audio (M4A/AAC) -> Merge to MP4
    // This strictly follows the guide: "bv*[ext=mp4]+ba[ext=m4a]/bv*+ba/b"

    // We append the Quality Selector depending on user choice, or default to best
    // For specific resolution, we filter the VIDEO-ONLY stream
    if (quality === '1080p') {
      // Try 1080p MP4 specifically, fallback to any 1080p, fallback to best
      cmd += ` -f "bv*[height=1080][ext=mp4]+ba[ext=m4a]/bv*[height=1080]+ba/bv*+ba/b"`;
    } else if (quality === '720p') {
      cmd += ` -f "bv*[height=720][ext=mp4]+ba[ext=m4a]/bv*[height=720]+ba/bv*+ba/b"`;
    } else {
      // Default Best (The Golden Rule)
      cmd += ` -f "bv*[ext=mp4]+ba[ext=m4a]/bv*+ba/b"`;
    }

    // FORCE MERGE TO MP4
    cmd += ` --merge-output-format mp4`;
  }

  try {
    console.log("Executing:", cmd);
    await run(cmd);

    // Find the generated file
    const files = fs.readdirSync(DOWNLOAD_DIR).filter(f => f.startsWith(requestId));
    if (files.length === 0) throw new Error("Download failed: No file created");

    const actualFilename = files[0];
    const absolutePath = path.join(DOWNLOAD_DIR, actualFilename);

    // Get optimized filename for the user
    let userFilename = "download" + path.extname(actualFilename);
    // Optional: Try to get real title (fast)
    try {
      // Just use 'download.mp4' to be safe and fast, or logic below
    } catch (e) { }

    res.download(absolutePath, userFilename, (err) => {
      // Cleanup after send
      if (fs.existsSync(absolutePath)) {
        try { fs.unlinkSync(absolutePath); } catch (e) { }
      }
    });

  } catch (err) {
    console.error("Download Error:", err);
    // Cleanup partials
    try {
      const files = fs.readdirSync(DOWNLOAD_DIR).filter(f => f.startsWith(requestId));
      files.forEach(f => fs.unlinkSync(path.join(DOWNLOAD_DIR, f)));
    } catch (e) { }

    res.status(500).json({ error: "Download failed. Please check the URL." });
  }
});

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
  console.log("Engine: yt-dlp (Production Logic)");
});
