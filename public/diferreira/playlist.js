// Playlist calm e player ambiente (Web Audio).
// Playlists públicas do Spotify (IDs conferidos). Para usar a playlist própria da Di.Ferreira, troque o id aqui.
const PLAYLISTS = [
  { nome: 'Coffee Table Jazz', id: '37i9dQZF1DWVqfgj8NZEp1' },
  { nome: 'Cafeteria', id: '37i9dQZF1DX6ziVCJnEm59' },
  { nome: 'Acústico da tarde', id: '37i9dQZF1DX4E3UdUs7fUx' },
  { nome: 'Lo-fi', id: '37i9dQZF1DWYoYGBbGKurt' },
];

    
function renderSoundscapes() {
      const container = document.getElementById('soundscapeButtons');
      container.innerHTML = SOUNDSCAPES.map((s) => {
        const active = s.id === state.soundscapeId;
        return `
          <button type="button" data-sc="${s.id}" class="sc-btn text-left p-3 rounded-none border transition-colors ${
            active
              ? 'bg-caramelo/20 border-caramelo text-creme'
              : 'bg-white/5 border-white/10 text-creme/80 hover:bg-white/10'
          }">
            <p class="text-xs font-semibold">${s.nome}</p>
            <p class="text-[11px] text-creme/60 mt-0.5 leading-snug">${s.desc}</p>
          </button>
        `;
      }).join('');

      container.querySelectorAll('.sc-btn').forEach((b) => {
        b.addEventListener('click', () => {
          state.soundscapeId = b.dataset.sc;
          renderSoundscapes();
          const sc = SOUNDSCAPES.find((s) => s.id === state.soundscapeId);
          if (sc) document.getElementById('ambientTitle').textContent = sc.nome;
          if (state.ambientPlaying) startAmbient();
        });
      });
    }

    
function renderPlaylistTracks() {
      const tabs = document.getElementById('plTabs');
      const frame = document.getElementById('plFrame');
      const link = document.getElementById('spotifyPlaylistLink');
      if (!tabs || !frame) return;
      const abrir = (i) => {
        const pl = PLAYLISTS[i];
        frame.src = 'https://open.spotify.com/embed/playlist/' + pl.id + '?utm_source=generator&theme=0';
        link.href = 'https://open.spotify.com/playlist/' + pl.id;
        tabs.querySelectorAll('button').forEach((b, n) => { b.setAttribute('aria-selected', String(n === i)); b.classList.toggle('on', n === i); });
      };
      tabs.innerHTML = PLAYLISTS.map((pl, i) => '<button type="button" role="tab" class="chipv px-3 py-2 bg-white text-espresso" data-i="' + i + '">' + pl.nome + '</button>').join('');
      tabs.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => abrir(Number(b.dataset.i))));
      abrir(0);
    }

    // ==================== NOTÍCIAS DO CAFÉ ====================
    
document.addEventListener('DOMContentLoaded', () => {
  renderSoundscapes();
  renderPlaylistTracks();
  updateAmbientUI();

  document.getElementById('ambientPlayBtn')?.addEventListener('click', toggleAmbient);
  document.getElementById('ambientVolume')?.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    state.ambientVolume = val / 100;
    document.getElementById('ambientVolumeText').textContent = `${val}%`;
    if (ambientMasterGain) ambientMasterGain.gain.value = state.ambientVolume * 0.65;
  });
  document.getElementById('rainToggle')?.addEventListener('change', (e) => {
    state.rainEnabled = e.target.checked;
    if (rainGainNode) rainGainNode.gain.value = state.rainEnabled ? 0.22 : 0.0;
  });

  if (window.lucide) lucide.createIcons();
});
