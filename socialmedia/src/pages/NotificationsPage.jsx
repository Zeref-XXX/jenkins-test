/**
 * NotificationsPage.jsx
 *
 * Shows all notifications for the current user:
 * likes, comments, and new followers.
 * Supports mark-as-read for individual and all notifications.
 */

import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getNotificationsForUser,
  markNotificationRead,
  markAllNotificationsRead,
  getUserById,
} from '../utils/localStorage';
import { timeAgo } from '../utils/helpers';
import { Heart, MessageCircle, UserPlus, CheckCheck, Bell } from 'lucide-react';

const ICON_MAP = {
  like: Heart,
  comment: MessageCircle,
  follow: UserPlus,
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(() =>
    getNotificationsForUser(user.id)
  );

  const refresh = useCallback(() => {
    setNotifications(getNotificationsForUser(user.id));
  }, [user.id]);

  const handleMarkRead = (id) => {
    markNotificationRead(id);
    refresh();
  };

  const handleMarkAllRead = () => {
    markAllNotificationsRead(user.id);
    refresh();
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="page page--notifications">
      <div className="notifications-container">
        <div className="page-title-row">
          <h1 className="page-title">Notifications</h1>
          {unreadCount > 0 && (
            <button className="btn btn--outline btn--sm" onClick={handleMarkAllRead}>
              <CheckCheck size={16} /> Mark all read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="empty-state">
            <Bell size={48} className="empty-state__icon" />
            <p>No notifications yet</p>
            <p className="empty-state__sub">When someone interacts with your posts, you'll see it here.</p>
          </div>
        ) : (
          <div className="notification-list">
            {notifications.map((notif) => {
              const fromUser = getUserById(notif.fromUserId);
              if (!fromUser) return null;
              const Icon = ICON_MAP[notif.type] || Bell;

              return (
                <div
                  key={notif.id}
                  className={`notification-item ${!notif.read ? 'notification-item--unread' : ''}`}
                  onClick={() => !notif.read && handleMarkRead(notif.id)}
                >
                  <div className={`notification-item__icon notification-item__icon--${notif.type}`}>
                    <Icon size={18} />
                  </div>
                  <Link
                    to={`/profile/${fromUser.username}`}
                    className="notification-item__avatar-link"
                  >
                    <img
                      src={fromUser.avatar}
                      alt={fromUser.fullName}
                      className="avatar avatar--sm"
                    />
                  </Link>
                  <div className="notification-item__body">
                    <p>
                      <Link to={`/profile/${fromUser.username}`} className="notification-item__name">
                        {fromUser.fullName}
                      </Link>{' '}
                      {notif.message}
                    </p>
                    <span className="notification-item__time">{timeAgo(notif.createdAt)}</span>
                  </div>
                  {!notif.read && <span className="notification-item__dot" />}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
