import './style.css'

const moods = [
  {
    id: 'chill',
    name: 'Chill',
    emoji: '🌊',
    primary: '#00d2ff',
    secondary: '#3a7bd5',
    tertiary: '#000c24',
    query: 'chill lofi'
  },
  {
    id: 'energetic',
    name: 'Energetic',
    emoji: '⚡',
    primary: '#f8ff00',
    secondary: '#3ad59f',
    tertiary: '#1a2a00',
    query: 'upbeat pop'
  },
  {
    id: 'focus',
    name: 'Focus',
    emoji: '🧠',
    primary: '#a8c0ff',
    secondary: '#3f2b96',
    tertiary: '#0a0022',
    query: 'ambient focus'
  },
  {
    id: 'melancholy',
    name: 'Melancholy',
    emoji: '🌧️',
    primary: '#bdc3c7',
    secondary: '#2c3e50',
    tertiary: '#000000',
    query: 'melancholy'
  },
  {
    id: 'romantic',
    name: 'Romantic',
    emoji: '💖',
    primary: '#ff758c',
    secondary: '#ff7eb3',
    tertiary: '#24000a',
    query: 'romantic love'
  },
  {
    id: 'party',
    name: 'Party',
    emoji: '🥳',
    primary: '#e94057',
    secondary: '#f27121',
    tertiary: '#240a00',
    query: 'party dance'
  },
  {
    id: 'workout',
    name: 'Workout',
    emoji: '🏋️‍♂️',
    primary: '#11998e',
    secondary: '#38ef7d',
    tertiary: '#001a1a',
    query: 'workout energy'
  },
  {
    id: 'happy',
    name: 'Happy',
    emoji: '☀️',
    primary: '#fbd72b',
    secondary: '#f9484a',
    tertiary: '#2a0000',
    query: 'happy hits'
  },
  {
    id: 'relaxed',
    name: 'Relaxed',
    emoji: '☁️',
    primary: '#89f7fe',
    secondary: '#66a6ff',
    tertiary: '#000a1a',
    query: 'relaxing ambient'
  }
];

const moodSelector = document.querySelector('#mood-selector');
const currentMoodName = document.querySelector('#current-mood-name');
const moodIcon = document.querySelector('#mood-icon');
const songsList = document.querySelector('#songs-list');
const playerBar = document.querySelector('#player-bar');
const playerAlbumArt = document.querySelector('#player-album-art');
const playerTrackTitle = document.querySelector('#player-track-title');
const playerArtistName = document.querySelector('#player-artist-name');
const globalPlayPauseBtn = document.querySelector('#global-play-pause');
const playPauseIcon = document.querySelector('#play-pause-icon');
const playerProgressBar = document.querySelector('#player-progress-bar');

let currentLayer = 1;
let currentAudio = null;
let currentTrack = null;
let lastSongs = [];

function init() {
  renderMoodButtons();
  setupGlobalControls();
  // Set default mood
  setMood(moods[0], true);
}

function setupGlobalControls() {
  globalPlayPauseBtn.addEventListener('click', togglePlayPause);
}

function togglePlayPause() {
  if (!currentAudio) return;

  if (currentAudio.paused) {
    currentAudio.play();
    document.body.classList.add('playing');
    updatePlayPauseIcons(true);
  } else {
    currentAudio.pause();
    document.body.classList.remove('playing');
    updatePlayPauseIcons(false);
  }
}

function updatePlayPauseIcons(isPlaying) {
  const pausePath = 'M6 19h4V5H6v14zm8-14v14h4V5h-4z';
  const playPath = 'M8 5v14l11-7z';
  const path = isPlaying ? pausePath : playPath;

  playPauseIcon.querySelector('path').setAttribute('d', path);
  // Also update icons in the songs grid
  renderSongs(lastSongs);
}

function renderMoodButtons() {
  moodSelector.innerHTML = moods.map(mood => `
    <button class="mood-btn" data-id="${mood.id}">
      <span>${mood.emoji}</span> ${mood.name}
    </button>
  `).join('');

  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const moodId = btn.getAttribute('data-id');
      const mood = moods.find(m => m.id === moodId);
      setMood(mood);
    });
  });
}

async function setMood(mood, isInitial = false) {
  // Update active button
  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-id') === mood.id);
  });

  // Update UI text
  currentMoodName.textContent = `${mood.name} Playlist`;
  moodIcon.innerHTML = `<span style="font-size: 2.5rem">${mood.emoji}</span>`;

  // Update Theme Variables for Mesh Gradient
  document.documentElement.style.setProperty('--primary-color', mood.primary);
  document.documentElement.style.setProperty('--secondary-color', mood.secondary);
  document.documentElement.style.setProperty('--tertiary-color', mood.tertiary);

  // Fetch and render songs
  renderLoading();
  const songs = await fetchSongsForMood(mood.query);
  lastSongs = songs;
  renderSongs(songs);
}

async function fetchSongsForMood(query) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&limit=12&media=music`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    return data.results.map(track => ({
      id: track.trackId,
      title: track.trackName,
      artist: track.artistName,
      albumArt: track.artworkUrl100.replace('100x100bb', '400x400bb'),
      preview: track.previewUrl
    }));
  } catch (error) {
    console.error('Error fetching songs:', error);
    return [];
  }
}

function renderLoading() {
  songsList.innerHTML = `
    <div class="loading-container">
      <div class="loader"></div>
      <p>Curating your playlist...</p>
    </div>
  `;
}

function renderSongs(songs) {
  if (songs.length === 0) {
    songsList.innerHTML = '<p style="grid-column: 1/-1; text-align: center; opacity: 0.5;">No songs found. Try another mood!</p>';
    return;
  }

  const currentPlayingId = currentTrack ? currentTrack.id : null;
  const isCurrentlyPaused = currentAudio ? currentAudio.paused : true;

  songsList.innerHTML = songs.map(song => `
    <div class="song-card ${currentPlayingId === song.id ? 'playing' : ''}" onclick="window.playSongById(${song.id})">
      <img src="${song.albumArt}" alt="${song.title}" class="album-art">
      <div class="song-info">
        <h3>${song.title}</h3>
        <p>${song.artist}</p>
      </div>
      <div class="play-icon">
        <svg width="20" height="20" viewBox="0 0 24 24">
          <path d="${(currentPlayingId === song.id && !isCurrentlyPaused) ? 'M6 19h4V5H6v14zm8-14v14h4V5h-4z' : 'M8 5v14l11-7z'}"/>
        </svg>
      </div>
    </div>
  `).join('');
}

window.playSongById = (id) => {
  const song = lastSongs.find(s => s.id === id);
  if (!song) return;

  if (currentAudio && currentTrack && currentTrack.id === id) {
    togglePlayPause();
    return;
  }

  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }

  currentTrack = song;
  currentAudio = new Audio(song.preview);
  currentAudio.play();

  // Show player bar
  playerBar.classList.remove('hidden');
  playerAlbumArt.src = song.albumArt;
  playerTrackTitle.textContent = song.title;
  playerArtistName.textContent = song.artist;

  document.body.classList.add('playing');
  updatePlayPauseIcons(true);

  currentAudio.ontimeupdate = () => {
    const progress = (currentAudio.currentTime / currentAudio.duration) * 100;
    playerProgressBar.style.width = `${progress}%`;
  };

  currentAudio.onended = () => {
    document.body.classList.remove('playing');
    updatePlayPauseIcons(false);
    playerProgressBar.style.width = '0%';
  };

  renderSongs(lastSongs);
};

init();
