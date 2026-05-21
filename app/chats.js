import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl, Image, StatusBar,
  useWindowDimensions
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import ScreenWrapper from '../src/components/ScreenWrapper';
import EmptyState from '../src/components/EmptyState';
import api from '../src/config/api';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../src/theme/tokens';
import { useAuth } from '../src/context/AuthContext';

function timeAgo(dateString) {
  if (!dateString) return '';
  const diff  = Date.now() - new Date(dateString).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)   return 'now';
  if (mins < 60)  return `${mins}m`;
  if (hours < 24) return `${hours}h`;
  return `${days}d`;
}

function AvatarCircle({ name, avatar, size = 52 }) {
  const letter = name?.[0]?.toUpperCase() || '?';
  if (avatar) {
    return (
      <Image
        source={{ uri: avatar }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    );
  }
  const hue = ((letter.charCodeAt(0) - 65) * 14) % 360;
  return (
    <View style={{
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: `hsl(${hue}, 60%, 85%)`,
      alignItems: 'center', justifyContent: 'center',
    }}>
      <Text style={{ fontFamily: FontFamily.bold, fontSize: size * 0.38, color: `hsl(${hue}, 50%, 35%)` }}>
        {letter}
      </Text>
    </View>
  );
}

export default function ConversationsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user, socket, fetchUnreadCount } = useAuth();
  
  const [convos, setConvos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchConversations = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const res = await api.get('/api/chat/conversations');
      setConvos(res.data || []);
      // Also sync global unread count
      fetchUnreadCount();
    } catch (err) {
      console.warn('Conversations:', err.message);
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, [fetchUnreadCount]);

  useEffect(() => { fetchConversations(); }, [fetchConversations]);

  useEffect(() => {
    const sock = socket?.current;
    if (!sock) return;

    const onReceive = (msg) => {
      // Find if we already have this conversation
      setConvos(prev => {
        const isSender = msg.sender === user?._id;
        const peerId = isSender ? msg.receiver : msg.sender;
        
        const existingIdx = prev.findIndex(c => c._id === peerId);
        
        if (existingIdx >= 0) {
          // Update existing conversation and move to top
          const updated = [...prev];
          const convo = updated[existingIdx];
          
          updated.splice(existingIdx, 1);
          updated.unshift({
            ...convo,
            lastMessage: msg.text,
            lastAt: msg.createdAt || new Date().toISOString(),
            unreadCount: isSender ? convo.unreadCount : (convo.unreadCount || 0) + 1
          });
          return updated;
        } else {
          // New conversation, fetch everything from API to get name/avatar
          fetchConversations();
          return prev;
        }
      });
    };

    sock.on('receive_message', onReceive);
    return () => { sock.off('receive_message', onReceive); };
  }, [socket, user, fetchConversations]);

  const renderItem = ({ item }) => {
    const isUnread = item.unreadCount > 0;
    return (
      <TouchableOpacity
        style={styles.chatRow}
        onPress={() => router.push(`/chat/${item._id}`)}
        activeOpacity={0.75}
      >
        <View style={{ position: 'relative' }}>
          <AvatarCircle name={item.name} avatar={item.avatar} size={56} />
          {isUnread && <View style={styles.unreadDot} />}
        </View>

        <View style={styles.chatInfo}>
          <View style={styles.chatTopRow}>
            <Text style={[styles.chatName, isUnread && { fontFamily: FontFamily.extrabold }]} numberOfLines={1}>{item.name}</Text>
            <Text style={[styles.chatTime, isUnread && { color: Colors.primary, fontFamily: FontFamily.bold }]}>{timeAgo(item.lastAt)}</Text>
          </View>
          <Text style={[styles.chatLastMsg, isUnread && { color: Colors.textPrimary, fontFamily: FontFamily.semibold }]} numberOfLines={2}>
            {item.lastMessage || 'Tap to say hello 👋'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenWrapper>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      
      {/* Custom Full-Screen Header with Back Button */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
            <Feather name="arrow-left" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Messages</Text>
            {!loading && (
              <Text style={styles.headerSub}>{convos.length} conversation{convos.length !== 1 ? 's' : ''}</Text>
            )}
          </View>
        </View>
        <View style={styles.headerIcon}>
          <Feather name="message-circle" size={20} color={Colors.primary} />
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={convos}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchConversations(true)} colors={[Colors.primary]} tintColor={Colors.primary} />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <EmptyState
              icon="message-circle"
              title="No conversations yet"
              body="Find a book you like and message the seller!"
            />
          }
        />
      )}
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16,
    borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: Colors.white
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.gray50,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border,
  },
  headerTitle: { fontFamily: FontFamily.extrabold, fontSize: FontSize.xl, color: Colors.textPrimary, letterSpacing: -0.3 },
  headerSub: { fontFamily: FontFamily.medium, fontSize: 12, color: Colors.textMuted },
  headerIcon: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.brand50,
    alignItems: 'center', justifyContent: 'center',
  },
  
  loadingBox: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.white },
  listContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40, flexGrow: 1, backgroundColor: Colors.white },
  
  chatRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  unreadDot: { position: 'absolute', top: 0, right: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: Colors.primary, borderWidth: 2, borderColor: Colors.white },
  
  chatInfo: { flex: 1 },
  chatTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  chatName: { fontFamily: FontFamily.bold, fontSize: 16, color: Colors.textPrimary, flex: 1 },
  chatTime: { fontFamily: FontFamily.regular, fontSize: 12, color: Colors.textMuted, marginLeft: 8 },
  chatLastMsg: { fontFamily: FontFamily.regular, fontSize: 14, color: Colors.textMuted, lineHeight: 20 },
  
  separator: { height: 1, backgroundColor: Colors.divider, marginLeft: 70 },
});
