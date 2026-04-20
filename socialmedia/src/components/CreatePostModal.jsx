/**
 * CreatePostModal.jsx
 *
 * Modal overlay for composing a new post.
 * Supports text content and an optional image URL.
 */

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { createPost } from '../utils/localStorage';
import { X, Image, Send } from 'lucide-react';

export default function CreatePostModal({ onClose, onPostCreated }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim() || submitting) return;

    setSubmitting(true);
    createPost({ authorId: user.id, content: content.trim(), imageUrl: imageUrl.trim() });
    setSubmitting(false);

    if (onPostCreated) onPostCreated();
    onClose();
  };

  // Close when clicking the backdrop (not the modal itself)
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal">
        <div className="modal__header">
          <h2 className="modal__title">Create Post</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal__body">
          <div className="modal__compose">
            <img src={user?.avatar} alt="You" className="avatar avatar--md" />
            <textarea
              className="modal__textarea"
              placeholder="What's on your mind?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={1000}
              rows={4}
              autoFocus
            />
          </div>

          {showImageInput && (
            <input
              type="url"
              className="input"
              placeholder="Paste image URL (optional)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          )}

          {imageUrl && (
            <img
              src={imageUrl}
              alt="Preview"
              className="modal__image-preview"
              onError={(e) => (e.target.style.display = 'none')}
            />
          )}

          <div className="modal__footer">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setShowImageInput(!showImageInput)}
              title="Add image"
            >
              <Image size={20} />
            </button>
            <span className="modal__char-count">
              {content.length}/1000
            </span>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={!content.trim() || submitting}
            >
              <Send size={16} />
              Post
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
