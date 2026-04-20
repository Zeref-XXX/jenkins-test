/**
 * HomePage.jsx
 *
 * The main feed: shows all posts in reverse chronological order.
 * Includes a floating action button to create new posts and
 * a compose box at the top of the feed.
 */

import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getPosts, deletePost } from '../utils/localStorage';
import PostCard from '../components/PostCard';
import CreatePostModal from '../components/CreatePostModal';
import FloatingActionButton from '../components/FloatingActionButton';

export default function HomePage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState(() => getPosts());
  const [showModal, setShowModal] = useState(false);

  const refreshPosts = useCallback(() => {
    setPosts(getPosts());
  }, []);

  const handleDelete = (postId) => {
    deletePost(postId);
    refreshPosts();
  };

  return (
    <div className="page page--feed">
      <div className="feed-container">
        <h1 className="page-title">Home</h1>

        {/* Quick compose bar (desktop) */}
        <div className="compose-bar" onClick={() => setShowModal(true)}>
          <img src={user?.avatar} alt="You" className="avatar avatar--md" />
          <span className="compose-bar__placeholder">What's on your mind?</span>
        </div>

        {/* Posts list */}
        <div className="feed">
          {posts.length === 0 ? (
            <div className="empty-state">
              <p>No posts yet. Be the first to share something!</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onDelete={handleDelete}
                onUpdate={refreshPosts}
              />
            ))
          )}
        </div>
      </div>

      {/* Floating action button (especially useful on mobile) */}
      <FloatingActionButton onClick={() => setShowModal(true)} />

      {/* Create post modal */}
      {showModal && (
        <CreatePostModal
          onClose={() => setShowModal(false)}
          onPostCreated={refreshPosts}
        />
      )}
    </div>
  );
}
