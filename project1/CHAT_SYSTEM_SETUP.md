# WorkNear Chat System - Setup & Testing Guide

## Quick Start

### 1. Verify Firebase Setup
Your Firebase Firestore is already configured in `src/firebase/firebase.js`. No additional setup needed!

### 2. Routes Already Added
The following routes are already configured in `App.jsx`:
```javascript
<Route path="chats" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
<Route path="chat/:roomId" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
```

### 3. Access the Chat System
- **View all chats**: Navigate to `/chats`
- **Open specific chat**: Click on a booking's "Message" button or navigate to `/chat/{roomId}`

## 📋 Files Modified/Created

### New Components
- ✅ `src/components/ChatSidebar.jsx` - Conversation list sidebar
- ✅ `src/components/ChatInput.jsx` - Message input form
- ✅ `src/components/MessageBubble.jsx` - Message display component

### Pages Updated
- ✅ `src/pages/ChatPage.jsx` - Completely enhanced with all features
- ✅ `src/pages/CustomerBookings.jsx` - Added currentUserId/currentUserRole props
- ✅ `src/pages/WorkerBookings.jsx` - Added currentUserId/currentUserRole props

### Components Enhanced
- ✅ `src/components/BookingCard.jsx` - Added Message button for accepted bookings
- ✅ `src/components/BookingList.jsx` - Added prop forwarding

### Documentation
- ✅ `CHAT_SYSTEM_FIRESTORE.md` - Database schema and security rules
- ✅ `CHAT_SYSTEM_GUIDE.md` - Complete implementation guide
- ✅ `CHAT_SYSTEM_SETUP.md` - This file

## 🧪 Testing the Chat System

### Test 1: Send Your First Message
1. Login as a customer
2. Book a service from a worker
3. Go to Worker Bookings (as worker) and accept the booking
4. Go to Customer Bookings (as customer)
5. Click the "Message" button on the accepted booking
6. Type a message and send (Ctrl+Enter or click Send)
7. Verify message appears in real-time

### Test 2: Real-time Synchronization
1. Open the same chat in two browser windows (different users)
2. Send a message from one window
3. Verify it appears instantly in the other window
4. No page refresh needed!

### Test 3: Auto-scroll Feature
1. Open a chat with many messages
2. Scroll up to view old messages
3. Send a new message
4. Verify it does NOT auto-scroll (respects user's position)
5. Scroll to bottom and send another message
6. Verify it DOES auto-scroll to the new message

### Test 4: Seen Status
1. Open chat as customer
2. Send a message from customer
3. Wait 1+ second
4. Look at the message in customer's view
5. Open same chat as worker (or in another window)
6. Verify worker sees the message as new (single ✓)
7. After 1 second, message should show double ✓ (seen)

### Test 5: Mobile Responsiveness
1. Open chat on mobile device (or use browser DevTools)
2. Verify sidebar is hidden initially
3. Chat area takes full width
4. Input is accessible at bottom
5. Verify scrolling works smoothly

### Test 6: Conversation List
1. Create 2-3 chats with different users
2. Go to `/chats`
3. Verify all conversations appear in sidebar
4. Verify most recent message shows in preview
5. Verify "Last updated" date is correct
6. Click on a conversation to view it

## 🔧 Customization Options

### Change Auto-scroll Threshold
In `ChatPage.jsx`, find:
```javascript
const isAtBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100
```
Change `100` to different pixel value (higher = more lenient)

### Change Seen Status Delay
In `ChatPage.jsx`, find:
```javascript
const timer = setTimeout(markMessagesAsSeen, 1000)
```
Change `1000` milliseconds to different value

### Change Message Bubble Styling
Edit `src/components/MessageBubble.jsx`:
```javascript
className={`rounded-3xl px-4 py-3 ${
  isOwn
    ? 'bg-brand-600 text-white rounded-br-none'  // Own message colors
    : 'bg-slate-100 text-slate-900 rounded-bl-none'  // Other's message colors
}`}
```

### Change Input Placeholder
In `ChatPage.jsx`:
```javascript
<ChatInput
  placeholder="Type your message..."  // Change this text
  ...
/>
```

## 🚨 Common Issues & Solutions

### Issue: Messages not sending
**Solution:**
1. Check browser console for errors
2. Verify Firestore security rules allow write access
3. Check network tab to see if request is going through
4. Verify user is authenticated (check AuthContext)

### Issue: Auto-scroll too aggressive
**Solution:**
Increase the threshold in `handleScroll` function (from 100 to 200+)

### Issue: Seen status not updating
**Solution:**
1. Wait at least 1 second
2. Check that message has `seen: false` initially
3. Verify other user's window is active (browser tab focus affects some listeners)
4. Check Firestore that `seen` field updates to `true`

### Issue: Chat room not appearing
**Solution:**
1. Clear browser cache/localStorage
2. Verify both users are in participants array
3. Check that booking status is "accepted"
4. Refresh the page

### Issue: Mobile sidebar always hidden
**Solution:**
This is intentional on mobile. To show sidebar, edit responsive breakpoint in `ChatPage.jsx`:
```javascript
<div className="hidden lg:block">  {/* Change 'lg' to 'md' for smaller screens */}
  <ChatSidebar ... />
</div>
```

## 📊 Firestore Indexes

The system automatically uses these indexes:
1. `chatRooms`: `participants` (array-contains) + `lastUpdated` (desc)
2. `messages`: `createdAt` (asc)

If you get index creation prompts, click "Create" - Firestore handles it automatically!

## 🔐 Security Considerations

The chat system respects Firestore security rules:
- Users can ONLY access rooms they're participants in
- Users can ONLY send messages (not modify others')
- Only participants can read/write in a room

Recommended security rules:
```javascript
match /chatRooms/{roomId} {
  allow read, write: if request.auth.uid in resource.data.participants;
}
match /chatRooms/{roomId}/messages/{messageId} {
  allow read: if request.auth.uid in get(/databases/$(database)/documents/chatRooms/$(roomId)).data.participants;
  allow create: if request.auth.uid == request.resource.data.senderId;
  allow update: if request.auth.uid in get(/databases/$(database)/documents/chatRooms/$(roomId)).data.participants;
}
```

## 📈 Performance Monitoring

### Monitor Real-time Costs
- Each `onSnapshot` listener = ~0.1 read per second when data changes
- Batch updates save costs (used for seen status marking)

### Optimize for Scale
- For 1000+ messages: Implement pagination (load older messages on demand)
- For many conversations: Consider caching room metadata
- Monitor Firestore usage in Firebase Console

## ✅ Checklist Before Production

- [ ] Security rules reviewed and deployed
- [ ] Tested with multiple users simultaneously
- [ ] Verified auto-scroll works on target browsers
- [ ] Tested on mobile devices (iOS Safari, Android Chrome)
- [ ] Verified seen status updates correctly
- [ ] Tested message sending with poor connection
- [ ] Verified no errors in browser console
- [ ] Firestore indexes created (if needed)
- [ ] Error handling for network failures added
- [ ] User experience tested on slow connections

## 🎓 Learning Resources

- [Firestore Real-time Listeners](https://firebase.google.com/docs/firestore/query-data/listen)
- [Firestore Batch Writes](https://firebase.google.com/docs/firestore/manage-data/transactions)
- [React Hooks for Firestore](https://firebase.google.com/docs/firestore/solutions/schedule-export#react_hooks)
- [Firebase Security Rules](https://firebase.google.com/docs/firestore/security/start)

---

**Last Updated**: May 2026
**Version**: 1.0
**Status**: Ready for Testing ✅
