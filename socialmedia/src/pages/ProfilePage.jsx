/**
 * ProfilePage.jsx
 *
 * Displays a user's profile: avatar, bio, stats, posts.
 * If it's the current user's profile, shows an edit button.
 * If it's another user, shows a follow/unfollow button.
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getUserByUsername,
  getUserById,
  getPostsByUser,
  deletePost,
  followUser,
  unfollowUser,
  updateUser,
  sanitizeUser,
} from '../utils/localStorage';
import { formatJoinDate } from '../utils/helpers';
import PostCard from '../components/PostCard';
import { Calendar, Edit3, UserPlus, UserMinus, X, Check } from 'lucide-react';

export default function ProfilePage() {
  const { username } = useParams();
  const { user: currentUser, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ fullName: '', bio: '', avatar: '' });
  const [notFound, setNotFound] = useState(false);

  // Load profile data whenever the username param changes
  useEffect(() => {
    const u = getUserByUsername(username);
    if (!u) {
      setNotFound(true);
      setProfileUser(null);
      return;
    }
    setNotFound(false);
    setProfileUser(sanitizeUser(u));
    setPosts(getPostsByUser(u.id));
    setEditForm({ fullName: u.fullName, bio: u.bio || '', avatar: u.avatar });
  }, [username]);

  // Re-read follow state from LS
  const freshCurrentUser = currentUser ? getUserById(currentUser.id) : null;
  const isSelf = profileUser && currentUser && profileUser.id === currentUser.id;
  const isFollowing = freshCurrentUser?.following?.includes(profileUser?.id) ?? false;

  const handleFollow = () => {
    if (!profileUser) return;
    if (isFollowing) {
      unfollowUser(currentUser.id, profileUser.id);
    } else {
      followUser(currentUser.id, profileUser.id);
    }
    // Refresh both
    refreshUser();
    const updated = getUserByUsername(username);
    if (updated) setProfileUser(sanitizeUser(updated));
  };

  const handleSaveProfile = () => {
    if (!editForm.fullName.trim()) return;
    const updated = updateUser(currentUser.id, {
      fullName: editForm.fullName.trim(),
      bio: editForm.bio.trim(),
      avatar: editForm.avatar.trim() || currentUser.avatar,
    });
    if (updated) {
      setProfileUser(updated);
      refreshUser();
    }
    setEditing(false);
  };

  const handleDeletePost = (postId) => {
    deletePost(postId);
    setPosts(getPostsByUser(profileUser.id));
  };

  const refreshPosts = () => {
    if (profileUser) setPosts(getPostsByUser(profileUser.id));
  };

  if (notFound) {
    return (
      <div className="page">
        <div className="empty-state">
          <h2>User not found</h2>
          <p>The user @{username} does not exist.</p>
          <button className="btn btn--primary" onClick={() => navigate('/')}>
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (!profileUser) return null;

  return (
    <div className="page page--profile">
      <div className="profile-container">
        {/* Profile header */}
        <div className="profile-header">
          <div className="profile-header__banner" />
          <div className="profile-header__info">
            <img
              src={editing ? editForm.avatar : profileUser.avatar}
              alt={profileUser.fullName}
              className="avatar avatar--xl profile-header__avatar"
            />
            <div className="profile-header__details">
              {editing ? (
                <div className="profile-edit">
                  <div className="form-group">
                    <label className="form-label">Name</label>
                    <input
                      className="input"
                      value={editForm.fullName}
                      onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                      maxLength={50}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Bio</label>
                    <textarea
                      className="input"
                      value={editForm.bio}
                      onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                      maxLength={200}
                      rows={3}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Avatar URL</label>
                    <input
                      className="input"
                      value={editForm.avatar}
                      onChange={(e) => setEditForm({ ...editForm, avatar: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="profile-edit__actions">
                    <button className="btn btn--primary btn--sm" onClick={handleSaveProfile}>
                      <Check size={16} /> Save
                    </button>
                    <button className="btn btn--outline btn--sm" onClick={() => setEditing(false)}>
                      <X size={16} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h1 className="profile-header__name">{profileUser.fullName}</h1>
                  <p className="profile-header__username">@{profileUser.username}</p>
                  {profileUser.bio && <p className="profile-header__bio">{profileUser.bio}</p>}
                  <p className="profile-header__joined">
                    <Calendar size={14} /> Joined {formatJoinDate(profileUser.joinDate)}
                  </p>
                  <div className="profile-header__stats">
                    <span>
                      <strong>{profileUser.following?.length || 0}</strong> Following
                    </span>
                    <span>
                      <strong>{profileUser.followers?.length || 0}</strong> Followers
                    </span>
                    <span>
                      <strong>{posts.length}</strong> Posts
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Action button */}
            {!editing && (
              <div className="profile-header__action">
                {isSelf ? (
                  <button className="btn btn--outline btn--sm" onClick={() => setEditing(true)}>
                    <Edit3 size={16} /> Edit Profile
                  </button>
                ) : (
                  <button
                    className={`btn btn--sm ${isFollowing ? 'btn--outline' : 'btn--primary'}`}
                    onClick={handleFollow}
                  >
                    {isFollowing ? (
                      <><UserMinus size={16} /> Unfollow</>
                    ) : (
                      <><UserPlus size={16} /> Follow</>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* User's posts */}
        <div className="profile-posts">
          <h2 className="section-title">Posts</h2>
          {posts.length === 0 ? (
            <div className="empty-state">
              <p>{isSelf ? 'You haven\'t posted anything yet.' : 'No posts yet.'}</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onDelete={isSelf ? handleDeletePost : undefined}
                onUpdate={refreshPosts}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
