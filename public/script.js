const inputSection = document.getElementById('inputSection');
const resultSection = document.getElementById('resultSection');
const ytUrl = document.getElementById('ytUrl');
const startBtn = document.getElementById('startBtn');
const statusMsg = document.getElementById('status-message');

const thumbImg = document.getElementById('thumbImg');
const videoTitle = document.getElementById('videoTitle');
const videoDuration = document.getElementById('videoDuration');
const audioStatus = document.getElementById('audioStatus');

const videoList = document.getElementById('videoList');
const audioList = document.getElementById('audioList');
const tabs = document.querySelectorAll('.tab');
const noAudioMsg = document.getElementById('noAudioMsg');
const mp3Option = document.getElementById('mp3Option');

let currentUrl = "";

// Theme Toggle
const themeBtn = document.querySelector('.theme-toggle');
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const icon = themeBtn.querySelector('i');
    if (document.body.classList.contains('dark')) {
      icon.classList.remove('fa-moon');
      icon.classList.add('fa-sun');
    } else {
      icon.classList.remove('fa-sun');
      icon.classList.add('fa-moon');
    }
  });
}

// Platform Tabs (Visual Only for now)
const pTabs = document.querySelectorAll('.p-tab');
pTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    pTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
  });
});

// Anchor Smooth Scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    document.querySelector(this.getAttribute('href')).scrollIntoView({
      behavior: 'smooth'
    });
  });
});

// Enter Key
ytUrl.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') fetchInfo();
});

function resetUI() {
  inputSection.classList.remove('hidden');
  resultSection.classList.add('hidden');
  ytUrl.value = "";
  statusMsg.textContent = "";
  audioStatus.classList.add('hidden');
}

async function fetchInfo() {
  const url = ytUrl.value.trim();
  if (!url) return showStatus("Please paste a link first", "error");

  currentUrl = url;
  setLoading(true);
  showStatus("Fetching details...", "normal");

  try {
    const res = await fetch('/info', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || "Could not fetch video info");
    }

    const data = await res.json();
    renderResult(data);
  } catch (err) {
    showStatus("Error: " + err.message, "error");
  } finally {
    setLoading(false);
  }
}

function renderResult(data) {
  thumbImg.src = data.thumbnail;
  videoTitle.textContent = data.title;
  videoDuration.textContent = "Duration: " + (data.duration || "Unknown");

  // Audio Detection Logic
  if (data.hasAudio === false) {
    audioStatus.classList.remove('hidden');
    mp3Option.classList.add('hidden');
    noAudioMsg.classList.remove('hidden');
  } else {
    audioStatus.classList.add('hidden');
    mp3Option.classList.remove('hidden');
    noAudioMsg.classList.add('hidden');
  }

  if (data.isImage) {
    videoTitle.textContent += " (Image)";
    videoDuration.textContent = "Image Post";
    // Hide video options? Or repurpose.
    // For now, let's just show minimal info.
  }

  inputSection.classList.add('hidden');
  resultSection.classList.remove('hidden');

  // Default to video tab
  switchTab('video');
  showStatus("", "");
}

function switchTab(type) {
  tabs.forEach(t => t.classList.remove('active'));
  if (type === 'video') {
    tabs[0].classList.add('active');
    videoList.classList.remove('hidden');
    audioList.classList.add('hidden');
  } else {
    tabs[1].classList.add('active');
    videoList.classList.add('hidden');
    audioList.classList.remove('hidden');
  }
}

async function downloadFile(type, quality, btn) {
  const originalText = btn.innerText;
  btn.innerText = "Downloading...";
  btn.classList.add("downloading");
  btn.disabled = true;

  try {
    const res = await fetch("/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: currentUrl, type, quality })
    });

    if (!res.ok) throw new Error("Server Failed");

    // Filename extraction
    let filename = "download.mp4";
    const disposition = res.headers.get('Content-Disposition');
    if (disposition && disposition.indexOf('filename=') !== -1) {
      const matches = /filename="([^"]*)"/.exec(disposition);
      if (matches && matches[1]) filename = matches[1];
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();

  } catch (err) {
    alert("Download Failed: " + err.message);
  } finally {
    btn.innerText = "Download & Merge Complete!";
    setTimeout(() => {
      btn.innerText = originalText;
      btn.classList.remove("downloading");
      btn.disabled = false;
    }, 3000);
  }
}

function setLoading(bool) {
  startBtn.disabled = bool;
  startBtn.innerHTML = bool ? '<i class="fa-solid fa-spinner fa-spin"></i>' : 'Start <i class="fa-solid fa-arrow-right"></i>';
}

function showStatus(msg, type) {
  statusMsg.textContent = msg;
  statusMsg.style.color = type === 'error' ? '#ff4d4d' : '#ccc';
}
