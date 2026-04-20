/**
 * seedData.js
 *
 * Populates Local Storage with realistic demo data on first launch.
 * Creates sample users, posts, comments, conversations, and notifications
 * so the app feels alive immediately.
 */

import {
  saveUsers,
  savePosts,
  saveComments,
  saveNotifications,
  saveConversations,
  saveMessages,
  isSeeded,
  markSeeded,
} from './localStorage';

export function seedIfNeeded() {
  if (isSeeded()) return;

  // ─── Sample Users ────────────────────────────────────────────
  const users = [
    {
      id: 'user_alice',
      fullName: 'Alice Johnson',
      username: 'alice',
      email: 'alice@example.com',
      password: 'password123',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice',
      bio: 'Frontend developer. Coffee addict. Building the web one component at a time.',
      joinDate: '2025-06-15T10:00:00.000Z',
      followers: ['user_bob', 'user_charlie', 'user_diana', 'user_eve'],
      following: ['user_bob', 'user_charlie'],
    },
    {
      id: 'user_bob',
      fullName: 'Bob Martinez',
      username: 'bobm',
      email: 'bob@example.com',
      password: 'password123',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob',
      bio: 'Photographer and travel enthusiast. Capturing moments around the world.',
      joinDate: '2025-07-20T14:30:00.000Z',
      followers: ['user_alice', 'user_charlie', 'user_eve'],
      following: ['user_alice', 'user_diana'],
    },
    {
      id: 'user_charlie',
      fullName: 'Charlie Chen',
      username: 'charliec',
      email: 'charlie@example.com',
      password: 'password123',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=charlie',
      bio: 'Data scientist by day, guitarist by night. Open source contributor.',
      joinDate: '2025-08-01T09:15:00.000Z',
      followers: ['user_alice', 'user_bob', 'user_diana'],
      following: ['user_alice', 'user_bob', 'user_eve'],
    },
    {
      id: 'user_diana',
      fullName: 'Diana Patel',
      username: 'dianap',
      email: 'diana@example.com',
      password: 'password123',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=diana',
      bio: 'UX designer creating delightful user experiences. Design systems advocate.',
      joinDate: '2025-09-10T16:45:00.000Z',
      followers: ['user_bob', 'user_eve'],
      following: ['user_alice', 'user_charlie'],
    },
    {
      id: 'user_eve',
      fullName: 'Eve Williams',
      username: 'evew',
      email: 'eve@example.com',
      password: 'password123',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=eve',
      bio: 'Full-stack developer. React, Node, and everything in between. Tea over coffee.',
      joinDate: '2025-10-05T11:20:00.000Z',
      followers: ['user_charlie'],
      following: ['user_alice', 'user_bob', 'user_diana'],
    },
  ];

  // ─── Sample Posts ────────────────────────────────────────────
  const posts = [
    {
      id: 'post_1',
      authorId: 'user_alice',
      content: 'Just shipped a new feature using React Server Components. The performance improvements are incredible! Anyone else experimenting with RSC?',
      imageUrl: '',
      createdAt: '2026-04-16T08:00:00.000Z',
      likes: ['user_bob', 'user_charlie', 'user_diana'],
    },
    {
      id: 'post_2',
      authorId: 'user_bob',
      content: 'Golden hour at the Grand Canyon. Nature never fails to amaze.',
      imageUrl: 'https://images.unsplash.com/photo-1474044159687-1ee9f3a51722?w=600&h=400&fit=crop',
      createdAt: '2026-04-15T18:30:00.000Z',
      likes: ['user_alice', 'user_charlie', 'user_diana', 'user_eve'],
    },
    {
      id: 'post_3',
      authorId: 'user_charlie',
      content: 'Just finished training a neural network that can generate music. Machine learning is getting wild. Here is a link to the repo if anyone wants to try it out!',
      imageUrl: '',
      createdAt: '2026-04-15T14:00:00.000Z',
      likes: ['user_alice', 'user_eve'],
    },
    {
      id: 'post_4',
      authorId: 'user_diana',
      content: 'New design system components are live! Check out our updated button variants and form inputs. Accessibility-first approach for everything.',
      imageUrl: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=600&h=400&fit=crop',
      createdAt: '2026-04-14T10:15:00.000Z',
      likes: ['user_alice', 'user_bob', 'user_charlie'],
    },
    {
      id: 'post_5',
      authorId: 'user_eve',
      content: 'Hot take: TypeScript is not just JavaScript with types. It fundamentally changes how you think about program architecture. Discuss.',
      imageUrl: '',
      createdAt: '2026-04-14T07:45:00.000Z',
      likes: ['user_alice', 'user_charlie'],
    },
    {
      id: 'post_6',
      authorId: 'user_alice',
      content: 'Working from my favorite cafe today. Sometimes a change of scenery is all you need for productivity.',
      imageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&h=400&fit=crop',
      createdAt: '2026-04-13T12:00:00.000Z',
      likes: ['user_bob', 'user_diana', 'user_eve'],
    },
    {
      id: 'post_7',
      authorId: 'user_bob',
      content: 'Pro tip for photographers: Always shoot in RAW. You will thank yourself during post-processing. The flexibility is unmatched.',
      imageUrl: '',
      createdAt: '2026-04-13T09:30:00.000Z',
      likes: ['user_diana'],
    },
    {
      id: 'post_8',
      authorId: 'user_charlie',
      content: 'Open source contribution streak: 30 days and counting! Small PRs add up to big impact over time.',
      imageUrl: '',
      createdAt: '2026-04-12T16:20:00.000Z',
      likes: ['user_alice', 'user_bob', 'user_eve'],
    },
    {
      id: 'post_9',
      authorId: 'user_diana',
      content: 'Attending a design conference this weekend. Excited to learn about the latest trends in spatial computing UX!',
      imageUrl: '',
      createdAt: '2026-04-12T11:00:00.000Z',
      likes: ['user_alice', 'user_eve'],
    },
    {
      id: 'post_10',
      authorId: 'user_eve',
      content: 'Just deployed my side project. Built with React, Node.js, and a lot of late-night debugging sessions. Link in bio!',
      imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=400&fit=crop',
      createdAt: '2026-04-11T20:00:00.000Z',
      likes: ['user_alice', 'user_bob', 'user_charlie', 'user_diana'],
    },
  ];

  // ─── Sample Comments ─────────────────────────────────────────
  const comments = [
    {
      id: 'comment_1',
      postId: 'post_1',
      authorId: 'user_bob',
      content: 'RSC is game-changing! I have been using it for a few weeks now.',
      createdAt: '2026-04-16T08:30:00.000Z',
    },
    {
      id: 'comment_2',
      postId: 'post_1',
      authorId: 'user_charlie',
      content: 'The streaming capabilities are what excite me the most. Great work!',
      createdAt: '2026-04-16T09:00:00.000Z',
    },
    {
      id: 'comment_3',
      postId: 'post_2',
      authorId: 'user_alice',
      content: 'Absolutely stunning shot, Bob! The colors are incredible.',
      createdAt: '2026-04-15T19:00:00.000Z',
    },
    {
      id: 'comment_4',
      postId: 'post_2',
      authorId: 'user_diana',
      content: 'Adding this to my travel bucket list right now.',
      createdAt: '2026-04-15T19:30:00.000Z',
    },
    {
      id: 'comment_5',
      postId: 'post_4',
      authorId: 'user_alice',
      content: 'Love the accessibility-first approach! More teams should adopt this.',
      createdAt: '2026-04-14T11:00:00.000Z',
    },
    {
      id: 'comment_6',
      postId: 'post_5',
      authorId: 'user_alice',
      content: 'Agree 100%. TypeScript forces you to think about data flow upfront.',
      createdAt: '2026-04-14T08:00:00.000Z',
    },
    {
      id: 'comment_7',
      postId: 'post_5',
      authorId: 'user_charlie',
      content: 'Not a hot take at all - this is just facts!',
      createdAt: '2026-04-14T08:30:00.000Z',
    },
    {
      id: 'comment_8',
      postId: 'post_10',
      authorId: 'user_alice',
      content: 'Congrats on shipping! Late-night debugging is a rite of passage.',
      createdAt: '2026-04-11T21:00:00.000Z',
    },
    {
      id: 'comment_9',
      postId: 'post_10',
      authorId: 'user_bob',
      content: 'Looks amazing! Would love to hear about your tech stack choices.',
      createdAt: '2026-04-11T21:30:00.000Z',
    },
    {
      id: 'comment_10',
      postId: 'post_6',
      authorId: 'user_diana',
      content: 'That cafe looks cozy! Where is it?',
      createdAt: '2026-04-13T12:30:00.000Z',
    },
  ];

  // ─── Sample Notifications ────────────────────────────────────
  const notifications = [
    {
      id: 'notif_1',
      type: 'like',
      fromUserId: 'user_bob',
      toUserId: 'user_alice',
      postId: 'post_1',
      message: 'liked your post',
      read: false,
      createdAt: '2026-04-16T08:15:00.000Z',
    },
    {
      id: 'notif_2',
      type: 'comment',
      fromUserId: 'user_bob',
      toUserId: 'user_alice',
      postId: 'post_1',
      message: 'commented on your post',
      read: false,
      createdAt: '2026-04-16T08:30:00.000Z',
    },
    {
      id: 'notif_3',
      type: 'follow',
      fromUserId: 'user_eve',
      toUserId: 'user_alice',
      postId: null,
      message: 'started following you',
      read: true,
      createdAt: '2026-04-15T12:00:00.000Z',
    },
    {
      id: 'notif_4',
      type: 'like',
      fromUserId: 'user_diana',
      toUserId: 'user_alice',
      postId: 'post_6',
      message: 'liked your post',
      read: true,
      createdAt: '2026-04-13T12:10:00.000Z',
    },
  ];

  // ─── Sample Conversations & Messages ─────────────────────────
  const conversations = [
    {
      id: 'conv_1',
      participants: ['user_alice', 'user_bob'],
      lastMessage: 'Thanks! Let me know when you are free.',
      lastMessageAt: '2026-04-16T07:00:00.000Z',
    },
    {
      id: 'conv_2',
      participants: ['user_alice', 'user_charlie'],
      lastMessage: 'I will send you the repo link tonight.',
      lastMessageAt: '2026-04-15T20:00:00.000Z',
    },
    {
      id: 'conv_3',
      participants: ['user_alice', 'user_diana'],
      lastMessage: 'The new design looks great!',
      lastMessageAt: '2026-04-14T15:00:00.000Z',
    },
  ];

  const messages = [
    // Conversation 1: Alice & Bob
    {
      id: 'msg_1',
      conversationId: 'conv_1',
      senderId: 'user_bob',
      content: 'Hey Alice! Love your latest post about RSC.',
      createdAt: '2026-04-16T06:30:00.000Z',
    },
    {
      id: 'msg_2',
      conversationId: 'conv_1',
      senderId: 'user_alice',
      content: 'Thanks Bob! I have been really diving deep into it lately.',
      createdAt: '2026-04-16T06:35:00.000Z',
    },
    {
      id: 'msg_3',
      conversationId: 'conv_1',
      senderId: 'user_bob',
      content: 'Would love to pair program sometime and learn more about it.',
      createdAt: '2026-04-16T06:50:00.000Z',
    },
    {
      id: 'msg_4',
      conversationId: 'conv_1',
      senderId: 'user_alice',
      content: 'Thanks! Let me know when you are free.',
      createdAt: '2026-04-16T07:00:00.000Z',
    },
    // Conversation 2: Alice & Charlie
    {
      id: 'msg_5',
      conversationId: 'conv_2',
      senderId: 'user_alice',
      content: 'Charlie, your music ML project sounds amazing!',
      createdAt: '2026-04-15T19:30:00.000Z',
    },
    {
      id: 'msg_6',
      conversationId: 'conv_2',
      senderId: 'user_charlie',
      content: 'Thanks! It took months of training to get decent results.',
      createdAt: '2026-04-15T19:45:00.000Z',
    },
    {
      id: 'msg_7',
      conversationId: 'conv_2',
      senderId: 'user_alice',
      content: 'Can you share the repo? I would love to experiment with it.',
      createdAt: '2026-04-15T19:50:00.000Z',
    },
    {
      id: 'msg_8',
      conversationId: 'conv_2',
      senderId: 'user_charlie',
      content: 'I will send you the repo link tonight.',
      createdAt: '2026-04-15T20:00:00.000Z',
    },
    // Conversation 3: Alice & Diana
    {
      id: 'msg_9',
      conversationId: 'conv_3',
      senderId: 'user_diana',
      content: 'Hey! Just wanted to share the updated design system with you.',
      createdAt: '2026-04-14T14:30:00.000Z',
    },
    {
      id: 'msg_10',
      conversationId: 'conv_3',
      senderId: 'user_alice',
      content: 'The new design looks great!',
      createdAt: '2026-04-14T15:00:00.000Z',
    },
  ];

  // ─── Write everything to Local Storage ───────────────────────
  saveUsers(users);
  savePosts(posts);
  saveComments(comments);
  saveNotifications(notifications);
  saveConversations(conversations);
  saveMessages(messages);
  markSeeded();
}
