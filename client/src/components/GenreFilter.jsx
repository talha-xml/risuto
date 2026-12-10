import { useState, useRef, useEffect } from 'react';
import { FaTags, FaChevronDown } from 'react-icons/fa';
import '../css/components/GenreFilter.css';

function GenreFilter({ genre, setGenre }) {
  const [open, setOpen] = useState(false);
  const filterRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const genres = [
    'All',
    'Action',
    'Adventure',
    'Sci-Fi',
    'Comedy',
    'Drama',
    'Romance',
    'Slice of Life',
    'Isekai',
    'Fantasy',
    'Horror',
    'Thriller',
    'Psychological',
    'Mystery',
    'Sports'
  ];

  const selectedGenres = Array.isArray(genre) ? genre : genre ? [genre] : [];

  const handleSelect = (item) => {
    if (item === 'All') {
      setGenre([]);
      return;
    }

    setGenre((prev) => {
      const current = Array.isArray(prev) ? prev : prev ? [prev] : [];
      return current.includes(item)
        ? current.filter((g) => g !== item)
        : [...current, item];
    });
  };

  const buttonLabel =
    selectedGenres.length === 0
      ? 'All'
      : selectedGenres.length <= 2
        ? selectedGenres.join(', ')
        : `${selectedGenres.length} selected`;

  return (
    <div className="genre-filter" ref={filterRef}>
      <label>
        <FaTags />
        Genres
      </label>
      <button type="button" className="genre-button" onClick={() => setOpen(!open)}>
        <span>{buttonLabel}</span>
        <FaChevronDown className={open ? 'rotate' : ''} />
      </button>
      {open && (
        <div className="genre-menu">
          {genres.map((item) => (
            <button
              type="button"
              key={item}
              onClick={() => handleSelect(item)}
              className={
                item === 'All'
                  ? selectedGenres.length === 0
                    ? 'active'
                    : ''
                  : selectedGenres.includes(item)
                    ? 'active'
                    : ''
              }
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export default GenreFilter;
