import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, StatusBar, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';
import api from '../../src/config/api';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../../src/theme/tokens';

const formatDateDivider = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  if (date.toDateString() === today.toDateString()) return 'TODAY';
  if (date.toDateString() === yesterday.toDateString()) return 'YESTERDAY';
  
  return date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' }).toUpperCase();
};

export default function ChatScreen() {
  const { recipientId } = useLocalSearchParams();
  const router = useRouter();
  const { user, socket, fetchUnreadCount } = useAuth();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [recipientName, setRecipientName] = useState('Chat');

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [sending, setSending] = useState(false);
  const flatListRef = useRef(null);
  const typingTimer = useRef(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/chat/${recipientId}`);
      setMessages(res.data || []);
      try {
        const convRes = await api.get('/api/chat/conversations');
        const match = convRes.data?.find(c => c._id === recipientId);
        if (match?.name) setRecipientName(match.name);
      } catch {}
      
      // Update global unread count since we marked them read on the server
      fetchUnreadCount();
    } catch (err) {
      console.warn('Chat history:', err.message);
    } finally {
      setLoading(false);
    }
  }, [recipientId, fetchUnreadCount]);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  useEffect(() => {
    const sock = socket?.current;
    if (!sock) return;

    const onReceive = (msg) => {
      if ((msg.sender === recipientId && msg.receiver === user._id) || (msg.sender === user._id && msg.receiver === recipientId)) {
        setMessages(prev => [...prev, msg]);
        scrollToBottom();
        // Since we are currently in this chat room, we should mark it as read immediately
        if (msg.sender === recipientId) {
          // Tell server to mark this message as read if we want, or just wait for next fetch
        }
      }
    };
    const onTyping = (senderId) => {
      if (senderId === recipientId) {
        setIsTyping(true);
        clearTimeout(typingTimer.current);
        typingTimer.current = setTimeout(() => setIsTyping(false), 2000);
      }
    };
    sock.on('receive_message', onReceive);
    sock.on('display_typing', onTyping);
    return () => { sock.off('receive_message', onReceive); sock.off('display_typing', onTyping); };
  }, [recipientId, user._id, socket]);

  const scrollToBottom = () => setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

  const handleSend = async () => {
    if (!input.trim() || sending) return;
    const text = input.trim();
    setInput('');
    setSending(true);
    const optimistic = { _id: `local_${Date.now()}`, sender: user._id, receiver: recipientId, text, createdAt: new Date().toISOString() };
    setMessages(prev => [...prev, optimistic]);
    scrollToBottom();
    try {
      socket?.current?.emit('send_message', { sender: user._id, receiver: recipientId, text });
    } catch (err) {
      console.warn('Send error:', err);
    } finally {
      setSending(false);
    }
  };

  const handleInputChange = (text) => {
    setInput(text);
    socket?.current?.emit('typing', { sender: user._id, receiver: recipientId });
  };

  const renderMessage = ({ item, index }) => {
    const isMe = item.sender === user._id || item.sender?._id === user._id;
    
    // Check if we need a date divider
    const currentDateStr = new Date(item.createdAt).toDateString();
    const prevDateStr = index > 0 ? new Date(messages[index - 1].createdAt).toDateString() : null;
    const showDateDivider = index === 0 || currentDateStr !== prevDateStr;

    return (
      <View>
        {showDateDivider && (
          <View style={styles.dateDividerWrap}>
            <View style={styles.dateDividerLine} />
            <Text style={styles.dateDividerText}>{formatDateDivider(item.createdAt)}</Text>
            <View style={styles.dateDividerLine} />
          </View>
        )}
        <View style={[styles.bubbleWrap, isMe ? styles.meWrap : styles.themWrap]}>
          <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
            <Text style={[styles.bubbleText, isMe ? styles.textMe : styles.textThem]}>{item.text}</Text>
          </View>
          <Text style={styles.bubbleTime}>
            {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} hitSlop={10} activeOpacity={0.8}>
          <Feather name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerName} numberOfLines={1}>{recipientName}</Text>
          <Text style={styles.headerSub}>BookSwap Chat</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        {loading ? (
          <View style={styles.loadingContainer}><ActivityIndicator size="large" color={Colors.primary} /></View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item._id?.toString()}
            renderItem={renderMessage}
            contentContainerStyle={[styles.messageList, { paddingHorizontal: width * 0.04 }]}
            onContentSizeChange={scrollToBottom}
            ListFooterComponent={isTyping ? (
              <View style={styles.typingWrap}>
                <View style={styles.typingDots}>
                  <View style={[styles.dot, styles.dotAnim]} />
                  <View style={[styles.dot, styles.dotAnim]} />
                  <View style={[styles.dot, styles.dotAnim]} />
                </View>
                <Text style={styles.typingText}>Typing...</Text>
              </View>
            ) : null}
          />
        )}

        {/* Input Area */}
        <View style={[styles.inputBar, { paddingHorizontal: width * 0.04 }]}>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.messageInput}
              placeholder="Message..."
              placeholderTextColor={Colors.gray400}
              value={input}
              onChangeText={handleInputChange}
              multiline
              maxLength={500}
            />
            <TouchableOpacity style={[styles.sendBtn, (!input.trim() || sending) && styles.sendBtnDisabled]} onPress={handleSend} activeOpacity={0.8} disabled={!input.trim() || sending}>
              {sending ? <ActivityIndicator color={Colors.white} size="small" /> : <Feather name="send" size={20} color={Colors.white} />}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.white },
  
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.gray50,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.gray50, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 12 },
  headerName: { fontFamily: FontFamily.extrabold, fontSize: 18, color: Colors.textPrimary },
  headerSub: { fontFamily: FontFamily.bold, fontSize: 11, color: '#10b981', textTransform: 'uppercase', marginTop: 2, letterSpacing: 0.5 },
  
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  
  messageList: { paddingTop: 24, paddingBottom: 24, gap: 12 },
  
  dateDividerWrap: { flexDirection: 'row', alignItems: 'center', marginVertical: 20, paddingHorizontal: 16 },
  dateDividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dateDividerText: { fontFamily: FontFamily.bold, fontSize: 11, color: Colors.gray400, paddingHorizontal: 16, letterSpacing: 0.5 },
  
  bubbleWrap: { maxWidth: '80%', marginBottom: 4 },
  meWrap: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  themWrap: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  
  bubble: { paddingHorizontal: 16, paddingVertical: 12 },
  bubbleMe: { backgroundColor: Colors.primary, borderTopLeftRadius: 20, borderTopRightRadius: 20, borderBottomLeftRadius: 20, borderBottomRightRadius: 4 },
  bubbleThem: { backgroundColor: Colors.gray50, borderTopLeftRadius: 20, borderTopRightRadius: 20, borderBottomRightRadius: 20, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: Colors.border },
  
  bubbleText: { fontFamily: FontFamily.medium, fontSize: 15, lineHeight: 22 },
  textMe: { color: Colors.white },
  textThem: { color: Colors.textPrimary },
  
  bubbleTime: { fontFamily: FontFamily.bold, fontSize: 10, color: Colors.gray400, marginTop: 4, paddingHorizontal: 4 },
  
  typingWrap: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 8, gap: 8 },
  typingDots: { flexDirection: 'row', gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.gray300 },
  typingText: { fontFamily: FontFamily.bold, fontSize: 12, color: Colors.gray400, fontStyle: 'italic' },
  
  inputBar: { backgroundColor: Colors.white, paddingVertical: 12, borderTopWidth: 1, borderTopColor: Colors.gray50 },
  inputWrap: { flexDirection: 'row', alignItems: 'flex-end', backgroundColor: Colors.gray50, borderRadius: 24, paddingHorizontal: 8, paddingVertical: 8, borderWidth: 1, borderColor: Colors.border },
  messageInput: { flex: 1, fontFamily: FontFamily.medium, fontSize: 15, color: Colors.textPrimary, minHeight: 40, maxHeight: 120, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 10 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  sendBtnDisabled: { backgroundColor: Colors.gray300 },
});
