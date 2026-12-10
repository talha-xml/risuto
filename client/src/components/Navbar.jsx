import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FaHome, FaPlus, FaBookOpen, FaInfo, FaCog, FaSignOutAlt } from 'react-icons/fa';
import { useState, useRef, useEffect } from 'react';
import logo from '../assets/icons/logo.png';
import API_URL from '../config/api';

function Navbar() {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const isLoggedIn = !!user;
  const username = user?.fullName || '';
  const email = user?.email || '';
  const profilePicture = user?.profilePicture || '';
  const initials = username
    ? username
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const syncUser = () => {
      const stored = localStorage.getItem('user');
      setUser(stored ? JSON.parse(stored) : null);
    };
    window.addEventListener('storage', syncUser);
    return () => window.removeEventListener('storage', syncUser);
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (err) {
      console.error('Logout error:', err);
    }
    localStorage.removeItem('user');
    setUser(null);
    setShowMenu(false);
    navigate('/login');
  };
  return (
    <nav className="navbar">
      <Link to={isLoggedIn ? '/dashboard' : '/'} className="logo">
        {' '}
        <img src={logo} alt="Risuto Logo" />
        <span>RISUTO</span>
      </Link>
      {isLoggedIn ? (
        <>
          <div className="nav-links">
            <NavLink to="/dashboard">
              <FaHome />
              <span>Home</span>
            </NavLink>

            <NavLink to="/add-anime">
              <FaPlus />
              <span>Anime</span>
            </NavLink>

            <NavLink to="/library">
              <FaBookOpen />
              <span>Library</span>
            </NavLink>
          </div>
          <div className="nav-actions" ref={menuRef}>
            <span className="username">{username}</span>
            <button
              className="settings-btn nav-avatar-btn"
              onClick={() => setShowMenu(!showMenu)}
              aria-label="Account menu"
            >
              {profilePicture ? (
                <img src={profilePicture} alt={username} className="nav-avatar-img" />
              ) : (
                <span className="nav-avatar-initials">{initials}</span>
              )}
            </button>
            {showMenu && (
              <div className="settings-menu">
                <div className="menu-profile">
                  <h4>{username}</h4>
                  <p>{email}</p>
                </div>
                <div className="menu-divider"></div>
                <Link to="/settings" className="menu-item" onClick={() => setShowMenu(false)}>
                  <FaCog />
                  Settings
                </Link>
                <Link to="/about" className="menu-item" onClick={() => setShowMenu(false)}>
                  <FaInfo />
                  About
                </Link>
                <div className="menu-divider"></div>
                <button className="menu-item" onClick={handleLogout}>
                  <FaSignOutAlt />
                  Logout
                </button>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="nav-links">
          <Link to="/login">Login</Link>
          <Link to="/signup" className="signup-btn">
            Sign Up
          </Link>
        </div>
      )}
    </nav>
  );
}
export default Navbar;
