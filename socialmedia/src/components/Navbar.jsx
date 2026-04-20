/**
 * Navbar.jsx
 *
 * Top navigation bar. Shows different links depending on auth state.
 * Includes dark/light mode toggle, notification badge, and mobile menu.
 */

import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getUnreadNotificationCount } from '../utils/localStorage';
import {
  Home,
  Search,
  Bell,
  MessageCircle,
  User,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const unreadCount = isAuthenticated ? getUnreadNotificationCount(user.id) : 0;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const closeMobile = () => setMobileOpen(false);

  // Active link class helper
  const linkClass = ({ isActive }) =>
    `nav-link ${isActive ? 'nav-link--active' : ''}`;

  return (
    <nav className="navbar">
      <div className="navbar__inner">
        {/* Brand */}
        <Link to="/" className="navbar__brand" onClick={closeMobile}>
          <span className="navbar__logo">S</span>
          <span className="navbar__name">Socialite</span>
        </Link>

        {/* Desktop nav links */}
        {isAuthenticated && (
          <div className="navbar__links">
            <NavLink to="/" className={linkClass} end title="Home">
              <Home size={20} />
              <span>Home</span>
            </NavLink>
            <NavLink to="/explore" className={linkClass} title="Explore">
              <Search size={20} />
              <span>Explore</span>
            </NavLink>
            <NavLink to="/notifications" className={linkClass} title="Notifications">
              <div className="nav-link__icon-wrapper">
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="nav-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                )}
              </div>
              <span>Notifications</span>
            </NavLink>
            <NavLink to="/messages" className={linkClass} title="Messages">
              <MessageCircle size={20} />
              <span>Messages</span>
            </NavLink>
            <NavLink to={`/profile/${user.username}`} className={linkClass} title="Profile">
              <User size={20} />
              <span>Profile</span>
            </NavLink>
          </div>
        )}

        {/* Right side actions */}
        <div className="navbar__actions">
          <button
            className="icon-btn"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {isAuthenticated ? (
            <button className="icon-btn" onClick={handleLogout} title="Logout">
              <LogOut size={20} />
            </button>
          ) : (
            <div className="navbar__auth-links">
              <Link to="/login" className="btn btn--outline btn--sm">Log in</Link>
              <Link to="/signup" className="btn btn--primary btn--sm">Sign up</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          {isAuthenticated && (
            <button
              className="icon-btn navbar__hamburger"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile slide-out menu */}
      {isAuthenticated && mobileOpen && (
        <div className="navbar__mobile">
          <NavLink to="/" className={linkClass} onClick={closeMobile} end>
            <Home size={20} /> Home
          </NavLink>
          <NavLink to="/explore" className={linkClass} onClick={closeMobile}>
            <Search size={20} /> Explore
          </NavLink>
          <NavLink to="/notifications" className={linkClass} onClick={closeMobile}>
            <Bell size={20} /> Notifications
            {unreadCount > 0 && <span className="nav-badge">{unreadCount}</span>}
          </NavLink>
          <NavLink to="/messages" className={linkClass} onClick={closeMobile}>
            <MessageCircle size={20} /> Messages
          </NavLink>
          <NavLink to={`/profile/${user.username}`} className={linkClass} onClick={closeMobile}>
            <User size={20} /> Profile
          </NavLink>
          <button className="nav-link" onClick={handleLogout}>
            <LogOut size={20} /> Logout
          </button>
        </div>
      )}
    </nav>
  );
}
