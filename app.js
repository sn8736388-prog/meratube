/* MeraTube — Client-side Custom YouTube Video Player */
(() => {
  'use strict';

  const STORAGE_KEY = 'meratube_state_v1';

  const CATEGORIES = [
    'सभी',
    'कोडिंग',
    'संगीत',
    'विज्ञान',
    'अंतरिक्ष',
    'कुकिंग',
    'प्रकृति',
    'एनीमेशन',
    'अन्य',
  ];

  // Verified, real, embeddable starter YouTube videos (fetched via YouTube oEmbed)
  const DEFAULT_VIDEOS = [
    {
      id: 'UrsmFxEIp5k',
      title: 'Python Tutorial For Beginners in Hindi | Complete Python Course',
      channel: 'CodeWithHarry',
      category: 'कोडिंग',
      addedAt: 1735000100000,
    },
    {
      id: 'DLA_64yz8Ss',
      title: 'Chandrayaan-3 Mission Soft-landing LIVE Telecast',
      channel: 'ISRO Official',
      category: 'अंतरिक्ष',
      addedAt: 1735000090000,
    },
    {
      id: '5Eqb_-j3FDA',
      title: 'Coke Studio | Season 14 | Pasoori | Ali Sethi x Shae Gill',
      channel: 'Coke Studio',
      category: 'संगीत',
      addedAt: 1735000080000,
    },
    {
      id: '6y5hGiqd9rA',
      title: 'Can Humans Ever Leave the Milky Way Galaxy? | Wormholes Explained',
      channel: 'Dhruv Rathee',
      category: 'विज्ञान',
      addedAt: 1735000070000,
    },
    {
      id: 'DWdmfOjc1_s',
      title: '10 mins में Paneer Lababdar | ढाबे जैसा पनीर लबाबदार',
      channel: 'Chef Ranveer Brar',
      category: 'कुकिंग',
      addedAt: 1735000060000,
    },
    {
      id: 'LXb3EKWsInQ',
      title: 'COSTA RICA IN 4K 60fps HDR (Ultra HD)',
      channel: 'Jacob + Katie Schwarz',
      category: 'प्रकृति',
      addedAt: 1735000050000,
    },
    {
      id: 'HcOc7P5BMi4',
      title: 'HTML Tutorial for Beginners | Complete HTML with Notes & Code',
      channel: 'Apna College',
      category: 'कोडिंग',
      addedAt: 1735000040000,
    },
    {
      id: 'inmtIsvuLQ0',
      title: 'Cozy Winter Music ❄️ Lofi Beats to Study / Relax to',
      channel: 'Lofi Girl',
      category: 'संगीत',
      addedAt: 1735000030000,
    },
    {
      id: 'fwibtTUYo9s',
      title: 'How was Planet Earth Born? | 4.6 Billion Year History of Solar System',
      channel: 'Dhruv Rathee',
      category: 'विज्ञान',
      addedAt: 1735000020000,
    },
    {
      id: 'yQNEKTOL_oA',
      title: 'Earth from Space in 4K – Expedition 65 Edition',
      channel: 'NASA Johnson',
      category: 'अंतरिक्ष',
      addedAt: 1735000010000,
    },
    {
      id: 'gYE9zOmJwsg',
      title: 'Vegetable Dum Biryani Recipe in Hindi | लखनऊ जैसी वेज दम बिरयानी',
      channel: 'Chef Ranveer Brar',
      category: 'कुकिंग',
      addedAt: 1735000005000,
    },
    {
      id: 'aqz-KE-bpKQ',
      title: 'Big Buck Bunny 60fps 4K - Official Blender Short Film',
      channel: 'Blender',
      category: 'एनीमेशन',
      addedAt: 1735000000000,
    },
    {
      id: '4WjtQjPQGIs',
      title: 'Web Development Complete RoadMap | From Basics to Advanced',
      channel: 'Apna College',
      category: 'कोडिंग',
      addedAt: 1734999990000,
    },
    {
      id: 'oFDeNcu3mnc',
      title: 'Ultra High Definition (4K) View of Planet Earth',
      channel: 'NASA Johnson',
      category: 'अंतरिक्ष',
      addedAt: 1734999980000,
    },
    {
      id: 'tgbNymZ7vqY',
      title: 'Bohemian Rhapsody | Muppet Music Video',
      channel: 'The Muppets',
      category: 'संगीत',
      addedAt: 1734999970000,
    },
  ];

  const DEFAULT_PLAYLISTS = [
    {
      id: 'pl-coding',
      name: 'कोडिंग सीखें',
      videoIds: ['UrsmFxEIp5k', 'HcOc7P5BMi4', '4WjtQjPQGIs'],
    },
    {
      id: 'pl-space',
      name: 'अंतरिक्ष और विज्ञान',
      videoIds: ['DLA_64yz8Ss', 'yQNEKTOL_oA', '6y5hGiqd9rA'],
    },
  ];

  function createDefaultState() {
    return {
      videos: DEFAULT_VIDEOS.map((v) => ({ ...v })),
      playlists: DEFAULT_PLAYLISTS.map((p) => ({ ...p, videoIds: [...p.videoIds] })),
      liked: [],
      watchLater: [],
      history: [],
      notes: {}, // { [videoId]: [{ text, at }] }
      settings: {
        theme: 'dark',
        privacyMode: false,
        autoplay: true,
        apiKey: '',
      },
    };
  }

  let state = loadState();
  let currentView = 'home'; // home | watch | liked | watch-later | history | playlist | search-yt | settings
  let currentCategory = 'सभी';
  let currentQuery = '';
  let activeVideoId = null;
  let activeLocalVideo = null; // { name, url, sizeLabel }
  let activePlaylistId = null; // YouTube playlist embed ID (PL...) or local playlist view id
  let activeEmbedPlaylist = null;
  let theaterMode = false;
  let modalTargetVideoId = null;
  let liveSearchResults = [];
  let liveSearchLoading = false;
  let liveSearchError = '';
  let liveSearchQuery = '';

  const mainEl = document.getElementById('main-content');
  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');

  /* ---------- Persistence ---------- */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return {
        ...createDefaultState(),
        ...parsed,
        settings: {
          ...createDefaultState().settings,
          ...(parsed.settings || {}),
        },
      };
    } catch {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast('लोकल स्टोरेज भर गया है, कृपया कुछ आइटम हटाएँ।');
    }
    updateSidebarBadges();
  }

  /* ---------- Helpers ---------- */
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getThumbnail(videoId, quality = 'hqdefault') {
    return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/${quality}.jpg`;
  }

  function fallbackThumbSvg(label = 'Video') {
    const safe = escapeHtml(label.slice(0, 22));
    return `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <rect width="640" height="360" fill="#181818"/>
        <circle cx="320" cy="165" r="40" fill="#ef2323"/>
        <path d="M308 145l32 20-32 20V145z" fill="#fff"/>
        <text x="320" y="248" text-anchor="middle" fill="#b3b3b3" font-family="sans-serif" font-size="22">${safe}</text>
      </svg>`
    )}`;
  }

  function getAvatarColor(name) {
    const palette = [
      'hsl(6, 68%, 48%)',
      'hsl(210, 65%, 45%)',
      'hsl(152, 55%, 36%)',
      'hsl(32, 78%, 44%)',
      'hsl(190, 65%, 38%)',
      'hsl(338, 62%, 46%)',
      'hsl(24, 70%, 44%)',
      'hsl(172, 58%, 35%)',
    ];
    let hash = 0;
    const s = String(name || 'Y');
    for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) | 0;
    return palette[Math.abs(hash) % palette.length];
  }

  function getInitial(name) {
    const trimmed = String(name || 'Y').trim();
    return trimmed ? trimmed[0].toUpperCase() : 'Y';
  }

  function parseYouTubeInput(input) {
    const raw = String(input || '').trim();
    if (!raw) return null;

    // Raw 11-char video ID
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) {
      return { videoId: raw, playlistId: null };
    }

    // Raw playlist ID
    if (/^(PL|UU|OLAK5uy_|RD)[a-zA-Z0-9_-]{10,}$/.test(raw)) {
      return { videoId: null, playlistId: raw };
    }

    try {
      const normalized = raw.startsWith('http') ? raw : `https://${raw}`;
      const u = new URL(normalized);
      const host = u.hostname.replace(/^www\.|^m\./, '');
      if (
        host === 'youtube.com' ||
        host === 'youtube-nocookie.com' ||
        host === 'youtu.be' ||
        host === 'music.youtube.com'
      ) {
        const list = u.searchParams.get('list');
        let v = u.searchParams.get('v');
        if (!v && host === 'youtu.be') {
          v = u.pathname.slice(1).split('/')[0];
        }
        if (!v) {
          const match = u.pathname.match(/\/(?:embed|shorts|live|v)\/([a-zA-Z0-9_-]{11})/);
          if (match) v = match[1];
        }
        if (v && !/^[a-zA-Z0-9_-]{11}$/.test(v)) v = null;
        if (v || list) return { videoId: v || null, playlistId: list || null };
      }
    } catch {
      // Not a URL
    }
    return null;
  }

  async function fetchVideoMetadata(videoId) {
    const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
    try {
      const res = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(watchUrl)}`);
      if (!res.ok) throw new Error('noembed failed');
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return {
        title: data.title || `YouTube Video (${videoId})`,
        channel: data.author_name || 'YouTube',
      };
    } catch {
      return null;
    }
  }

  function findVideo(id) {
    return (
      state.videos.find((v) => v.id === id) ||
      liveSearchResults.find((v) => v.id === id) ||
      null
    );
  }

  function ensureVideoSaved(video) {
    const exists = state.videos.find((v) => v.id === video.id);
    if (exists) {
      return exists;
    }
    const newEntry = {
      id: video.id,
      title: video.title || `YouTube Video (${video.id})`,
      channel: video.channel || 'YouTube',
      category: video.category || 'अन्य',
      addedAt: Date.now(),
      isCustom: true,
    };
    state.videos.unshift(newEntry);
    saveState();
    return newEntry;
  }

  function formatTimeAgo(ts) {
    if (!ts) return '';
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60) return 'अभी-अभी';
    if (diff < 3600) return `${Math.floor(diff / 60)} मिनट पहले`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} घंटे पहले`;
    return `${Math.floor(diff / 86400)} दिन पहले`;
  }

  let toastTimer = null;
  function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    clearTimeout(toastTimer);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 180ms ease';
      setTimeout(() => toast.remove(), 200);
    }, 2600);
  }

  /* ---------- Theme & Sidebar ---------- */
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.settings.theme || 'dark');
  }

  function toggleTheme() {
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
    showToast(state.settings.theme === 'dark' ? 'डार्क थीम चालू हुई' : 'लाइट थीम चालू हुई');
  }

  function updateSidebarBadges() {
    document.getElementById('count-liked').textContent = state.liked.length;
    document.getElementById('count-later').textContent = state.watchLater.length;
    document.getElementById('count-history').textContent = state.history.length;

    const plContainer = document.getElementById('sidebar-playlists');
    if (!state.playlists.length) {
      plContainer.innerHTML = `<div style="padding:6px 12px;font-size:12px;color:var(--text-muted)">कोई प्लेलिस्ट नहीं है</div>`;
    } else {
      plContainer.innerHTML = state.playlists
        .map((pl) => {
          const isActive = currentView === 'playlist' && activePlaylistId === pl.id;
          return `
            <button class="nav-item ${isActive ? 'active' : ''}" data-playlist-id="${escapeHtml(pl.id)}">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <line x1="8" y1="6" x2="21" y2="6"></line>
                <line x1="8" y1="12" x2="21" y2="12"></line>
                <line x1="8" y1="18" x2="21" y2="18"></line>
                <line x1="3" y1="6" x2="3.01" y2="6"></line>
                <line x1="3" y1="12" x2="3.01" y2="12"></line>
                <line x1="3" y1="18" x2="3.01" y2="18"></line>
              </svg>
              <span>${escapeHtml(pl.name)}</span>
              <span class="nav-badge">${pl.videoIds.length}</span>
            </button>
          `;
        })
        .join('');
    }

    // Highlight primary nav items
    document.querySelectorAll('.sidebar .nav-item[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === currentView);
    });
  }

  function closeMobileSidebar() {
    document.body.classList.remove('sidebar-open');
  }

  /* ---------- Actions ---------- */
  async function playUrlOrId(rawInput) {
    const parsed = parseYouTubeInput(rawInput);
    if (!parsed) return false;

    if (parsed.videoId) {
      let existing = state.videos.find((v) => v.id === parsed.videoId);
      if (!existing) {
        existing = ensureVideoSaved({
          id: parsed.videoId,
          title: `YouTube वीडियो (${parsed.videoId})`,
          channel: 'YouTube',
          category: 'अन्य',
        });
        openWatch(existing.id, parsed.playlistId);
        showToast('वीडियो चल रहा है — नाम लोड हो रहा है...');
        const meta = await fetchVideoMetadata(parsed.videoId);
        if (meta) {
          existing.title = meta.title;
          existing.channel = meta.channel;
          saveState();
          if (currentView === 'watch' && activeVideoId === existing.id) {
            const titleEl = document.getElementById('watch-title-text');
            const chEl = document.getElementById('watch-channel-name');
            const avEl = document.getElementById('watch-channel-avatar');
            if (titleEl) titleEl.textContent = meta.title;
            if (chEl) chEl.textContent = meta.channel;
            if (avEl) {
              avEl.textContent = getInitial(meta.channel);
              avEl.style.background = getAvatarColor(meta.channel);
            }
          }
        }
      } else {
        openWatch(existing.id, parsed.playlistId);
      }
      return true;
    }

    if (parsed.playlistId) {
      openEmbedPlaylist(parsed.playlistId);
      return true;
    }
    return false;
  }

  function openWatch(videoId, embedPlaylistId = null) {
    if (activeLocalVideo?.url) {
      URL.revokeObjectURL(activeLocalVideo.url);
    }
    activeLocalVideo = null;
    activeVideoId = videoId;
    activeEmbedPlaylist = embedPlaylistId;
    currentView = 'watch';

    // Record watch history (deduplicated, newest first, max 50)
    state.history = [videoId, ...state.history.filter((id) => id !== videoId)].slice(0, 50);
    saveState();
    closeMobileSidebar();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openLocalVideo(file) {
    if (!file) return;
    if (activeLocalVideo?.url) {
      URL.revokeObjectURL(activeLocalVideo.url);
    }
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    activeLocalVideo = {
      name: file.name,
      url: URL.createObjectURL(file),
      sizeLabel: `${mb} MB`,
    };
    activeVideoId = null;
    activeEmbedPlaylist = null;
    currentView = 'watch';
    closeMobileSidebar();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('लोकल वीडियो चल रहा है!');
  }

  function openEmbedPlaylist(playlistId) {
    activeVideoId = null;
    activeEmbedPlaylist = playlistId;
    currentView = 'watch';
    closeMobileSidebar();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function toggleLike(videoId) {
    const idx = state.liked.indexOf(videoId);
    if (idx >= 0) {
      state.liked.splice(idx, 1);
      showToast('पसंद किए गए से हटाया गया');
    } else {
      state.liked.unshift(videoId);
      showToast('वीडियो पसंद किया गया!');
    }
    saveState();
  }

  function toggleWatchLater(videoId) {
    const idx = state.watchLater.indexOf(videoId);
    if (idx >= 0) {
      state.watchLater.splice(idx, 1);
      showToast('"बाद में देखें" से हटाया गया');
    } else {
      state.watchLater.unshift(videoId);
      showToast('"बाद में देखें" में सेव किया गया');
    }
    saveState();
  }

  function removeVideoFromLibrary(videoId) {
    state.videos = state.videos.filter((v) => v.id !== videoId);
    state.liked = state.liked.filter((id) => id !== videoId);
    state.watchLater = state.watchLater.filter((id) => id !== videoId);
    state.history = state.history.filter((id) => id !== videoId);
    state.playlists.forEach((p) => {
      p.videoIds = p.videoIds.filter((id) => id !== videoId);
    });
    saveState();
    showToast('वीडियो लाइब्रेरी से हटाया गया');
    if (currentView === 'watch' && activeVideoId === videoId) {
      navigate('home');
    } else {
      render();
    }
  }

  function navigate(view, opts = {}) {
    currentView = view;
    if (view === 'playlist' && opts.playlistId) {
      activePlaylistId = opts.playlistId;
    }
    if (view !== 'watch') {
      activeVideoId = null;
      activeEmbedPlaylist = null;
    }
    updateSidebarBadges();
    closeMobileSidebar();
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ---------- YouTube Data API v3 Live Search ---------- */
  async function runLiveYouTubeSearch(query) {
    const q = String(query || '').trim();
    if (!q) return;
    liveSearchQuery = q;

    // Direct URL shortcut
    if (parseYouTubeInput(q)) {
      await playUrlOrId(q);
      return;
    }

    const key = (state.settings.apiKey || '').trim();
    if (!key) {
      liveSearchError = 'no-key';
      liveSearchResults = [];
      currentView = 'search-yt';
      updateSidebarBadges();
      render();
      return;
    }

    currentView = 'search-yt';
    liveSearchLoading = true;
    liveSearchError = '';
    updateSidebarBadges();
    render();

    try {
      const apiUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=16&q=${encodeURIComponent(q)}&key=${encodeURIComponent(key)}`;
      const res = await fetch(apiUrl);
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error?.message || 'YouTube API अनुरोध विफल रहा।');
      }
      liveSearchResults = (data.items || []).map((item) => ({
        id: item.id.videoId,
        title: decodeHtmlEntities(item.snippet.title),
        channel: decodeHtmlEntities(item.snippet.channelTitle),
        category: 'अन्य',
        publishedAt: item.snippet.publishedAt,
        fromLiveSearch: true,
      }));
    } catch (err) {
      liveSearchResults = [];
      liveSearchError = err.message || 'खोज के दौरान त्रुटि हुई।';
    } finally {
      liveSearchLoading = false;
      render();
    }
  }

  function decodeHtmlEntities(str) {
    const txt = document.createElement('textarea');
    txt.innerHTML = String(str || '');
    return txt.value;
  }

  /* ---------- Rendering Helpers ---------- */
  function renderVideoCard(video, opts = {}) {
    const isLater = state.watchLater.includes(video.id);
    const badge = opts.badge || (video.isCustom ? 'मेरा वीडियो' : video.category);
    const avatarBg = getAvatarColor(video.channel);
    const fallback = fallbackThumbSvg(video.channel);
    return `
      <article class="video-card" data-play-id="${escapeHtml(video.id)}" data-live="${video.fromLiveSearch ? '1' : '0'}">
        <div class="thumb-wrap">
          <img
            src="${getThumbnail(video.id)}"
            alt="${escapeHtml(video.title)}"
            loading="lazy"
            onerror="this.onerror=null;this.src='${fallback}';"
          />
          <div class="thumb-overlay">
            <span class="play-pill" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                <path d="M8 5.5v13l10.5-6.5L8 5.5z"></path>
              </svg>
            </span>
          </div>
          ${video.isCustom ? '<span class="thumb-badge left">मेरा</span>' : ''}
          ${badge ? `<span class="thumb-badge">${escapeHtml(badge)}</span>` : ''}
        </div>
        <div class="card-meta">
          <div class="avatar" style="background:${avatarBg}" aria-hidden="true">${escapeHtml(getInitial(video.channel))}</div>
          <div class="card-text">
            <h3 class="card-title" title="${escapeHtml(video.title)}">${escapeHtml(video.title)}</h3>
            <p class="card-sub">
              <span>${escapeHtml(video.channel)}</span>
              ${video.fromLiveSearch ? '<span>• YouTube लाइव</span>' : ''}
            </p>
          </div>
          <div class="card-actions">
            <button
              class="icon-btn-sm"
              data-card-later="${escapeHtml(video.id)}"
              title="${isLater ? 'बाद में देखें से हटाएँ' : 'बाद में देखें में जोड़ें'}"
              aria-label="बाद में देखें"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="${isLater ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="9"></circle>
                <polyline points="12 7 12 12 15.5 14"></polyline>
              </svg>
            </button>
            <button
              class="icon-btn-sm"
              data-card-playlist="${escapeHtml(video.id)}"
              title="प्लेलिस्ट में सेव करें"
              aria-label="प्लेलिस्ट में सेव करें"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <line x1="8" y1="6" x2="21" y2="6"></line>
                <line x1="8" y1="12" x2="21" y2="12"></line>
                <line x1="8" y1="18" x2="15" y2="18"></line>
                <line x1="19" y1="15" x2="19" y2="21"></line>
                <line x1="16" y1="18" x2="22" y2="18"></line>
              </svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  /* ---------- Views ---------- */
  function render() {
    switch (currentView) {
      case 'home':
        renderHome();
        break;
      case 'watch':
        renderWatch();
        break;
      case 'liked':
        renderCollectionView('पसंद किए गए वीडियो', 'वे वीडियो जिन्हें आपने पसंद किया है।', state.liked);
        break;
      case 'watch-later':
        renderCollectionView('बाद में देखें', 'आराम से बाद में देखने के लिए सेव किए गए वीडियो।', state.watchLater);
        break;
      case 'history':
        renderCollectionView(
          'देखने का इतिहास',
          'MeraTube में हाल ही में देखे गए वीडियो।',
          state.history,
          { showClearHistory: true }
        );
        break;
      case 'playlist':
        renderPlaylistView();
        break;
      case 'search-yt':
        renderLiveSearchView();
        break;
      case 'settings':
        renderSettingsView();
        break;
      default:
        renderHome();
    }
  }

  function renderHome() {
    const q = currentQuery.trim().toLowerCase();
    const filtered = state.videos.filter((v) => {
      const catOk = currentCategory === 'सभी' || v.category === currentCategory;
      const qOk =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.channel.toLowerCase().includes(q) ||
        (v.category || '').toLowerCase().includes(q);
      return catOk && qOk;
    });

    const chipsHtml = CATEGORIES.map(
      (cat) =>
        `<button class="chip ${cat === currentCategory ? 'active' : ''}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
    ).join('');

    mainEl.innerHTML = `
      <div class="chips-bar" role="tablist" aria-label="श्रेणियाँ">
        ${chipsHtml}
      </div>

      <section class="quick-banner">
        <div class="quick-banner-info">
          <h1>आपका अपना YouTube</h1>
          <p>कोई भी YouTube लिंक पेस्ट करें और सीधे यहीं चलाएँ — बिना किसी झंझट के।</p>
        </div>
        <form class="quick-paste-form" id="quick-paste-form">
          <input
            type="text"
            id="quick-paste-input"
            placeholder="YouTube वीडियो या प्लेलिस्ट लिंक पेस्ट करें..."
            aria-label="YouTube लिंक पेस्ट करें"
          />
          <button type="submit" class="btn-primary">चलाएँ</button>
        </form>
      </section>

      ${
        q
          ? `
        <div class="view-header">
          <div>
            <h2 class="view-title">"${escapeHtml(currentQuery)}" के परिणाम (${filtered.length})</h2>
          </div>
          <div class="view-actions">
            <button class="btn-secondary" id="btn-run-live-from-home">YouTube पर लाइव खोजें</button>
            <button class="btn-ghost" id="btn-clear-filter">फ़िल्टर हटाएँ</button>
          </div>
        </div>
      `
          : ''
      }

      ${
        filtered.length
          ? `<section class="video-grid">${filtered.map((v) => renderVideoCard(v)).join('')}</section>`
          : `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="5" width="20" height="14" rx="3"></rect>
            <polygon points="10 9 15 12 10 15 10 9"></polygon>
          </svg>
          <h3>कोई वीडियो नहीं मिला</h3>
          <p>इस खोज या श्रेणी में कोई वीडियो नहीं है। नया YouTube लिंक जोड़ें या लाइव YouTube खोज करें।</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button class="btn-primary" id="empty-add-btn">नया वीडियो जोड़ें</button>
            ${q ? '<button class="btn-secondary" id="empty-live-search">YouTube पर लाइव खोजें</button>' : ''}
          </div>
        </div>
      `
      }
    `;

    // Events
    mainEl.querySelectorAll('.chip[data-category]').forEach((chip) => {
      chip.addEventListener('click', () => {
        currentCategory = chip.dataset.category;
        renderHome();
      });
    });

    const quickForm = document.getElementById('quick-paste-form');
    if (quickForm) {
      quickForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const val = document.getElementById('quick-paste-input').value.trim();
        if (!val) return;
        const ok = await playUrlOrId(val);
        if (!ok) {
          showToast('कृपया सही YouTube वीडियो या प्लेलिस्ट लिंक डालें।');
        }
      });
    }

    const runLiveBtn = document.getElementById('btn-run-live-from-home');
    if (runLiveBtn) runLiveBtn.addEventListener('click', () => runLiveYouTubeSearch(currentQuery));
    const emptyLiveBtn = document.getElementById('empty-live-search');
    if (emptyLiveBtn) emptyLiveBtn.addEventListener('click', () => runLiveYouTubeSearch(currentQuery));
    const clearFilterBtn = document.getElementById('btn-clear-filter');
    if (clearFilterBtn) {
      clearFilterBtn.addEventListener('click', () => {
        currentQuery = '';
        searchInput.value = '';
        searchClear.classList.add('hidden');
        renderHome();
      });
    }
    const emptyAddBtn = document.getElementById('empty-add-btn');
    if (emptyAddBtn) emptyAddBtn.addEventListener('click', openAddModal);

    bindCardEvents(mainEl);
  }

  function renderWatch() {
    // Handle local MP4/WebM video file playback (offline, zero restrictions)
    if (activeLocalVideo) {
      mainEl.innerHTML = `
        <div class="watch-layout ${theaterMode ? 'theater' : ''}" id="watch-layout">
          <div class="watch-primary">
            <div class="player-shell">
              <video src="${activeLocalVideo.url}" controls autoplay playsinline style="width:100%;height:100%;background:#000;outline:none;"></video>
            </div>
            <div class="watch-info">
              <h1 class="watch-title">${escapeHtml(activeLocalVideo.name)}</h1>
              <div class="watch-bar">
                <div class="channel-block">
                  <div class="avatar" style="background:hsl(142, 55%, 36%)">L</div>
                  <div>
                    <p class="channel-name">लोकल वीडियो फ़ाइल</p>
                    <p class="channel-sub">आकार: ${escapeHtml(activeLocalVideo.sizeLabel)} • केवल आपके डिवाइस से चल रही है</p>
                  </div>
                </div>
                <div class="action-pills">
                  <button class="pill-btn" id="btn-pick-another">दूसरी फ़ाइल चुनें</button>
                  <button class="pill-btn pill-icon ${theaterMode ? 'active' : ''}" id="btn-theater" title="थिएटर मोड (शॉर्टकट: T)" aria-label="थिएटर मोड">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="2" y="5" width="20" height="14" rx="2"></rect>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <aside class="watch-queue">
            <div class="queue-header"><h3>आपकी YouTube लाइब्रेरी</h3></div>
            <div class="queue-list">${renderQueueItems()}</div>
          </aside>
        </div>
      `;
      const pickAnother = document.getElementById('btn-pick-another');
      if (pickAnother) {
        pickAnother.addEventListener('click', () => document.getElementById('local-video-picker').click());
      }
      bindWatchCommonEvents();
      return;
    }

    const embedHost = state.settings.privacyMode
      ? 'https://www.youtube-nocookie.com'
      : 'https://www.youtube.com';

    // Handle pure playlist embed
    if (!activeVideoId && activeEmbedPlaylist) {
      const pParams = new URLSearchParams({
        list: activeEmbedPlaylist,
        autoplay: state.settings.autoplay ? '1' : '0',
        rel: '0',
      });
      if (window.location.protocol.startsWith('http')) {
        pParams.set('origin', window.location.origin);
      }
      const src = `${embedHost}/embed/videoseries?${pParams.toString()}`;
      mainEl.innerHTML = `
        <div class="watch-layout ${theaterMode ? 'theater' : ''}">
          <div class="watch-primary">
            <div class="player-shell">
              <iframe src="${src}" title="YouTube Playlist Player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
            </div>
            <div class="watch-info">
              <h1 class="watch-title">YouTube प्लेलिस्ट चल रही है</h1>
              <div class="watch-bar">
                <p class="channel-sub">Playlist ID: ${escapeHtml(activeEmbedPlaylist)}</p>
                <div class="action-pills">
                  <button class="pill-btn ${theaterMode ? 'active' : ''}" id="btn-theater">थिएटर मोड</button>
                  <a class="pill-btn" href="https://www.youtube.com/playlist?list=${encodeURIComponent(activeEmbedPlaylist)}" target="_blank" rel="noopener">YouTube पर खोलें</a>
                </div>
              </div>
            </div>
          </div>
          <aside class="watch-queue">
            <div class="queue-header"><h3>आपकी लाइब्रेरी</h3></div>
            <div class="queue-list">${renderQueueItems()}</div>
          </aside>
        </div>
      `;
      bindWatchCommonEvents();
      return;
    }

    let video = findVideo(activeVideoId);
    if (!video) {
      video = ensureVideoSaved({
        id: activeVideoId,
        title: `YouTube वीडियो (${activeVideoId})`,
        channel: 'YouTube',
        category: 'अन्य',
      });
    }

    const params = new URLSearchParams({
      autoplay: state.settings.autoplay ? '1' : '0',
      rel: '0',
      playsinline: '1',
    });
    if (window.location.protocol.startsWith('http')) {
      params.set('origin', window.location.origin);
    }
    if (activeEmbedPlaylist) params.set('list', activeEmbedPlaylist);

    const embedSrc = `${embedHost}/embed/${encodeURIComponent(video.id)}?${params.toString()}`;
    const ytUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`;
    const isFileProtocol = window.location.protocol === 'file:';
    const isLiked = state.liked.includes(video.id);
    const isLater = state.watchLater.includes(video.id);
    const videoNotes = state.notes[video.id] || [];
    const avatarBg = getAvatarColor(video.channel);

    // Find prev/next in library
    const libIdx = state.videos.findIndex((v) => v.id === video.id);
    const prevVideo = libIdx > 0 ? state.videos[libIdx - 1] : null;
    const nextVideo = libIdx >= 0 && libIdx < state.videos.length - 1 ? state.videos[libIdx + 1] : state.videos[0];

    mainEl.innerHTML = `
      <div class="watch-layout ${theaterMode ? 'theater' : ''}" id="watch-layout">
        <div class="watch-primary">
          <div class="player-shell">
            <iframe
              src="${embedSrc}"
              title="${escapeHtml(video.title)}"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowfullscreen
              referrerpolicy="strict-origin-when-cross-origin"
            ></iframe>
          </div>

          <div class="watch-info">
            <h1 class="watch-title" id="watch-title-text">${escapeHtml(video.title)}</h1>

            <div class="watch-bar">
              <div class="channel-block">
                <div class="avatar" id="watch-channel-avatar" style="background:${avatarBg}">${escapeHtml(getInitial(video.channel))}</div>
                <div>
                  <p class="channel-name" id="watch-channel-name">${escapeHtml(video.channel)}</p>
                  <p class="channel-sub">श्रेणी: ${escapeHtml(video.category || 'अन्य')} • ${state.settings.privacyMode ? 'No-Cookie एम्बेड' : 'YouTube एम्बेड'}</p>
                </div>
              </div>

              <div class="action-pills">
                <button class="pill-btn ${isLiked ? 'active' : ''}" id="btn-like" aria-pressed="${isLiked}">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="${isLiked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"></path>
                    <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
                  </svg>
                  <span>${isLiked ? 'पसंद है' : 'पसंद करें'}</span>
                </button>

                <button class="pill-btn ${isLater ? 'active' : ''}" id="btn-later" aria-pressed="${isLater}">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="${isLater ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="9"></circle>
                    <polyline points="12 7 12 12 15.5 14"></polyline>
                  </svg>
                  <span>${isLater ? 'सेव है' : 'बाद में देखें'}</span>
                </button>

                <button class="pill-btn" id="btn-save-pl">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <line x1="8" y1="6" x2="21" y2="6"></line>
                    <line x1="8" y1="12" x2="21" y2="12"></line>
                    <line x1="8" y1="18" x2="15" y2="18"></line>
                    <line x1="19" y1="15" x2="19" y2="21"></line>
                    <line x1="16" y1="18" x2="22" y2="18"></line>
                  </svg>
                  <span>प्लेलिस्ट</span>
                </button>

                <button class="pill-btn pill-icon" id="btn-copy-link" title="YouTube लिंक कॉपी करें" aria-label="लिंक कॉपी करें">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                  </svg>
                </button>

                <button class="pill-btn pill-icon ${theaterMode ? 'active' : ''}" id="btn-theater" title="थिएटर मोड (शॉर्टकट: T)" aria-label="थिएटर मोड">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="2" y="5" width="20" height="14" rx="2"></rect>
                  </svg>
                </button>

                ${
                  prevVideo
                    ? `<button class="pill-btn pill-icon" id="btn-prev" title="पिछला: ${escapeHtml(prevVideo.title)}" aria-label="पिछला वीडियो">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <polyline points="15 18 9 12 15 6"></polyline>
                        </svg>
                      </button>`
                    : ''
                }
                ${
                  nextVideo && nextVideo.id !== video.id
                    ? `<button class="pill-btn pill-icon" id="btn-next" title="अगला: ${escapeHtml(nextVideo.title)}" aria-label="अगला वीडियो">
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <polyline points="9 18 15 12 9 6"></polyline>
                        </svg>
                      </button>`
                    : ''
                }

                <button class="pill-btn pill-icon" id="btn-delete-video" title="लाइब्रेरी से हटाएँ" aria-label="वीडियो हटाएँ">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                    <path d="M10 11v6"></path>
                    <path d="M14 11v6"></path>
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
                  </svg>
                </button>
              </div>
            </div>

            <div class="watch-tip">
              <span>${
                isFileProtocol
                  ? 'ध्यान दें: YouTube वीडियो चलाने के लिए <code>start-meratube.bat</code> (Windows) या <code>start-meratube.sh</code> (Mac/Linux) चलाएँ — सीधे file:// पर YouTube एम्बेड रोक देता है।'
                  : 'अगर वीडियो लोड न हो, तो मोड बदलें या सीधे YouTube पर खोलें। (अपने कंप्यूटर/फ़ोन ब्राउज़र में सामान्य रूप से चलेगा।)'
              }</span>
              <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
                <button type="button" class="pill-btn" id="btn-switch-embed" style="height:30px;font-size:12px">
                  ${state.settings.privacyMode ? 'Standard मोड आज़माएँ' : 'No-Cookie मोड आज़माएँ'}
                </button>
                <a href="${ytUrl}" target="_blank" rel="noopener">YouTube पर खोलें ↗</a>
              </div>
            </div>
          </div>

          <section class="notes-card">
            <h3>
              मेरे नोट्स / कमेंट्स
              <span class="nav-badge">${videoNotes.length}</span>
            </h3>
            <form class="note-form" id="note-form">
              <input type="text" id="note-input" placeholder="इस वीडियो के बारे में अपना नोट या कमेंट लिखें..." required />
              <button type="submit" class="btn-primary">जोड़ें</button>
            </form>
            <div class="notes-list" id="notes-list">
              ${
                videoNotes.length
                  ? videoNotes
                      .map(
                        (n, idx) => `
                  <div class="note-item">
                    <div>
                      <p>${escapeHtml(n.text)}</p>
                      <span class="note-time">${formatTimeAgo(n.at)}</span>
                    </div>
                    <button class="icon-btn-sm" data-del-note="${idx}" title="नोट हटाएँ" aria-label="नोट हटाएँ">
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </button>
                  </div>`
                      )
                      .join('')
                  : `<p style="margin:0;color:var(--text-muted);font-size:13px">अभी कोई नोट नहीं है। ज़रूरी बातें या पसंदीदा टाइमस्टैम्प यहाँ लिखकर रखें।</p>`
              }
            </div>
          </section>
        </div>

        <aside class="watch-queue">
          <div class="queue-header">
            <h3>अगला वीडियो</h3>
            <span class="nav-badge">${state.videos.length}</span>
          </div>
          <div class="queue-list">${renderQueueItems(video.id)}</div>
        </aside>
      </div>
    `;

    // Events
    const switchEmbedBtn = document.getElementById('btn-switch-embed');
    if (switchEmbedBtn) {
      switchEmbedBtn.addEventListener('click', () => {
        state.settings.privacyMode = !state.settings.privacyMode;
        saveState();
        showToast(state.settings.privacyMode ? 'No-Cookie मोड चालू हुआ' : 'Standard मोड चालू हुआ');
        renderWatch();
      });
    }
    document.getElementById('btn-like').addEventListener('click', () => {
      toggleLike(video.id);
      renderWatch();
    });
    document.getElementById('btn-later').addEventListener('click', () => {
      toggleWatchLater(video.id);
      renderWatch();
    });
    document.getElementById('btn-save-pl').addEventListener('click', () => {
      openPlaylistModal(video.id);
    });
    document.getElementById('btn-copy-link').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(ytUrl);
        showToast('YouTube लिंक कॉपी हो गया!');
      } catch {
        showToast(ytUrl);
      }
    });
    document.getElementById('btn-delete-video').addEventListener('click', () => {
      removeVideoFromLibrary(video.id);
    });

    const prevBtn = document.getElementById('btn-prev');
    if (prevBtn && prevVideo) prevBtn.addEventListener('click', () => openWatch(prevVideo.id));
    const nextBtn = document.getElementById('btn-next');
    if (nextBtn && nextVideo) nextBtn.addEventListener('click', () => openWatch(nextVideo.id));

    document.getElementById('note-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('note-input');
      const text = input.value.trim();
      if (!text) return;
      if (!state.notes[video.id]) state.notes[video.id] = [];
      state.notes[video.id].unshift({ text, at: Date.now() });
      saveState();
      showToast('नोट सेव हो गया!');
      renderWatch();
    });

    mainEl.querySelectorAll('[data-del-note]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.delNote);
        state.notes[video.id].splice(idx, 1);
        saveState();
        renderWatch();
      });
    });

    bindWatchCommonEvents();
  }

  function renderQueueItems(currentId = null) {
    return state.videos
      .map((v) => {
        const fallback = fallbackThumbSvg(v.channel);
        return `
        <div class="queue-item ${v.id === currentId ? 'playing' : ''}" data-queue-id="${escapeHtml(v.id)}">
          <div class="queue-thumb">
            <img src="${getThumbnail(v.id, 'mqdefault')}" alt="${escapeHtml(v.title)}" loading="lazy" onerror="this.onerror=null;this.src='${fallback}';" />
            ${v.id === currentId ? '<span class="thumb-badge left">चल रहा</span>' : ''}
          </div>
          <div class="queue-meta">
            <h4 class="queue-title">${escapeHtml(v.title)}</h4>
            <p class="queue-sub">${escapeHtml(v.channel)}</p>
          </div>
        </div>
      `;
      })
      .join('');
  }

  function bindWatchCommonEvents() {
    const theaterBtn = document.getElementById('btn-theater');
    if (theaterBtn) {
      theaterBtn.addEventListener('click', () => {
        theaterMode = !theaterMode;
        const layout = document.getElementById('watch-layout') || mainEl.querySelector('.watch-layout');
        if (layout) layout.classList.toggle('theater', theaterMode);
        theaterBtn.classList.toggle('active', theaterMode);
      });
    }

    mainEl.querySelectorAll('[data-queue-id]').forEach((el) => {
      el.addEventListener('click', () => openWatch(el.dataset.queueId));
    });
  }

  function renderCollectionView(title, subtitle, idList, opts = {}) {
    const videos = idList.map((id) => state.videos.find((v) => v.id === id)).filter(Boolean);
    mainEl.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">${escapeHtml(title)} <span class="nav-badge">${videos.length}</span></h1>
          <p class="view-subtitle">${escapeHtml(subtitle)}</p>
        </div>
        <div class="view-actions">
          ${videos.length ? '<button class="btn-primary" id="btn-play-first">चलाएँ</button>' : ''}
          ${opts.showClearHistory && videos.length ? '<button class="btn-danger" id="btn-clear-history">इतिहास साफ़ करें</button>' : ''}
        </div>
      </div>

      ${
        videos.length
          ? `<section class="video-grid">${videos.map((v) => renderVideoCard(v)).join('')}</section>`
          : `
        <div class="empty-state">
          <svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="1.6">
            <rect x="3" y="5" width="18" height="14" rx="2"></rect>
            <path d="M10 9l5 3-5 3V9z"></path>
          </svg>
          <h3>यहाँ अभी कोई वीडियो नहीं है</h3>
          <p>होम से वीडियो देखें, लाइक करें या "बाद में देखें" में जोड़ें।</p>
          <button class="btn-primary" id="btn-go-home">होम पर जाएँ</button>
        </div>
      `
      }
    `;

    const playFirst = document.getElementById('btn-play-first');
    if (playFirst) playFirst.addEventListener('click', () => openWatch(videos[0].id));
    const clearHist = document.getElementById('btn-clear-history');
    if (clearHist) {
      clearHist.addEventListener('click', () => {
        state.history = [];
        saveState();
        showToast('देखने का इतिहास साफ़ हो गया');
        render();
      });
    }
    const goHome = document.getElementById('btn-go-home');
    if (goHome) goHome.addEventListener('click', () => navigate('home'));

    bindCardEvents(mainEl);
  }

  function renderPlaylistView() {
    const pl = state.playlists.find((p) => p.id === activePlaylistId);
    if (!pl) {
      navigate('home');
      return;
    }
    const videos = pl.videoIds.map((id) => state.videos.find((v) => v.id === id)).filter(Boolean);

    mainEl.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">${escapeHtml(pl.name)} <span class="nav-badge">${videos.length}</span></h1>
          <p class="view-subtitle">आपकी कस्टम प्लेलिस्ट</p>
        </div>
        <div class="view-actions">
          ${videos.length ? '<button class="btn-primary" id="btn-pl-play">प्लेलिस्ट चलाएँ</button>' : ''}
          <button class="btn-secondary" id="btn-pl-add">वीडियो जोड़ें</button>
          <button class="btn-danger" id="btn-pl-delete">प्लेलिस्ट हटाएँ</button>
        </div>
      </div>

      ${
        videos.length
          ? `<section class="video-grid">${videos.map((v) => renderVideoCard(v)).join('')}</section>`
          : `
        <div class="empty-state">
          <h3>यह प्लेलिस्ट खाली है</h3>
          <p>किसी भी वीडियो पर प्लेलिस्ट आइकन दबाकर या नया YouTube लिंक पेस्ट करके इसमें वीडियो जोड़ें।</p>
          <button class="btn-primary" id="btn-pl-empty-add">वीडियो जोड़ें</button>
        </div>
      `
      }
    `;

    const playBtn = document.getElementById('btn-pl-play');
    if (playBtn) playBtn.addEventListener('click', () => openWatch(videos[0].id));
    document.getElementById('btn-pl-add').addEventListener('click', () => openAddModal(pl.id));
    const emptyAdd = document.getElementById('btn-pl-empty-add');
    if (emptyAdd) emptyAdd.addEventListener('click', () => openAddModal(pl.id));
    document.getElementById('btn-pl-delete').addEventListener('click', () => {
      state.playlists = state.playlists.filter((p) => p.id !== pl.id);
      saveState();
      showToast(`"${pl.name}" प्लेलिस्ट हटाई गई`);
      navigate('home');
    });

    bindCardEvents(mainEl);
  }

  function renderLiveSearchView() {
    const hasKey = Boolean((state.settings.apiKey || '').trim());
    mainEl.innerHTML = `
      <div class="view-header">
        <div>
          <h1 class="view-title">
            YouTube खोज
            <span class="status-pill ${hasKey ? 'connected' : ''}">
              ${hasKey ? 'API जुड़ा है' : 'API Key आवश्यक'}
            </span>
          </h1>
          <p class="view-subtitle">सीधे YouTube से वीडियो खोजें और एक क्लिक में MeraTube के अंदर चलाएँ।</p>
        </div>
      </div>

      <section class="panel yt-search-hero">
        <form class="live-search-form" id="live-search-form">
          <input
            type="text"
            id="live-search-input"
            value="${escapeHtml(liveSearchQuery)}"
            placeholder="YouTube पर कुछ भी खोजें या वीडियो लिंक पेस्ट करें..."
            required
          />
          <button type="submit" class="btn-primary">खोजें</button>
        </form>
        <p class="field-hint">
          ${
            hasKey
              ? 'आपकी YouTube Data API v3 key सेट है — खोज के परिणाम सीधे यहीं दिखेंगे और प्ले होंगे।'
              : 'बिना API key के भी आप ऊपर किसी भी YouTube वीडियो का लिंक पेस्ट करके चला सकते हैं, या नीचे YouTube पर खोजकर उसका लिंक यहाँ डाल सकते हैं।'
          }
        </p>
        ${
          !hasKey
            ? `
          <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
            <button class="btn-secondary" id="btn-open-settings">API Key जोड़ें (लाइव खोज के लिए)</button>
            <a class="btn-ghost" id="btn-yt-external" href="https://www.youtube.com/results?search_query=${encodeURIComponent(liveSearchQuery || 'hindi tech')}" target="_blank" rel="noopener">YouTube पर खोजें ↗</a>
          </div>
        `
            : ''
        }
      </section>

      ${
        liveSearchLoading
          ? `<div class="loading-box"><div class="spinner"></div>YouTube से वीडियो खोजे जा रहे हैं...</div>`
          : liveSearchError && liveSearchError !== 'no-key'
          ? `
        <div class="panel" style="border-color:var(--accent)">
          <h2>खोज पूरी नहीं हो सकी</h2>
          <p class="panel-desc">${escapeHtml(liveSearchError)}</p>
          <button class="btn-secondary" id="btn-fix-key">सेटिंग्स में API Key जाँचें</button>
        </div>
      `
          : liveSearchResults.length
          ? `<section class="video-grid">${liveSearchResults.map((v) => renderVideoCard(v, { badge: 'YouTube' })).join('')}</section>`
          : ''
      }
    `;

    document.getElementById('live-search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('live-search-input').value.trim();
      if (q) runLiveYouTubeSearch(q);
    });

    const openSettingsBtn = document.getElementById('btn-open-settings');
    if (openSettingsBtn) openSettingsBtn.addEventListener('click', () => navigate('settings'));
    const fixKeyBtn = document.getElementById('btn-fix-key');
    if (fixKeyBtn) fixKeyBtn.addEventListener('click', () => navigate('settings'));

    bindCardEvents(mainEl);
  }

  function renderSettingsView() {
    mainEl.innerHTML = `
      <div class="settings-grid">
        <div class="view-header">
          <div>
            <h1 class="view-title">सेटिंग्स</h1>
            <p class="view-subtitle">प्लेयर, थीम और लाइव YouTube खोज की सेटिंग्स बदलें।</p>
          </div>
        </div>

        <section class="panel">
          <h2>लाइव YouTube खोज (YouTube Data API v3)</h2>
          <p class="panel-desc">
            बिना API Key के भी MeraTube में किसी भी YouTube लिंक को पेस्ट करके वीडियो देखा जा सकता है।
            अगर आप चाहते हैं कि सर्च बॉक्स में लिखते ही पूरे YouTube के लाइव परिणाम यहीं आएँ, तो अपनी मुफ़्त Google API Key जोड़ें।
          </p>
          <form id="api-key-form" class="field">
            <label for="api-key-input">YouTube Data API v3 Key</label>
            <div class="input-row">
              <input
                type="password"
                id="api-key-input"
                value="${escapeHtml(state.settings.apiKey || '')}"
                placeholder="AIzaSy..."
                autocomplete="off"
              />
              <button type="submit" class="btn-primary">सेव करें</button>
              ${state.settings.apiKey ? '<button type="button" class="btn-ghost" id="btn-remove-key">हटाएँ</button>' : ''}
            </div>
            <p class="field-hint">Key केवल आपके ब्राउज़र के LocalStorage में रहती है, कहीं बाहर नहीं भेजी जाती।</p>
          </form>
          <ol class="steps-list">
            <li><a href="https://console.cloud.google.com/" target="_blank" rel="noopener">Google Cloud Console</a> खोलें और एक नया प्रोजेक्ट बनाएँ।</li>
            <li>APIs & Services → Library में जाकर <code>YouTube Data API v3</code> चालू (Enable) करें।</li>
            <li>Credentials → Create Credentials → <code>API key</code> पर क्लिक करें और उसे यहाँ पेस्ट करें।</li>
          </ol>
        </section>

        <section class="panel">
          <h2>प्लेयर और डिस्प्ले</h2>
          <div class="toggle-row">
            <div>
              <strong>डार्क थीम</strong>
              <span>आँखों के लिए आरामदायक सिनेमा डार्क मोड</span>
            </div>
            <label class="switch">
              <input type="checkbox" id="opt-dark" ${state.settings.theme === 'dark' ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="toggle-row">
            <div>
              <strong>ऑटोप्ले</strong>
              <span>वीडियो खुलते ही अपने-आप प्ले शुरू हो</span>
            </div>
            <label class="switch">
              <input type="checkbox" id="opt-autoplay" ${state.settings.autoplay ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <div class="toggle-row">
            <div>
              <strong>प्राइवेसी मोड (youtube-nocookie)</strong>
              <span>कम ट्रैकिंग के लिए YouTube का नो-कूकी एम्बेड इस्तेमाल करें</span>
            </div>
            <label class="switch">
              <input type="checkbox" id="opt-privacy" ${state.settings.privacyMode ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
        </section>

        <section class="panel">
          <h2>बैकअप और डेटा</h2>
          <p class="panel-desc">अपनी प्लेलिस्ट, जोड़े गए वीडियो और नोट्स को JSON फ़ाइल में सेव करें या वापस लोड करें।</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn-secondary" id="btn-export-data">बैकअप डाउनलोड करें</button>
            <label class="btn-secondary" style="cursor:pointer">
              बैकअप इम्पोर्ट करें
              <input type="file" id="import-file-input" accept="application/json" hidden />
            </label>
            <button class="btn-danger" id="btn-reset-app">डिफ़ॉल्ट पर रीसेट करें</button>
          </div>
        </section>
      </div>
    `;

    document.getElementById('api-key-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.settings.apiKey = document.getElementById('api-key-input').value.trim();
      saveState();
      showToast(state.settings.apiKey ? 'API Key सेव हो गई!' : 'API Key खाली रखी गई');
      renderSettingsView();
    });

    const removeKey = document.getElementById('btn-remove-key');
    if (removeKey) {
      removeKey.addEventListener('click', () => {
        state.settings.apiKey = '';
        saveState();
        showToast('API Key हटा दी गई');
        renderSettingsView();
      });
    }

    document.getElementById('opt-dark').addEventListener('change', (e) => {
      state.settings.theme = e.target.checked ? 'dark' : 'light';
      applyTheme();
      saveState();
    });
    document.getElementById('opt-autoplay').addEventListener('change', (e) => {
      state.settings.autoplay = e.target.checked;
      saveState();
      showToast(e.target.checked ? 'ऑटोप्ले चालू है' : 'ऑटोप्ले बंद है');
    });
    document.getElementById('opt-privacy').addEventListener('change', (e) => {
      state.settings.privacyMode = e.target.checked;
      saveState();
      showToast(e.target.checked ? 'प्राइवेसी मोड चालू है' : 'सामान्य एम्बेड मोड चालू है');
    });

    document.getElementById('btn-export-data').addEventListener('click', () => {
      const exportData = { ...state, settings: { ...state.settings, apiKey: '' } };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'meratube-backup.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('बैकअप डाउनलोड हो गया!');
    });

    document.getElementById('import-file-input').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!Array.isArray(parsed.videos)) throw new Error('Invalid');
          state = {
            ...createDefaultState(),
            ...parsed,
            settings: {
              ...state.settings,
              ...(parsed.settings || {}),
              apiKey: state.settings.apiKey || '',
            },
          };
          applyTheme();
          saveState();
          showToast('बैकअप सफलतापूर्वक लोड हुआ!');
          renderSettingsView();
        } catch {
          showToast('यह सही बैकअप फ़ाइल नहीं है।');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('btn-reset-app').addEventListener('click', () => {
      state = createDefaultState();
      applyTheme();
      saveState();
      showToast('MeraTube डिफ़ॉल्ट पर रीसेट हो गया');
      navigate('home');
    });
  }

  function bindCardEvents(container) {
    container.querySelectorAll('.video-card[data-play-id]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-card-later]') || e.target.closest('[data-card-playlist]')) {
          return;
        }
        const id = card.dataset.playId;
        if (card.dataset.live === '1') {
          const liveVideo = liveSearchResults.find((v) => v.id === id);
          if (liveVideo) ensureVideoSaved(liveVideo);
        }
        openWatch(id);
      });
    });

    container.querySelectorAll('[data-card-later]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.cardLater;
        const live = liveSearchResults.find((v) => v.id === id);
        if (live) ensureVideoSaved(live);
        toggleWatchLater(id);
        render();
      });
    });

    container.querySelectorAll('[data-card-playlist]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.cardPlaylist;
        const live = liveSearchResults.find((v) => v.id === id);
        if (live) ensureVideoSaved(live);
        openPlaylistModal(id);
      });
    });
  }

  /* ---------- Modals ---------- */
  const addModal = document.getElementById('add-modal');
  const urlInput = document.getElementById('video-url-input');
  const titleInput = document.getElementById('video-title-input');
  const channelInput = document.getElementById('video-channel-input');
  const catInput = document.getElementById('video-category-input');
  const plSelect = document.getElementById('video-playlist-input');
  const urlFeedback = document.getElementById('url-feedback');
  const previewCard = document.getElementById('add-preview-card');
  const previewThumb = document.getElementById('add-preview-thumb');
  const previewType = document.getElementById('add-preview-type');
  const previewId = document.getElementById('add-preview-id');

  function openAddModal(preselectPlaylistId = '') {
    plSelect.innerHTML =
      `<option value="">— कोई नहीं —</option>` +
      state.playlists
        .map(
          (p) =>
            `<option value="${escapeHtml(p.id)}" ${p.id === preselectPlaylistId ? 'selected' : ''}>${escapeHtml(p.name)}</option>`
        )
        .join('');
    urlInput.value = '';
    titleInput.value = '';
    channelInput.value = '';
    urlFeedback.textContent = 'लिंक पेस्ट करते ही वीडियो का नाम और चैनल अपने-आप आ जाएगा।';
    urlFeedback.className = 'field-hint';
    previewCard.classList.add('hidden');
    addModal.classList.remove('hidden');
    setTimeout(() => urlInput.focus(), 50);
  }

  function closeAddModal() {
    addModal.classList.add('hidden');
  }

  let fetchDebounce = null;
  async function handleAddUrlPreview() {
    const parsed = parseYouTubeInput(urlInput.value);
    if (!parsed) {
      previewCard.classList.add('hidden');
      if (urlInput.value.trim()) {
        urlFeedback.textContent = 'यह सही YouTube लिंक नहीं लग रहा है।';
        urlFeedback.className = 'field-hint err';
      } else {
        urlFeedback.textContent = 'लिंक पेस्ट करते ही वीडियो का नाम और चैनल अपने-आप आ जाएगा।';
        urlFeedback.className = 'field-hint';
      }
      return;
    }

    if (parsed.videoId) {
      previewThumb.src = getThumbnail(parsed.videoId);
      previewThumb.onerror = () => {
        previewThumb.src = fallbackThumbSvg('YouTube');
      };
      previewType.textContent = 'YouTube वीडियो';
      previewId.textContent = `ID: ${parsed.videoId}`;
      previewCard.classList.remove('hidden');
      urlFeedback.textContent = 'वीडियो की जानकारी लाई जा रही है...';
      urlFeedback.className = 'field-hint';

      const meta = await fetchVideoMetadata(parsed.videoId);
      if (meta) {
        if (!titleInput.value.trim()) titleInput.value = meta.title;
        if (!channelInput.value.trim()) channelInput.value = meta.channel;
        urlFeedback.textContent = 'जानकारी सफलतापूर्वक मिल गई!';
        urlFeedback.className = 'field-hint ok';
      } else {
        urlFeedback.textContent = 'शीर्षक अपने-आप नहीं मिल सका — आप खुद लिख सकते हैं या सीधे चलाएँ।';
        urlFeedback.className = 'field-hint';
      }
    } else if (parsed.playlistId) {
      previewCard.classList.remove('hidden');
      previewThumb.src = fallbackThumbSvg('Playlist');
      previewType.textContent = 'YouTube प्लेलिस्ट';
      previewId.textContent = `Playlist: ${parsed.playlistId}`;
      urlFeedback.textContent = 'यह पूरी प्लेलिस्ट सीधे MeraTube में चल सकती है।';
      urlFeedback.className = 'field-hint ok';
    }
  }

  function submitAddVideo(playImmediately) {
    const parsed = parseYouTubeInput(urlInput.value);
    if (!parsed) {
      urlFeedback.textContent = 'कृपया सही YouTube वीडियो या प्लेलिस्ट लिंक डालें।';
      urlFeedback.className = 'field-hint err';
      urlInput.focus();
      return;
    }

    if (!parsed.videoId && parsed.playlistId) {
      closeAddModal();
      openEmbedPlaylist(parsed.playlistId);
      return;
    }

    const existing = state.videos.find((v) => v.id === parsed.videoId);
    const title = titleInput.value.trim() || existing?.title || `YouTube वीडियो (${parsed.videoId})`;
    const channel = channelInput.value.trim() || existing?.channel || 'YouTube';
    const category = catInput.value || 'अन्य';

    if (existing) {
      existing.title = title;
      existing.channel = channel;
      existing.category = category;
    } else {
      state.videos.unshift({
        id: parsed.videoId,
        title,
        channel,
        category,
        addedAt: Date.now(),
        isCustom: true,
      });
    }

    const targetPlId = plSelect.value;
    if (targetPlId) {
      const pl = state.playlists.find((p) => p.id === targetPlId);
      if (pl && !pl.videoIds.includes(parsed.videoId)) {
        pl.videoIds.unshift(parsed.videoId);
      }
    }

    saveState();
    closeAddModal();
    showToast('वीडियो आपकी लाइब्रेरी में जुड़ गया!');

    if (playImmediately) {
      openWatch(parsed.videoId, parsed.playlistId);
    } else {
      render();
    }
  }

  // Playlist Checklist Modal
  const playlistModal = document.getElementById('playlist-modal');
  function openPlaylistModal(videoId) {
    modalTargetVideoId = videoId;
    renderPlaylistChecklist();
    playlistModal.classList.remove('hidden');
  }
  function closePlaylistModal() {
    playlistModal.classList.add('hidden');
    modalTargetVideoId = null;
  }
  function renderPlaylistChecklist() {
    const list = document.getElementById('playlist-checklist');
    if (!state.playlists.length) {
      list.innerHTML = `<p style="margin:0 0 8px;font-size:13px;color:var(--text-secondary)">नीचे अपनी पहली प्लेलिस्ट बनाएँ।</p>`;
      return;
    }
    list.innerHTML = state.playlists
      .map((pl) => {
        const checked = pl.videoIds.includes(modalTargetVideoId);
        return `
        <div class="playlist-check-item">
          <label>
            <input type="checkbox" data-pl-check="${escapeHtml(pl.id)}" ${checked ? 'checked' : ''} />
            <span>${escapeHtml(pl.name)}</span>
          </label>
          <span class="nav-badge">${pl.videoIds.length}</span>
        </div>
      `;
      })
      .join('');
    list.querySelectorAll('[data-pl-check]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const pl = state.playlists.find((p) => p.id === cb.dataset.plCheck);
        if (!pl) return;
        if (cb.checked) {
          if (!pl.videoIds.includes(modalTargetVideoId)) pl.videoIds.unshift(modalTargetVideoId);
          showToast(`"${pl.name}" में जोड़ा गया`);
        } else {
          pl.videoIds = pl.videoIds.filter((id) => id !== modalTargetVideoId);
          showToast(`"${pl.name}" से हटाया गया`);
        }
        saveState();
        renderPlaylistChecklist();
      });
    });
  }

  // Create Playlist Modal
  const createPlaylistModal = document.getElementById('create-playlist-modal');
  function openCreatePlaylistModal() {
    document.getElementById('new-playlist-name').value = '';
    createPlaylistModal.classList.remove('hidden');
    setTimeout(() => document.getElementById('new-playlist-name').focus(), 50);
  }
  function closeCreatePlaylistModal() {
    createPlaylistModal.classList.add('hidden');
  }

  /* ---------- Global Event Wiring ---------- */
  function init() {
    applyTheme();
    updateSidebarBadges();

    // Header events
    document.getElementById('brand-logo').addEventListener('click', (e) => {
      e.preventDefault();
      currentQuery = '';
      currentCategory = 'सभी';
      searchInput.value = '';
      searchClear.classList.add('hidden');
      navigate('home');
    });

    document.getElementById('menu-toggle').addEventListener('click', () => {
      if (window.innerWidth <= 820) {
        document.body.classList.toggle('sidebar-open');
      } else {
        document.body.classList.toggle('sidebar-collapsed');
      }
    });

    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('open-add-modal').addEventListener('click', () => openAddModal());

    // Search form
    searchInput.addEventListener('input', () => {
      const val = searchInput.value;
      searchClear.classList.toggle('hidden', !val);
      if (!parseYouTubeInput(val) && currentView === 'home') {
        currentQuery = val;
        renderHome();
      }
    });

    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      currentQuery = '';
      searchClear.classList.add('hidden');
      if (currentView === 'home') renderHome();
      searchInput.focus();
    });

    document.getElementById('search-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const val = searchInput.value.trim();
      if (!val) return;
      // Direct URL / Video ID -> play immediately!
      if (parseYouTubeInput(val)) {
        await playUrlOrId(val);
        return;
      }
      // If API key is configured, run live YouTube search
      if ((state.settings.apiKey || '').trim()) {
        runLiveYouTubeSearch(val);
      } else {
        currentQuery = val;
        navigate('home');
      }
    });

    // Sidebar navigation
    document.querySelectorAll('.sidebar .nav-item[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.view));
    });

    document.getElementById('sidebar-playlists').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-playlist-id]');
      if (!btn) return;
      navigate('playlist', { playlistId: btn.dataset.playlistId });
    });

    document.getElementById('btn-new-playlist').addEventListener('click', openCreatePlaylistModal);

    const localFileBtn = document.getElementById('nav-local-file');
    const localVideoPicker = document.getElementById('local-video-picker');
    if (localFileBtn && localVideoPicker) {
      localFileBtn.addEventListener('click', () => localVideoPicker.click());
      localVideoPicker.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (file) openLocalVideo(file);
        e.target.value = '';
      });
    }

    // Add modal events
    document.getElementById('close-add-modal').addEventListener('click', closeAddModal);
    document.getElementById('cancel-add-modal').addEventListener('click', closeAddModal);
    document.getElementById('fetch-meta-btn').addEventListener('click', handleAddUrlPreview);
    urlInput.addEventListener('input', () => {
      clearTimeout(fetchDebounce);
      fetchDebounce = setTimeout(handleAddUrlPreview, 420);
    });
    document.getElementById('add-video-form').addEventListener('submit', (e) => {
      e.preventDefault();
      submitAddVideo(true);
    });
    document.getElementById('add-only-btn').addEventListener('click', () => submitAddVideo(false));
    addModal.addEventListener('click', (e) => {
      if (e.target === addModal) closeAddModal();
    });

    // Playlist modal events
    document.getElementById('close-playlist-modal').addEventListener('click', closePlaylistModal);
    playlistModal.addEventListener('click', (e) => {
      if (e.target === playlistModal) closePlaylistModal();
    });
    document.getElementById('quick-create-playlist-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('quick-playlist-name');
      const name = input.value.trim();
      if (!name) return;
      const newPl = {
        id: 'pl-' + Date.now(),
        name,
        videoIds: modalTargetVideoId ? [modalTargetVideoId] : [],
      };
      state.playlists.push(newPl);
      input.value = '';
      saveState();
      renderPlaylistChecklist();
      showToast(`"${name}" प्लेलिस्ट बनी!`);
    });

    // Create playlist modal events
    document.getElementById('close-create-playlist-modal').addEventListener('click', closeCreatePlaylistModal);
    document.getElementById('cancel-create-playlist').addEventListener('click', closeCreatePlaylistModal);
    createPlaylistModal.addEventListener('click', (e) => {
      if (e.target === createPlaylistModal) closeCreatePlaylistModal();
    });
    document.getElementById('create-playlist-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('new-playlist-name').value.trim();
      if (!name) return;
      const newPl = { id: 'pl-' + Date.now(), name, videoIds: [] };
      state.playlists.push(newPl);
      saveState();
      closeCreatePlaylistModal();
      showToast(`"${name}" प्लेलिस्ट बनाई गई!`);
      navigate('playlist', { playlistId: newPl.id });
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (e.key === 'Escape') {
        closeAddModal();
        closePlaylistModal();
        closeCreatePlaylistModal();
        closeMobileSidebar();
      } else if (e.key === '/' && !isTyping) {
        e.preventDefault();
        searchInput.focus();
      } else if ((e.key === 't' || e.key === 'T') && !isTyping && currentView === 'watch') {
        const theaterBtn = document.getElementById('btn-theater');
        if (theaterBtn) theaterBtn.click();
      }
    });

    render();
  }

  init();
})();
