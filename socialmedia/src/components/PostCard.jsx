/**
 * PostCard.jsx
 *
 * Renders a single post in the feed with author info, content,
 * optional image, like button, and expandable comments section.
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getUserById,
  sanitizeUser,
  toggleLike,
  getCommentsByPost,
  addComment,
} from '../utils/localStorage';
import { timeAgo } from '../utils/helpers';
import { Heart, MessageCircle, Trash2, Send } from 'lucide-react';

export default function PostCard({ post, onDelete, onUpdate }) {
  const { user } = useAuth();
  const author = getUserById(post.authorId);
  const [liked, setLiked] = useState(post.likes.includes(user?.id));
  const [likeCount, setLikeCount] = useState(post.likes.length);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');

  if (!author) return null;

  const handleLike = () => {
    const updated = toggleLike(post.id, user.id);
    if (!updated) return;
    setLiked(!liked);
    setLikeCount(updated.likes.length);
    if (onUpdate) onUpdate();
  };

  const handleToggleComments = () => {
    if (!showComments) {
      // Load comments when opening
      setComments(getCommentsByPost(post.id));
    }
    setShowComments(!showComments);
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment({ postId: post.id, authorId: user.id, content: commentText.trim() });
    setComments(getCommentsByPost(post.id));
    setCommentText('');
  };

  const handleDelete = () => {
    if (onDelete) onDelete(post.id);
  };

  const commentCount = getCommentsByPost(post.id).length;

  return (
    <article className="post-card">
      {/* Header: avatar + name + time */}
      <div className="post-card__header">
        <Link to={`/profile/${author.username}`} className="post-card__avatar-link">
          <img
            src={author.avatar}
            alt={author.fullName}
            className="avatar avatar--md"
          />
        </Link>
        <div className="post-card__meta">
          <Link to={`/profile/${author.username}`} className="post-card__author">
            {author.fullName}
          </Link>
          <span className="post-card__username">@{author.username}</span>
          <span className="post-card__dot">&#183;</span>
          <span className="post-card__time">{timeAgo(post.createdAt)}</span>
        </div>
        {post.authorId === user?.id && (
          <button className="icon-btn post-card__delete" onClick={handleDelete} title="Delete post">
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="post-card__body">
        <p className="post-card__content">{post.content}</p>
        {post.imageUrl && (
          <img
            src={post.imageUrl}
            alt="Post attachment"
            className="post-card__image"
            loading="lazy"
          />
        )}
      </div>

      {/* Actions */}
      <div className="post-card__actions">
        <button
          className={`post-action ${liked ? 'post-action--liked' : ''}`}
          onClick={handleLike}
        >
          <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
          <span>{likeCount}</span>
        </button>
        <button className="post-action" onClick={handleToggleComments}>
          <MessageCircle size={18} />
          <span>{commentCount}</span>
        </button>
      </div>

      {/* Comments section (expandable) */}
      {showComments && (
        <div className="post-card__comments">
          {comments.length === 0 && (
            <p className="post-card__no-comments">No comments yet. Be the first!</p>
          )}
          {comments.map((c) => {
            const cAuthor = getUserById(c.authorId);
            if (!cAuthor) return null;
            return (
              <div key={c.id} className="comment">
                <Link to={`/profile/${cAuthor.username}`}>
                  <img src={cAuthor.avatar} alt={cAuthor.fullName} className="avatar avatar--sm" />
                </Link>
                <div className="comment__body">
                  <div className="comment__header">
                    <Link to={`/profile/${cAuthor.username}`} className="comment__author">
                      {cAuthor.fullName}
                    </Link>
                    <span className="comment__time">{timeAgo(c.createdAt)}</span>
                  </div>
                  <p className="comment__text">{c.content}</p>
                </div>
              </div>
            );
          })}

          {/* Add comment form */}
          <form className="comment-form" onSubmit={handleAddComment}>
            <img src={user?.avatar} alt="You" className="avatar avatar--sm" />
            <input
              type="text"
              className="comment-form__input"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              maxLength={500}
            />
            <button
              type="submit"
              className="icon-btn comment-form__submit"
              disabled={!commentText.trim()}
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
