const gnewsKey = "6f34963caa4fbf28d440ed7b8390ecaa";
const ytApiKey = "AIzaSyDqkiHGldR7edQcsL2GsSuNupmVad00zjw";

const newsContainer = document.getElementById("newsContainer");
const videoNewsContainer = document.getElementById("videoNewsContainer");
const searchInput = document.getElementById("searchInput");

window.onload = () => {
  fetchNews("India");
  fetchVideoNews("latest news");
  fetchCricketScores();
};

const voiceBtn = document.getElementById("voiceBtn");

if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.interimResults = false;

  voiceBtn.addEventListener("click", () => {
    recognition.start();
    voiceBtn.textContent = "🎙️ Listening...";
  });

  recognition.addEventListener("result", (event) => {
    const transcript = event.results[0][0].transcript;
    searchInput.value = transcript;
    searchNews();
  });

  recognition.addEventListener("end", () => {
    voiceBtn.textContent = "🎤";
  });
} else {
  voiceBtn.disabled = true;
  voiceBtn.title = "Voice search not supported in this browser";
}

const cricketContainer = document.getElementById("cricketScores");

// 🏏 Fetch Cricket Scores
async function fetchCricketScores() {
  try {
    const url = "https://api.cricapi.com/v1/currentMatches?apikey=1d2668b1-2d16-4a9a-9a0c-fb21497508cf&offset=0";
    const response = await fetch(url);
    console.log("Cricket fetch status:", response.status, response.statusText);
    if (!response.ok) {
      const txt = await response.text();
      console.error("Cricket fetch returned non-OK:", txt);
      cricketContainer.innerHTML = `<p class="no-matches">⚠️ Cricket API error: ${response.status} ${response.statusText}</p>`;
      return;
    }

    const data = await response.json();
    console.log("Cricket API Response (raw):", data);

    let matches = [];
    if (Array.isArray(data.data)) matches = data.data;
    else if (Array.isArray(data.matches)) matches = data.matches;
    else if (Array.isArray(data.result)) matches = data.result;
    else if (Array.isArray(data)) matches = data;
    else matches = [];

    displayCricketScores(matches);
  } catch (err) {
    console.error("Error in fetchCricketScores:", err);
    cricketContainer.innerHTML = `<p class="no-matches">⚠️ Could not fetch cricket scores. ${err.message}</p>`;
  }
}

// ✅ Updated status logic
function getStatus(match) {
  const s = (match.status || "").toLowerCase();
  if (s.includes("live") || s.includes("in progress") || match.matchStarted === true) return "live";
  if (s.includes("finish") || s.includes("result") || s.includes("completed") || s.includes("won")) return "finished";
  return "upcoming";
}

// 🏏 Display matches: live, upcoming, finished
function displayCricketScores(matches) {
  cricketContainer.innerHTML = "";

  if (!matches || matches.length === 0) {
    cricketContainer.innerHTML = `
      <div class="no-matches">⚠️ No matches available right now.</div>
      <div class="demo-card score-card">
        <div class="score-header">
          <h3>Demo / Preview</h3>
          <span class="match-status upcoming">Upcoming</span>
        </div>
        <p class="no-score">No live data returned by the API. This is a preview card to show layout.</p>
      </div>
    `;
    return;
  }

  matches.sort((a, b) => {
    const order = { live: 1, upcoming: 2, finished: 3 };
    return (order[getStatus(a)] || 4) - (order[getStatus(b)] || 4);
  });

  matches.forEach(match => {
    const card = document.createElement("div");
    card.classList.add("score-card");

    const name = match.name || match.title || (match.teams ? match.teams.join(" vs ") : (match.team1 && match.team2 ? `${match.team1} vs ${match.team2}` : "Unknown Match"));

    const status = getStatus(match);
    const statusText = match.status || (status === "live" ? "Live" : (status === "finished" ? "Finished" : "Upcoming"));

    let scoreHtml = "";
    if (Array.isArray(match.score) && match.score.length > 0) {
      match.score.forEach(s => {
        const inning = s.inning || s.team || s.name || "";
        const runs = s.r ?? s.runs ?? s.score ?? "";
        const wickets = s.w ?? s.wickets ?? "";
        const overs = s.o ?? s.overs ?? "";
        scoreHtml += `
          <div class="team">
            <div class="team-info">
              <img src="https://img.icons8.com/color/48/cricket.png" alt="team">
              <span>${inning}</span>
            </div>
            <div class="team-score">${runs}${wickets ? "/" + wickets : ""} ${overs ? "(" + overs + ")" : ""}</div>
          </div>
        `;
      });
    } else if (typeof match.score === "string" && match.score.trim()) {
      scoreHtml = `<p class="team-score">${match.score}</p>`;
    } else if (match.summary && typeof match.summary === "string") {
      scoreHtml = `<p class="team-score">${match.summary}</p>`;
    } else {
      scoreHtml = `<p class="no-score">Scores not available yet.</p>`;
    }

    card.innerHTML = `
      <div class="score-header">
        <h3>${name}</h3>
        <span class="match-status ${status}">${statusText}</span>
      </div>
      ${scoreHtml}
    `;

    cricketContainer.appendChild(card);
  });
}

setInterval(fetchCricketScores, 600);

// Sidebar toggle
const sidebar = document.getElementById("cricketSidebar");
const toggleBtn = document.getElementById("toggleSidebar");

toggleBtn.addEventListener("click", () => {
  sidebar.classList.toggle("collapsed");
  toggleBtn.textContent = sidebar.classList.contains("collapsed") ? "⮞" : "⮜";
});

// Placeholder trending and top headlines
const trendingNews = [
  { title: "Trending 1", img: "https://via.placeholder.com/200x120" },
  { title: "Trending 2", img: "https://via.placeholder.com/200x120" },
  { title: "Trending 3", img: "https://via.placeholder.com/200x120" },
  { title: "Trending 4", img: "https://via.placeholder.com/200x120" }
];

const topHeadlines = [
  { title: "Headline 1", desc: "Short description 1", img: "https://via.placeholder.com/300x150" },
  { title: "Headline 2", desc: "Short description 2", img: "https://via.placeholder.com/300x150" },
  { title: "Headline 3", desc: "Short description 3", img: "https://via.placeholder.com/300x150" },
  { title: "Headline 4", desc: "Short description 4", img: "https://via.placeholder.com/300x150" }
];

const trendingContainer = document.querySelector(".trending-container");
trendingNews.forEach(item => {
  const card = document.createElement("div");
  card.className = "trending-card";
  card.innerHTML = `<img src="${item.img}" alt="${item.title}"><p>${item.title}</p>`;
  trendingContainer.appendChild(card);
});

const headlinesContainer = document.querySelector(".headlines-container");
topHeadlines.forEach(item => {
  const card = document.createElement("div");
  card.className = "headline-card";
  card.innerHTML = `<img src="${item.img}" alt="${item.title}"><h3>${item.title}</h3><p>${item.desc}</p>`;
  headlinesContainer.appendChild(card);
});

// News & video fetch
async function fetchNews(query = "India") {
  try {
    const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&lang=en&max=10&token=${gnewsKey}`;
    const response = await fetch(url);
    const data = await response.json();
    console.log("News API Response:", data);
    displayNews(data.articles);
  } catch (error) {
    console.error("Error fetching news:", error);
  }
}

async function fetchVideoNews(query) {
  try {
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=6&key=${ytApiKey}`;
    const response = await fetch(url);
    const data = await response.json();
    displayVideoNews(data.items);
  } catch (error) {
    console.error("Error fetching video news:", error);
  }
}

function searchNews() {
  const query = searchInput.value;
  if (!query) return;
  fetchNews(query);
  fetchVideoNews(query);
}

function displayNews(articles) {
  newsContainer.innerHTML = "";

  if (!articles || articles.length === 0) {
    newsContainer.innerHTML = "<p>No news found.</p>";
    return;
  }

  articles.forEach(article => {
    const card = document.createElement("div");
    card.classList.add("news-card");

    card.innerHTML = `
      <img src="${article.image || 'https://via.placeholder.com/300'}" alt="News Image">
      <div class="content">
        <h3>${article.title}</h3>
        <p>${article.description || "No description available."}</p>
        <a href="${article.url}" target="_blank">Read More</a>
      </div>
    `;

    newsContainer.appendChild(card);
  });
}

function displayVideoNews(videos) {
  videoNewsContainer.innerHTML = "";

  if (!videos || videos.length === 0) {
    videoNewsContainer.innerHTML = "<p>No video news found.</p>";
    return;
  }

  videos.forEach(video => {
    const videoId = video.id.videoId;
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube.com/embed/${videoId}`;
    iframe.allowFullscreen = true;
    videoNewsContainer.appendChild(iframe);
  });
}
