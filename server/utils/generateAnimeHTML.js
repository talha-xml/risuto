
const generateAnimeHTML = (animeList) => {
  // Escape characters that could break the embedded JSON script.
  const safeAnimeJSON = JSON.stringify(animeList).replace(
    /[<>&\u2028\u2029]/g,
    (char) => ({
      '<': '\\u003c',
      '>': '\\u003e',
      '&': '\\u0026',
      '\u2028': '\\u2028',
      '\u2029': '\\u2029'
    })[char]
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Risuto - Anime Library Backup</title>

  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: Arial, sans-serif;
      background: #100d1b;
      color: #f3f0fa;
      min-height: 100vh;
      padding: 30px 18px;
    }

    .container {
      max-width: 1100px;
      margin: auto;
    }

    header {
      margin-bottom: 30px;
    }

    .brand {
      color: #b69aff;
      font-size: 14px;
      font-weight: bold;
      letter-spacing: 2px;
      margin-bottom: 12px;
    }

    h1 {
      font-size: 30px;
      margin-bottom: 8px;
    }

    .subtitle {
      color: #aaa2bb;
      font-size: 14px;
    }

    /* STATISTICS */

    .stats {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 28px;
    }

    .stat-card {
      background: #1d182b;
      border: 1px solid #332945;
      border-radius: 11px;
      padding: 15px 16px;
      min-width: 0;
    }

    .stat-card span {
      display: block;
      color: #aaa2bb;
      font-size: 12px;
      margin-bottom: 8px;
      white-space: nowrap;
    }

    .stat-card strong {
      font-size: 23px;
      font-weight: 700;
    }

    .stat-card.favorite-stat {
      border-color: rgba(250, 204, 21, 0.25);
    }

    .stat-card.mature-stat {
      border-color: rgba(248, 113, 113, 0.25);
    }

    /* FILTERS */

    .filters {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr;
      gap: 12px;
      margin-bottom: 12px;
    }

    .extra-filters {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 20px;
    }

    input, select {
      width: 100%;
      padding: 12px;
      border-radius: 8px;
      border: 1px solid #3b3150;
      background: #1d182b;
      color: #f3f0fa;
      outline: none;
      font-size: 14px;
      min-width: 0;
    }

    input:focus, select:focus {
      border-color: #a78bfa;
    }

    .results-info {
      color: #aaa2bb;
      font-size: 13px;
      margin-bottom: 14px;
    }

    /* ANIME LIST */

    .anime-list {
      display: grid;
      gap: 12px;
    }

    .anime-card {
      background: #1d182b;
      border: 1px solid #332945;
      border-radius: 12px;
      padding: 18px;
      transition: border-color 0.2s ease;
    }

    /* Favorite only: light yellow */
    .anime-card.is-favorite {
      background: linear-gradient(
        110deg,
        rgba(250, 204, 21, 0.13),
        rgba(29, 24, 43, 0.96)
      );
      border-color: rgba(250, 204, 21, 0.35);
    }

    /* Mature only: light red */
    .anime-card.is-mature {
      background: linear-gradient(
        110deg,
        rgba(248, 113, 113, 0.14),
        rgba(29, 24, 43, 0.96)
      );
      border-color: rgba(248, 113, 113, 0.35);
    }

    /* Both favorite and mature: split yellow/red */
    .anime-card.is-favorite.is-mature {
      background: linear-gradient(
        110deg,
        rgba(250, 204, 21, 0.15) 0%,
        rgba(250, 204, 21, 0.15) 49.5%,
        rgba(248, 113, 113, 0.15) 50.5%,
        rgba(248, 113, 113, 0.15) 100%
      );
      border-color: rgba(196, 145, 105, 0.45);
    }

    .anime-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 12px;
    }

    .anime-title {
      font-size: 17px;
      font-weight: bold;
      overflow-wrap: anywhere;
    }

    .status {
      flex-shrink: 0;
      background: #33264c;
      color: #cbb6ff;
      border-radius: 20px;
      padding: 6px 10px;
      font-size: 11px;
    }

    .anime-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 12px;
    }

    .tag {
      background: #292239;
      color: #c5b9d9;
      border-radius: 6px;
      padding: 5px 8px;
      font-size: 12px;
    }

    .notes {
      color: #b8b0c7;
      font-size: 13px;
      line-height: 1.6;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      margin-top: 8px;
    }

    .flags {
      color: #b69aff;
      font-size: 12px;
      margin-top: 10px;
    }

    .favorite-flag {
      color: #facc15;
    }

    .mature-flag {
      color: #f87171;
    }

    .empty {
      text-align: center;
      color: #aaa2bb;
      padding: 50px 15px;
      background: #1d182b;
      border: 1px solid #332945;
      border-radius: 12px;
    }

    footer {
      color: #817991;
      font-size: 12px;
      text-align: center;
      margin-top: 35px;
      line-height: 1.6;
    }

    /* RESPONSIVE */

    @media (max-width: 900px) {
      .stats {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }

      .filters {
        grid-template-columns: 1fr 1fr;
      }
    }

    @media (max-width: 550px) {
      body {
        padding: 22px 12px;
      }

      h1 {
        font-size: 24px;
      }

      .stats {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
      }

      .stat-card {
        padding: 13px;
      }

      .stat-card span {
        font-size: 11px;
      }

      .stat-card strong {
        font-size: 21px;
      }

      .filters,
      .extra-filters {
        grid-template-columns: 1fr;
      }

      .anime-top {
        flex-direction: column;
      }
    }
  </style>
</head>

<body>
  <main class="container">
    <header>
      <div class="brand">RISUTO</div>
      <h1>My Anime Library</h1>
      <p class="subtitle" id="export-date"></p>
    </header>

    <!-- STATISTICS -->
    <section class="stats">
      <div class="stat-card">
        <span>Total Anime</span>
        <strong id="total-count">0</strong>
      </div>

      <div class="stat-card">
        <span>Plan to Watch</span>
        <strong id="plan-count">0</strong>
      </div>

      <div class="stat-card">
        <span>Watching</span>
        <strong id="watching-count">0</strong>
      </div>

      <div class="stat-card">
        <span>Incomplete</span>
        <strong id="incomplete-count">0</strong>
      </div>

      <div class="stat-card">
        <span>Completed</span>
        <strong id="completed-count">0</strong>
      </div>

      <div class="stat-card">
        <span>On Hold</span>
        <strong id="hold-count">0</strong>
      </div>

      <div class="stat-card">
        <span>Dropped</span>
        <strong id="dropped-count">0</strong>
      </div>

      <div class="stat-card favorite-stat">
        <span>★ Favorites</span>
        <strong id="favorite-count">0</strong>
      </div>

      <div class="stat-card mature-stat">
        <span>Mature</span>
        <strong id="mature-count">0</strong>
      </div>
    </section>

    <!-- MAIN FILTERS -->
    <section class="filters">
      <input
        type="search"
        id="search"
        placeholder="Search anime titles..."
        aria-label="Search anime titles"
      >

      <select id="status-filter" aria-label="Filter by status">
        <option value="">All statuses</option>
      </select>

      <select id="genre-filter" aria-label="Filter by genre">
        <option value="">All genres</option>
      </select>

      <select id="sort-filter" aria-label="Sort anime">
        <option value="newest">Recently added</option>
        <option value="oldest">Oldest added</option>
        <option value="title-asc">Title: A to Z</option>
        <option value="title-desc">Title: Z to A</option>
        <option value="priority">Priority: High to Low</option>
      </select>
    </section>

    <!-- FAVORITE AND MATURE FILTERS -->
    <section class="extra-filters">
      <select id="favorite-filter" aria-label="Filter by favorites">
        <option value="">All anime</option>
        <option value="yes">Favorites only</option>
        <option value="no">Non-favorites only</option>
      </select>

      <select id="mature-filter" aria-label="Filter by mature content">
        <option value="">All content</option>
        <option value="yes">Mature only</option>
        <option value="no">Hide mature content</option>
      </select>
    </section>

    <p class="results-info" id="results-info"></p>
    <section class="anime-list" id="anime-list"></section>

    <footer>
      Offline library backup generated by Risuto.
      This file contains a snapshot of your library at export time.
    </footer>
  </main>

  <script id="anime-data" type="application/json">${safeAnimeJSON}</script>

  <script>
    (() => {
      const animeList = JSON.parse(
        document.getElementById('anime-data').textContent
      );

      const statuses = [
        'Plan to Watch',
        'Watching',
        'Incomplete',
        'Completed',
        'On Hold',
        'Dropped'
      ];

      const priorityOrder = {
        High: 3,
        Normal: 2,
        Low: 1
      };

      const elements = {
        search: document.getElementById('search'),
        status: document.getElementById('status-filter'),
        genre: document.getElementById('genre-filter'),
        sort: document.getElementById('sort-filter'),
        favorite: document.getElementById('favorite-filter'),
        mature: document.getElementById('mature-filter'),
        list: document.getElementById('anime-list'),
        results: document.getElementById('results-info')
      };

      const createOption = (select, value, label) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = label;
        select.appendChild(option);
      };

      // Populate status and genre filters.
      const allGenres = [...new Set(
        animeList.flatMap(anime => anime.genres || [])
      )].sort((a, b) => a.localeCompare(b));

      statuses.forEach(status => {
        createOption(elements.status, status, status);
      });

      allGenres.forEach(genre => {
        createOption(elements.genre, genre, genre);
      });

      // Calculate library statistics.
      const countStatus = status =>
        animeList.filter(anime => anime.status === status).length;

      const setCount = (id, value) => {
        document.getElementById(id).textContent = value;
      };

      setCount('total-count', animeList.length);
      setCount('plan-count', countStatus('Plan to Watch'));
      setCount('watching-count', countStatus('Watching'));
      setCount('incomplete-count', countStatus('Incomplete'));
      setCount('completed-count', countStatus('Completed'));
      setCount('hold-count', countStatus('On Hold'));
      setCount('dropped-count', countStatus('Dropped'));

      setCount(
        'favorite-count',
        animeList.filter(anime => anime.favorite).length
      );

      setCount(
        'mature-count',
        animeList.filter(anime => anime.mature).length
      );

      document.getElementById('export-date').textContent =
        'Exported on ' + new Date().toLocaleString();

      // Safely create text elements.
      const addText = (parent, tag, className, value) => {
        const element = document.createElement(tag);

        if (className) {
          element.className = className;
        }

        element.textContent = value;
        parent.appendChild(element);

        return element;
      };

      // Render an individual anime.
      const renderAnime = (anime) => {
        const card = document.createElement('article');

        card.className = 'anime-card';

        if (anime.favorite) {
          card.classList.add('is-favorite');
        }

        if (anime.mature) {
          card.classList.add('is-mature');
        }

        const top = document.createElement('div');
        top.className = 'anime-top';

        addText(top, 'div', 'anime-title', anime.title || 'Untitled');
        addText(top, 'span', 'status', anime.status || 'Unknown');

        card.appendChild(top);

        const meta = document.createElement('div');
        meta.className = 'anime-meta';

        if (anime.priority) {
          addText(meta, 'span', 'tag', 'Priority: ' + anime.priority);
        }

        (anime.genres || []).forEach(genre => {
          addText(meta, 'span', 'tag', genre);
        });

        card.appendChild(meta);

        if (anime.notes) {
          addText(card, 'p', 'notes', anime.notes);
        }

        if (anime.favorite || anime.mature) {
          const flags = document.createElement('div');
          flags.className = 'flags';

          if (anime.favorite) {
            addText(flags, 'span', 'favorite-flag', '★ Favorite');
          }

          if (anime.favorite && anime.mature) {
            addText(flags, 'span', '', ' · ');
          }

          if (anime.mature) {
            addText(flags, 'span', 'mature-flag', 'Mature content');
          }

          card.appendChild(flags);
        }

        const date = anime.createdAt
          ? new Date(anime.createdAt).toLocaleDateString()
          : '';

        if (date) {
          addText(card, 'p', 'notes', 'Added: ' + date);
        }

        return card;
      };

      // Apply filters and render the library.
      const render = () => {
        const query = elements.search.value.trim().toLowerCase();
        const status = elements.status.value;
        const genre = elements.genre.value;
        const sort = elements.sort.value;
        const favorite = elements.favorite.value;
        const mature = elements.mature.value;

        let filtered = animeList.filter(anime => {
          const matchesTitle =
            (anime.title || '').toLowerCase().includes(query);

          const matchesStatus =
            !status || anime.status === status;

          const matchesGenre =
            !genre || (anime.genres || []).includes(genre);

          const matchesFavorite =
            favorite === '' ||
            (favorite === 'yes' && anime.favorite) ||
            (favorite === 'no' && !anime.favorite);

          const matchesMature =
            mature === '' ||
            (mature === 'yes' && anime.mature) ||
            (mature === 'no' && !anime.mature);

          return (
            matchesTitle &&
            matchesStatus &&
            matchesGenre &&
            matchesFavorite &&
            matchesMature
          );
        });

        // Sorting.
        filtered.sort((a, b) => {
          if (sort === 'oldest') {
            return new Date(a.createdAt || 0) -
              new Date(b.createdAt || 0);
          }

          if (sort === 'title-asc') {
            return (a.title || '').localeCompare(b.title || '');
          }

          if (sort === 'title-desc') {
            return (b.title || '').localeCompare(a.title || '');
          }

          if (sort === 'priority') {
            return (priorityOrder[b.priority] || 0) -
              (priorityOrder[a.priority] || 0);
          }

          return new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0);
        });

        elements.list.replaceChildren();

        elements.results.textContent =
          'Showing ' + filtered.length + ' of ' +
          animeList.length + ' anime';

        if (!filtered.length) {
          addText(
            elements.list,
            'div',
            'empty',
            'No anime found. Try changing your search or filters.'
          );

          return;
        }

        filtered.forEach(anime => {
          elements.list.appendChild(renderAnime(anime));
        });
      };

      // Filter event listeners.
      elements.search.addEventListener('input', render);
      elements.status.addEventListener('change', render);
      elements.genre.addEventListener('change', render);
      elements.sort.addEventListener('change', render);
      elements.favorite.addEventListener('change', render);
      elements.mature.addEventListener('change', render);

      render();
    })();
  </script>
</body>
</html>`;
};

module.exports = generateAnimeHTML;

