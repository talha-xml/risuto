import { FaFlag, FaEye, FaSort, FaHeart, FaExclamationTriangle } from 'react-icons/fa';
import CustomDropdown from './CustomDropdown';
import GenreFilter from './GenreFilter';
import '../css/components/LibraryFilters.css';

function LibraryFilters({
  status,
  setStatus,
  priority,
  setPriority,
  genre,
  setGenre,
  sort,
  setSort,
  favoritesOnly,
  setFavoritesOnly,
  matureOnly,
  setMatureOnly
}) {
  return (
    <div className="library-filters">
      {/* Status */}

      <div className="filter-card">
        <CustomDropdown
          label="Status"
          icon={<FaEye />}
          value={status || 'All Status'}
          onChange={setStatus}
          options={[
            'All Status',
            'Plan to Watch',
            'Watching',
            'Incomplete',
            'Completed',
            'On Hold',
            'Dropped'
          ]}
        />
      </div>

      {/* Priority (Enable whenever you want) */}

      <div className="filter-card">
        <CustomDropdown
          label="Priority"
          icon={<FaFlag />}
          value={priority || 'All'}
          onChange={setPriority}
          options={['All', 'Low', 'Normal', 'High']}
        />
      </div>

      {/* Genre */}

      <div className="filter-card">
        <GenreFilter genre={genre} setGenre={setGenre} />
      </div>

      {/* Sort */}

      <div className="filter-card">
        <CustomDropdown
          label="Sort"
          icon={<FaSort />}
          value={sort || 'Sort By'}
          onChange={setSort}
          options={['Sort By', 'Title A-Z', 'Priority', 'Status']}
        />
      </div>

      {/* Favorites */}

      <div className="filter-card">
        <label className="favorite-label">
          <FaHeart />
          Favorites
        </label>
        <div className="favorite-toggle">
          <span>Favorites Only</span>
          <button
            type="button"
            className={`toggle-switch ${favoritesOnly ? 'active' : ''}`}
            onClick={() => setFavoritesOnly(!favoritesOnly)}
          >
            <span className="toggle-knob"></span>
          </button>
        </div>
      </div>

      {/* Mature */}

      <div className="filter-card">
        <label className="favorite-label">
          <FaExclamationTriangle />
          Mature
        </label>
        <div className="favorite-toggle">
          <span>Mature Only</span>
          <button
            type="button"
            className={`toggle-switch ${matureOnly ? 'active' : ''}`}
            onClick={() => setMatureOnly(!matureOnly)}
          >
            <span className="toggle-knob"></span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default LibraryFilters;
