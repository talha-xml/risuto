import { useState } from 'react';

import AnimeRow from './AnimeRow';
import AnimeModal from './AnimeModal';

import '../css/components/AnimeList.css';

const ALPHABET_FILTERS = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];

const getTitleGroup = (title) => {
  const firstChar = title?.trim()?.[0]?.toUpperCase() || '';
  return /^[A-Z]$/.test(firstChar) ? firstChar : '#';
};

function AnimeList({
  anime,
  search,
  status,
  priority,
  genre,
  sort,
  favoritesOnly,
  matureOnly,
  selectedLetter,
  setSelectedLetter,
  refreshAnime
}) {
  const [selectedAnime, setSelectedAnime] = useState(null);

  // Filters
  const filteredAnime = anime.filter((item) => {
    if (favoritesOnly && !item.favorite) {
      return false;
    }

    if (matureOnly && !item.mature) {
      return false;
    }

    const query = search.toLowerCase();

    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.genres.some((g) => g.toLowerCase().includes(query));

    const matchesStatus = status === '' || status === 'All Status' || item.status === status;

    const matchesPriority =
      priority === '' ||
      priority === 'All' ||
      priority === 'All Priority' ||
      item.priority === priority;

    const selectedGenres = Array.isArray(genre) ? genre : genre ? [genre] : [];
    const matchesGenre =
      selectedGenres.length === 0 || selectedGenres.every((g) => item.genres.includes(g));

    return matchesSearch && matchesStatus && matchesPriority && matchesGenre;
  });

  // Sorting
  let sortedAnime = [...filteredAnime];

  switch (sort) {
    case 'Title A-Z':
      sortedAnime.sort((a, b) => a.title.localeCompare(b.title));
      break;

    case 'Priority':
      sortedAnime.sort((a, b) => {
        const order = {
          High: 3,
          Normal: 2,
          Low: 1
        };

        return order[b.priority] - order[a.priority];
      });
      break;

    case 'Status':
      sortedAnime.sort((a, b) => a.status.localeCompare(b.status));
      break;

    default:
      sortedAnime.sort((a, b) => a.title.localeCompare(b.title));
  }

  // Letter filter
  const letterFilteredAnime = selectedLetter
    ? sortedAnime.filter((item) => getTitleGroup(item.title) === selectedLetter)
    : sortedAnime;

  // Grouping
  const groupedAnime = letterFilteredAnime.reduce((groups, item) => {
    const letter = getTitleGroup(item.title);

    if (!groups[letter]) {
      groups[letter] = [];
    }

    groups[letter].push(item);

    return groups;
  }, {});

  return (
    <section className="anime-list">
      {/* Alphabet Filter Bar */}
      <div className="alphabet-filter" role="tablist" aria-label="Filter anime by starting character">
        <button
          type="button"
          className={`alphabet-btn ${selectedLetter === '' ? 'active' : ''}`}
          onClick={() => setSelectedLetter('')}
        >
          All
        </button>
        {ALPHABET_FILTERS.map((letter) => (
          <button
            key={letter}
            type="button"
            className={`alphabet-btn ${selectedLetter === letter ? 'active' : ''}`}
            onClick={() => setSelectedLetter(selectedLetter === letter ? '' : letter)}
          >
            {letter}
          </button>
        ))}
      </div>

      {Object.keys(groupedAnime).length === 0 ? (
        <p className="empty-letter-state">No anime found.</p>
      ) : (
        Object.keys(groupedAnime).map((letter) => (
          <div key={letter} className="letter-group">
            <h2 className="letter-heading">{letter}</h2>

            {groupedAnime[letter].map((anime) => (
              <AnimeRow key={anime._id} anime={anime} onClick={setSelectedAnime} />
            ))}
          </div>
        ))
      )}

      {/* Modal */}
      {selectedAnime && (
        <AnimeModal
          anime={selectedAnime}
          onClose={() => setSelectedAnime(null)}
          refreshAnime={refreshAnime}
        />
      )}
    </section>
  );
}
export default AnimeList;
