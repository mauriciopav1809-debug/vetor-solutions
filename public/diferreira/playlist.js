// Playlist calm e player ambiente (Web Audio).
const PLAYLIST_TRACKS = [
      { titulo: 'Águas de Março (Instrumental)', artista: 'Tom Jobim · Bossa Calm', duracao: '3:32', estilo: 'Bossa Nova' },
      { titulo: 'Chega de Saudade (Violão Solo)', artista: 'João Gilberto', duracao: '2:01', estilo: 'Bossa Nova' },
      { titulo: 'Almost Blue', artista: 'Chet Baker', duracao: '4:56', estilo: 'Cool Jazz' },
      { titulo: 'Peace Piece', artista: 'Bill Evans', duracao: '6:42', estilo: 'Piano Solo' },
      { titulo: 'White Gloves', artista: 'Khruangbin', duracao: '3:38', estilo: 'Chill Groove' },
      { titulo: 'Sunrise', artista: 'Norah Jones', duracao: '3:20', estilo: 'Acústico' },
      { titulo: 'Coffee & Rain', artista: 'Lo-Fi Morning Sessions', duracao: '2:48', estilo: 'Lo-Fi Calm' },
      { titulo: 'Corcovado (Quiet Nights)', artista: 'Stan Getz & Astrud Gilberto', duracao: '4:15', estilo: 'Bossa Jazz' },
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
      const ul = document.getElementById('playlistTracks');
      ul.innerHTML = PLAYLIST_TRACKS.map((t, i) => `
        <li class="py-3 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <span class="w-6 text-xs font-mono text-cinzaQuente shrink-0">${String(i + 1).padStart(2, '0')}</span>
            <div class="min-w-0">
              <p class="text-sm font-medium text-espresso truncate">${t.titulo}</p>
              <p class="text-xs text-cinzaQuente truncate">${t.artista}</p>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="hidden sm:inline-block px-2 py-0.5 rounded-none bg-creme text-[11px] text-torra border border-areia/70">${t.estilo}</span>
            <span class="text-xs font-mono text-cinzaQuente">${t.duracao}</span>
          </div>
        </li>
      `).join('');

      document.getElementById('spotifyPlaylistLink').href = CONFIG.spotifyPlaylistUrl;
      document.getElementById('youtubePlaylistLink').href = CONFIG.youtubePlaylistUrl;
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
