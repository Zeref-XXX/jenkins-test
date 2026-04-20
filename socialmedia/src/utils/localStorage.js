/**
 * localStorage.js
 *
 * Central utility for all Local Storage operations.
 * Every read/write to Local Storage goes through these functions
 * so the rest of the app never touches localStorage directly.
 */

// ─── Key Constants ───────────────────────────────────────────────
const KEYS = {
  USERS: 'sm_users',
  CURRENT_USER: 'sm_current_user',
  POSTS: 'sm_posts',
  COMMENTS: 'sm_comments',
  NOTIFICATIONS: 'sm_notifications',
  MESSAGES: 'sm_messages',
  CONVERSATIONS: 'sm_conversations',
  SEEDED: 'sm_seeded',
  THEME: 'sm_theme',
};

// ─── Generic helpers ─────────────────────────────────────────────

function getItem(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    // Corrupted data — wipe and return fallback
    localStorage.removeItem(key);
    return fallback;
  }
}

function setItem(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ─── User CRUD ───────────────────────────────────────────────────

export function getUsers() {
  return getItem(KEYS.USERS, []);
}

export function saveUsers(users) {
  setItem(KEYS.USERS, users);
}

export function getUserById(id) {
  return getUsers().find((u) => u.id === id) || null;
}

export function getUserByEmail(email) {
  return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
}

export function getUserByUsername(username) {
  return getUsers().find((u) => u.username.toLowerCase() === username.toLowerCase()) || null;
}

export function createUser({ fullName, username, email, password }) {
  const users = getUsers();

  // Check duplicates
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return { success: false, error: 'Email already registered' };
  }
  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    return { success: false, error: 'Username already taken' };
  }

  const newUser = {
    id: generateId(),
    fullName,
    username: username.toLowerCase(),
    email: email.toLowerCase(),
    password, // In a real app this would be hashed
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
    bio: '',
    joinDate: new Date().toISOString(),
    followers: [],
    following: [],
  };

  users.push(newUser);
  saveUsers(users);
  return { success: true, user: sanitizeUser(newUser) };
}

export function updateUser(userId, updates) {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;

  // Don't allow overwriting id/password through this helper
  const { id, password, ...safeUpdates } = updates;
  users[idx] = { ...users[idx], ...safeUpdates };
  saveUsers(users);
  return sanitizeUser(users[idx]);
}

/** Remove password before sending to UI */
export function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...safe } = user;
  return safe;
}

// ─── Auth / Session ──────────────────────────────────────────────

export function getCurrentUser() {
  const raw = getItem(KEYS.CURRENT_USER, null);
  if (!raw) return null;
  // Verify user still exists
  const user = getUserById(raw.id);
  return user ? sanitizeUser(user) : null;
}

export function setCurrentUser(user) {
  setItem(KEYS.CURRENT_USER, { id: user.id });
}

export function clearCurrentUser() {
  localStorage.removeItem(KEYS.CURRENT_USER);
}

export function login(email, password) {
  const user = getUserByEmail(email);
  if (!user) return { success: false, error: 'No account found with this email' };
  if (user.password !== password) return { success: false, error: 'Incorrect password' };
  setCurrentUser(user);
  return { success: true, user: sanitizeUser(user) };
}

// ─── Follow / Unfollow ──────────────────────────────────────────

export function followUser(currentUserId, targetUserId) {
  const users = getUsers();
  const ci = users.findIndex((u) => u.id === currentUserId);
  const ti = users.findIndex((u) => u.id === targetUserId);
  if (ci === -1 || ti === -1) return;

  if (!users[ci].following.includes(targetUserId)) {
    users[ci].following.push(targetUserId);
  }
  if (!users[ti].followers.includes(currentUserId)) {
    users[ti].followers.push(currentUserId);
  }
  saveUsers(users);

  // Create notification
  addNotification({
    type: 'follow',
    fromUserId: currentUserId,
    toUserId: targetUserId,
    message: 'started following you',
  });
}

export function unfollowUser(currentUserId, targetUserId) {
  const users = getUsers();
  const ci = users.findIndex((u) => u.id === currentUserId);
  const ti = users.findIndex((u) => u.id === targetUserId);
  if (ci === -1 || ti === -1) return;

  users[ci].following = users[ci].following.filter((id) => id !== targetUserId);
  users[ti].followers = users[ti].followers.filter((id) => id !== currentUserId);
  saveUsers(users);
}

// ─── Posts ───────────────────────────────────────────────────────

export function getPosts() {
  return getItem(KEYS.POSTS, []);
}

export function savePosts(posts) {
  setItem(KEYS.POSTS, posts);
}

export function createPost({ authorId, content, imageUrl }) {
  const posts = getPosts();
  const newPost = {
    id: generateId(),
    authorId,
    content,
    imageUrl: imageUrl || '',
    createdAt: new Date().toISOString(),
    likes: [],
  };
  posts.unshift(newPost); // newest first
  savePosts(posts);
  return newPost;
}

export function deletePost(postId) {
  const posts = getPosts().filter((p) => p.id !== postId);
  savePosts(posts);
  // Also remove comments for that post
  const comments = getComments().filter((c) => c.postId !== postId);
  saveComments(comments);
}

export function toggleLike(postId, userId) {
  const posts = getPosts();
  const post = posts.find((p) => p.id === postId);
  if (!post) return null;

  const alreadyLiked = post.likes.includes(userId);
  if (alreadyLiked) {
    post.likes = post.likes.filter((id) => id !== userId);
  } else {
    post.likes.push(userId);
    // Notify post author (but not if liking own post)
    if (post.authorId !== userId) {
      addNotification({
        type: 'like',
        fromUserId: userId,
        toUserId: post.authorId,
        postId,
        message: 'liked your post',
      });
    }
  }
  savePosts(posts);
  return post;
}

export function getPostsByUser(userId) {
  return getPosts().filter((p) => p.authorId === userId);
}

// ─── Comments ────────────────────────────────────────────────────

export function getComments() {
  return getItem(KEYS.COMMENTS, []);
}

export function saveComments(comments) {
  setItem(KEYS.COMMENTS, comments);
}

export function getCommentsByPost(postId) {
  return getComments().filter((c) => c.postId === postId);
}

export function addComment({ postId, authorId, content }) {
  const comments = getComments();
  const newComment = {
    id: generateId(),
    postId,
    authorId,
    content,
    createdAt: new Date().toISOString(),
  };
  comments.push(newComment);
  saveComments(comments);

  // Notify post author
  const post = getPosts().find((p) => p.id === postId);
  if (post && post.authorId !== authorId) {
    addNotification({
      type: 'comment',
      fromUserId: authorId,
      toUserId: post.authorId,
      postId,
      message: 'commented on your post',
    });
  }

  return newComment;
}

// ─── Notifications ───────────────────────────────────────────────

export function getNotifications() {
  return getItem(KEYS.NOTIFICATIONS, []);
}

export function saveNotifications(notifications) {
  setItem(KEYS.NOTIFICATIONS, notifications);
}

export function getNotificationsForUser(userId) {
  return getNotifications()
    .filter((n) => n.toUserId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function addNotification({ type, fromUserId, toUserId, postId, message }) {
  const notifications = getNotifications();
  notifications.unshift({
    id: generateId(),
    type,
    fromUserId,
    toUserId,
    postId: postId || null,
    message,
    read: false,
    createdAt: new Date().toISOString(),
  });
  saveNotifications(notifications);
}

export function markNotificationRead(notifId) {
  const notifications = getNotifications();
  const n = notifications.find((x) => x.id === notifId);
  if (n) n.read = true;
  saveNotifications(notifications);
}

export function markAllNotificationsRead(userId) {
  const notifications = getNotifications();
  notifications.forEach((n) => {
    if (n.toUserId === userId) n.read = true;
  });
  saveNotifications(notifications);
}

export function getUnreadNotificationCount(userId) {
  return getNotifications().filter((n) => n.toUserId === userId && !n.read).length;
}

// ─── Messages / Conversations ────────────────────────────────────

export function getConversations() {
  return getItem(KEYS.CONVERSATIONS, []);
}

export function saveConversations(convos) {
  setItem(KEYS.CONVERSATIONS, convos);
}

export function getMessages() {
  return getItem(KEYS.MESSAGES, []);
}

export function saveMessages(msgs) {
  setItem(KEYS.MESSAGES, msgs);
}

export function getConversationsForUser(userId) {
  return getConversations()
    .filter((c) => c.participants.includes(userId))
    .sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt));
}

export function getMessagesForConversation(conversationId) {
  return getMessages()
    .filter((m) => m.conversationId === conversationId)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

export function sendMessage({ conversationId, senderId, content }) {
  const messages = getMessages();
  const newMsg = {
    id: generateId(),
    conversationId,
    senderId,
    content,
    createdAt: new Date().toISOString(),
  };
  messages.push(newMsg);
  saveMessages(messages);

  // Update conversation's last message timestamp
  const convos = getConversations();
  const convo = convos.find((c) => c.id === conversationId);
  if (convo) {
    convo.lastMessageAt = newMsg.createdAt;
    convo.lastMessage = content;
  }
  saveConversations(convos);

  return newMsg;
}

// ─── Theme ───────────────────────────────────────────────────────

export function getTheme() {
  return getItem(KEYS.THEME, 'light');
}

export function setTheme(theme) {
  setItem(KEYS.THEME, theme);
}

// ─── Seeding ─────────────────────────────────────────────────────

export function isSeeded() {
  return getItem(KEYS.SEEDED, false);
}

export function markSeeded() {
  setItem(KEYS.SEEDED, true);
}

// ─── Utility ─────────────────────────────────────────────────────

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

/** Search users by name or username (case-insensitive partial match) */
export function searchUsers(query) {
  if (!query.trim()) return [];
  const q = query.toLowerCase();
  return getUsers()
    .filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)
    )
    .map(sanitizeUser);
}
