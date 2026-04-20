/**
 * ExplorePage.jsx
 *
 * Search for users, see suggested users to follow,
 * and view trending (most-liked) posts.
 */

import { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  searchUsers,
  getUsers,
  sanitizeUser,
  getPosts,
  getUserById,
} from '../utils/localStorage';
import UserCard from '../components/UserCard';
import PostCard from '../components/PostCard';
import { Search } from 'lucide-react';

export default function ExplorePage() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [, forceUpdate] = useState(0);

  // Suggested users: people the current user is NOT following
  const suggestedUsers = useMemo(() => {
    const currentFull = getUserById(user.id);
    if (!currentFull) return [];
    return getUsers()
      .filter((u) => u.id !== user.id && !currentFull.following.includes(u.id))
      .map(sanitizeUser)
      .slice(0, 5);
  }, [user.id, forceUpdate]);

  // Trending posts: top 5 by likes
  const trendingPosts = useMemo(() => {
    return [...getPosts()]
      .sort((a, b) => b.likes.length - a.likes.length)
      .slice(0, 5);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const results = searchUsers(query);
    setSearchResults(results);
    setHasSearched(true);
  };

  const handleFollowChange = () => {
    // Trigger re-render to refresh suggested users
    forceUpdate((n) => n + 1);
  };

  return (
    <div className="page page--explore">
      <div className="explore-container">
        <h1 className="page-title">Explore</h1>

        {/* Search bar */}
        <form className="search-bar" onSubmit={handleSearch}>
          <Search size={20} className="search-bar__icon" />
          <input
            type="text"
            className="search-bar__input"
            placeholder="Search users by name or username..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!e.target.value.trim()) {
                setSearchResults([]);
                setHasSearched(false);
              }
            }}
          />
          <button type="submit" className="btn btn--primary btn--sm">
            Search
          </button>
        </form>

        {/* Search results */}
        {hasSearched && (
          <section className="explore-section">
            <h2 className="section-title">
              Search Results {searchResults.length > 0 && `(${searchResults.length})`}
            </h2>
            {searchResults.length === 0 ? (
              <p className="empty-state__text">No users found matching "{query}"</p>
            ) : (
              <div className="user-card-list">
                {searchResults.map((u) => (
                  <UserCard
                    key={u.id}
                    targetUser={u}
                    onFollowChange={handleFollowChange}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Suggested users */}
        {suggestedUsers.length > 0 && (
          <section className="explore-section">
            <h2 className="section-title">Suggested for You</h2>
            <div className="user-card-list">
              {suggestedUsers.map((u) => (
                <UserCard
                  key={u.id}
                  targetUser={u}
                  onFollowChange={handleFollowChange}
                />
              ))}
            </div>
          </section>
        )}

        {/* Trending posts */}
        <section className="explore-section">
          <h2 className="section-title">Trending Posts</h2>
          {trendingPosts.length === 0 ? (
            <p className="empty-state__text">No trending posts yet.</p>
          ) : (
            trendingPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </section>
      </div>
    </div>
  );
}
