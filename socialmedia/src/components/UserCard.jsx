/**
 * UserCard.jsx
 *
 * Small card displaying a user's avatar, name, username, and
 * a follow/unfollow button. Used in Explore page suggestions
 * and search results.
 */

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { followUser, unfollowUser, getUserById } from '../utils/localStorage';
import { UserPlus, UserMinus } from 'lucide-react';

export default function UserCard({ targetUser, onFollowChange }) {
  const { user, refreshUser } = useAuth();

  // Re-read current user's following list from LS so it's always fresh
  const freshCurrentUser = getUserById(user.id);
  const isFollowing = freshCurrentUser?.following?.includes(targetUser.id) ?? false;
  const isSelf = user.id === targetUser.id;

  const handleFollow = () => {
    if (isFollowing) {
      unfollowUser(user.id, targetUser.id);
    } else {
      followUser(user.id, targetUser.id);
    }
    refreshUser();
    if (onFollowChange) onFollowChange();
  };

  return (
    <div className="user-card">
      <Link to={`/profile/${targetUser.username}`} className="user-card__info">
        <img src={targetUser.avatar} alt={targetUser.fullName} className="avatar avatar--md" />
        <div>
          <p className="user-card__name">{targetUser.fullName}</p>
          <p className="user-card__username">@{targetUser.username}</p>
        </div>
      </Link>
      {!isSelf && (
        <button
          className={`btn btn--sm ${isFollowing ? 'btn--outline' : 'btn--primary'}`}
          onClick={handleFollow}
        >
          {isFollowing ? (
            <>
              <UserMinus size={14} /> Unfollow
            </>
          ) : (
            <>
              <UserPlus size={14} /> Follow
            </>
          )}
        </button>
      )}
    </div>
  );
}
