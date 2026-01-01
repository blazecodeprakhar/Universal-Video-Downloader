const express = require("express");
const cors = require("cors");
const { YtDlp } = require("ytdlp-nodejs");
const app = express();

// Instantiate YtDlp (v2)
const ytdlp = new YtDlp();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Global Ready Flag
let isReady = false;

// 1. AUTO-DEPENDENCY CHECK
(async () => {
  try {
    console.log("Checking system dependencies (yt-dlp + ffmpeg)...");
    let installed = await ytdlp.checkInstallationAsync({ ffmpeg: true });
    if (!installed) {
      console.log("Dependencies missing. Auto-downloading FFmpeg & yt-dlp binary...");
      await ytdlp.downloadFFmpeg();
      isReady = true;
      console.log("Dependencies installed & ready!");
    } else {
      isReady = true;
      console.log("System Dependencies Ready.");
    }
  } catch (err) {
    console.error("Startup Warning:", err);
    isReady = true;
  }
})();

function sanitizeFilename(name) {
  if (!name) return "download";
  return name.replace(/[^a-zA-Z0-9 \-_\.]/g, "")
    .replace(/\s+/g, "_")
    .substring(0, 80);
}

// 2. INFO ENDPOINT 
app.post("/info", async (req, res) => {
  if (!isReady) return res.status(503).json({ error: "Server initializing components..." });
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: "URL required" });

  try {
    const info = await ytdlp.getInfoAsync(url);

    let title = info.title || "Media";
    if ((!title || title === 'Video by null') && info.description) {
      title = info.description.split('\n')[0].substring(0, 60);
    }

    // Determine contents
    const formats = info.formats || [];
    const hasAudio = formats.some(f => f.acodec !== 'none');

    res.json({
      title: title,
      thumbnail: info.thumbnail || "",
      duration: info.duration_string || "N/A",
      hasAudio: hasAudio,
      isImage: info._type === 'Image' || (info.ext && ['jpg', 'png', 'webp'].includes(info.ext)),
      platform: info.extractor_key
    });
  } catch (err) {
    console.error("Info Error:", err.message);
    res.status(500).json({ error: "Could not fetch details. Link might be private." });
  }
});

// 3. DOWNLOAD ENDPOINT
app.post("/download", async (req, res) => {
  const { url, type, quality } = req.body;

  // --- Safe Metadata Fetch for Filename ---
  let safeTitle = "media_" + Date.now();
  try {
    const info = await ytdlp.getInfoAsync(url);
    let t = info.title || info.description?.split('\n')[0] || "media";
    safeTitle = sanitizeFilename(t);
  } catch (e) { }

  let formatOptions = {};
  let filename = `${safeTitle}.mp4`;

  try {
    if (type === "audio") {
      // AUDIO LOGIC
      filename = `${safeTitle}.mp3`;
      formatOptions = {
        filter: "audioonly",
        type: "mp3",
        quality: "0"
      };
    } else {
      // VIDEO LOGIC
      filename = `${safeTitle}.mp4`;

      // "mergevideo" works well if FFmpeg is present.
      // If the user requested LOWEST (e.g. 480p/SD), we might not need to merge.

      if (quality === '1080p' || quality === '720p') {
        formatOptions = {
          filter: "mergevideo",
          quality: quality, // format: mp4 default
          // Sometimes explicit "type: 'mp4'" helps
          format: 'mp4'
        };
      } else if (quality === '480p') {
        // 480p usually has audio in single stream.
        // But mergevideo is safest fallback
        formatOptions = {
          filter: "mergevideo",
          quality: "480p",
          format: "mp4"
        };
      } else {
        // "Best" automated
        formatOptions = {
          filter: "mergevideo",
          quality: "highest",
          format: "mp4"
        };
      }
    }

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('X-Filename', filename);

    const stream = ytdlp.stream(url, { format: formatOptions });
    stream.pipe(res);

  } catch (err) {
    console.error("Stream Error:", err);
    if (!res.headersSent) res.status(500).json({ error: "Server Error" });
  }
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
