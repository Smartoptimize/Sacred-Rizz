import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MessageCircle, Send, Search, ArrowLeft, User, Users, Sparkles,
  Circle, X, Phone, Video, MoreVertical, Image, Smile, Heart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import type { User as UserType } from "@shared/schema";

import mirrorImage from "@assets/generated_images/mirror_reflection_self_discovery.png";

type MessageThread = {
  id: number;
  otherUser: UserType;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount: number;
};

type DirectMessage = {
  id: number;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  read: boolean;
  sender?: UserType;
};

function ThreadList({
  threads,
  selectedThreadId,
  onSelectThread,
  onNewMessage,
  isLoading
}: {
  threads: MessageThread[];
  selectedThreadId?: number;
  onSelectThread: (thread: MessageThread) => void;
  onNewMessage: () => void;
  isLoading: boolean;
}) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredThreads = threads.filter(t => 
    t.otherUser.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.otherUser.firstName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col bg-[#0A0505] border-r border-white/10">
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Messages</h2>
          <Button
            onClick={onNewMessage}
            size="sm"
            className="bg-[#8B0000] hover:bg-[#6B0000]"
            data-testid="button-new-message"
          >
            <Users className="h-4 w-4 mr-1" />
            New
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="pl-10 bg-[#120808]/5 border-white/10 text-white rounded-xl"
            data-testid="input-search-messages"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        {isLoading ? (
          <div className="p-4 text-center">
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-white/50"
            >
              Loading conversations...
            </motion.div>
          </div>
        ) : filteredThreads.length === 0 ? (
          <div className="p-8 text-center">
            <MessageCircle className="h-12 w-12 mx-auto mb-3 text-white/20" />
            <p className="text-white/40 text-sm">No conversations yet</p>
            <p className="text-white/30 text-xs mt-1">Start chatting with someone!</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredThreads.map((thread) => (
              <motion.div
                key={thread.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={() => onSelectThread(thread)}
                className={`p-4 cursor-pointer transition-colors ${
                  selectedThreadId === thread.id 
                    ? 'bg-[#120808]/10' 
                    : 'hover:bg-[#120808]/5'
                }`}
                data-testid={`thread-${thread.id}`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar className="h-12 w-12 border-2 border-white/20">
                      <AvatarImage src={thread.otherUser.profileImageUrl || undefined} />
                      <AvatarFallback className="bg-gradient-to-br from-[#8B0000] to-[#6B0000] text-white">
                        {(thread.otherUser.firstName?.[0] || thread.otherUser.username?.[0] || "?").toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {thread.unreadCount > 0 && (
                      <div className="absolute -top-1 -right-1 h-5 w-5 bg-[#8B0000] rounded-full flex items-center justify-center text-xs text-white font-bold">
                        {thread.unreadCount}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-white font-medium truncate">
                        {thread.otherUser.username || thread.otherUser.firstName || "Anonymous"}
                      </p>
                      {thread.lastMessageAt && (
                        <span className="text-xs text-white/40">
                          {formatDistanceToNow(new Date(thread.lastMessageAt), { addSuffix: false })}
                        </span>
                      )}
                    </div>
                    <p className="text-white/50 text-sm truncate">
                      {thread.lastMessage || "Start a conversation..."}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

function ChatView({
  thread,
  messages,
  onSend,
  onBack,
  isLoading,
  isSending
}: {
  thread: MessageThread;
  messages: DirectMessage[];
  onSend: (content: string) => void;
  onBack: () => void;
  isLoading: boolean;
  isSending: boolean;
}) {
  const [newMessage, setNewMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (newMessage.trim()) {
      onSend(newMessage);
      setNewMessage("");
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#0A0505]">
      <div className="p-4 border-b border-white/10 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="md:hidden text-white/70"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        
        <Avatar className="h-10 w-10 border border-white/20">
          <AvatarImage src={thread.otherUser.profileImageUrl || undefined} />
          <AvatarFallback className="bg-gradient-to-br from-[#8B0000] to-[#6B0000] text-white">
            {(thread.otherUser.firstName?.[0] || "?").toUpperCase()}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1">
          <p className="text-white font-medium">
            {thread.otherUser.username || thread.otherUser.firstName || "Anonymous"}
          </p>
          <p className="text-white/50 text-xs flex items-center gap-1">
            <Circle className="h-2 w-2 fill-green-500 text-green-500" />
            {thread.otherUser.title || "Rizz Apprentice"}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-white/50 hover:text-white">
            <Phone className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-white/50 hover:text-white">
            <Video className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="text-white/50 hover:text-white">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-white/50"
            >
              Loading messages...
            </motion.div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Sparkles className="h-12 w-12 text-[#8B0000]/50 mb-4" />
            <p className="text-white/60 font-medium">Start the conversation</p>
            <p className="text-white/40 text-sm mt-1">Say something rizzy!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, idx) => {
              const isOwn = msg.senderId === user?.id;
              return (
                <motion.div
                  key={msg.id || idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}
                >
                  {!isOwn && (
                    <Avatar className="h-8 w-8 border border-white/20 flex-shrink-0">
                      <AvatarImage src={thread.otherUser.profileImageUrl || undefined} />
                      <AvatarFallback className="bg-[#8B0000] text-white text-xs">
                        {(thread.otherUser.firstName?.[0] || "?").toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div className={`max-w-[70%] ${isOwn ? 'text-right' : ''}`}>
                    <div className={`rounded-2xl px-4 py-2 ${
                      isOwn 
                        ? 'bg-gradient-to-r from-[#8B0000] to-[#6B0000] text-white' 
                        : 'bg-[#120808]/10 text-white'
                    }`}>
                      <p className="text-sm">{msg.content}</p>
                    </div>
                    <p className="text-xs text-white/30 mt-1">
                      {msg.createdAt ? formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true }) : "now"}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </ScrollArea>

      <div className="p-4 border-t border-white/10">
        <div className="flex gap-2 items-center">
          <Button variant="ghost" size="icon" className="text-white/50 hover:text-white flex-shrink-0">
            <Image className="h-5 w-5" />
          </Button>
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="bg-[#120808]/5 border-white/10 text-white rounded-xl flex-1"
            data-testid="input-dm-message"
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
          />
          <Button variant="ghost" size="icon" className="text-white/50 hover:text-white flex-shrink-0">
            <Smile className="h-5 w-5" />
          </Button>
          <Button 
            onClick={handleSend}
            disabled={!newMessage.trim() || isSending}
            className="bg-[#8B0000] hover:bg-[#6B0000] rounded-xl flex-shrink-0"
            data-testid="button-send-dm"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function NewMessageModal({
  isOpen,
  onClose,
  onSelectUser
}: {
  isOpen: boolean;
  onClose: () => void;
  onSelectUser: (user: UserType) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const { user: currentUser } = useAuth();

  const { data: searchResults = [] } = useQuery<UserType[]>({
    queryKey: ["/api/users/search", searchQuery],
    queryFn: async () => {
      if (!searchQuery.trim()) return [];
      const res = await fetch(`/api/users/search?q=${encodeURIComponent(searchQuery)}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: searchQuery.length >= 2,
  });

  const { data: following = [] } = useQuery<UserType[]>({
    queryKey: ["/api/following"],
    enabled: isOpen,
  });

  const displayUsers = searchQuery.length >= 2 ? searchResults : following;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#120808] border border-white/10 rounded-2xl w-full max-w-md overflow-hidden"
      >
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">New Message</h3>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-white/50">
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="p-4 border-b border-white/10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search users..."
              className="pl-10 bg-[#120808]/5 border-white/10 text-white rounded-xl"
              autoFocus
            />
          </div>
        </div>

        <ScrollArea className="max-h-80">
          {displayUsers.length === 0 ? (
            <div className="p-8 text-center">
              <User className="h-10 w-10 mx-auto mb-2 text-white/20" />
              <p className="text-white/40 text-sm">
                {searchQuery.length >= 2 ? "No users found" : "Search for someone or select from people you follow"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {displayUsers
                .filter(u => u.id !== currentUser?.id)
                .map((u) => (
                  <div
                    key={u.id}
                    onClick={() => onSelectUser(u)}
                    className="p-4 flex items-center gap-3 cursor-pointer hover:bg-[#120808]/5 transition-colors"
                  >
                    <Avatar className="h-10 w-10 border border-white/20">
                      <AvatarImage src={u.profileImageUrl || undefined} />
                      <AvatarFallback className="bg-gradient-to-br from-[#8B0000] to-[#6B0000] text-white">
                        {(u.firstName?.[0] || u.username?.[0] || "?").toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-white font-medium">
                        {u.username || u.firstName || "Anonymous"}
                      </p>
                      <p className="text-white/50 text-xs">{u.title || "Rizz Apprentice"}</p>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </ScrollArea>
      </motion.div>
    </div>
  );
}

export default function Messages() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [selectedThread, setSelectedThread] = useState<MessageThread | null>(null);
  const [showNewMessage, setShowNewMessage] = useState(false);

  const { data: threads = [], isLoading: threadsLoading } = useQuery<MessageThread[]>({
    queryKey: ["/api/messages/threads"],
    enabled: isAuthenticated,
    refetchInterval: 5000,
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery<DirectMessage[]>({
    queryKey: ["/api/messages", selectedThread?.otherUser.id],
    queryFn: async () => {
      if (!selectedThread) return [];
      const res = await fetch(`/api/messages/${selectedThread.otherUser.id}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!selectedThread && isAuthenticated,
    refetchInterval: 3000,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!selectedThread) return;
      return apiRequest("POST", "/api/messages", {
        receiverId: selectedThread.otherUser.id,
        content,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", selectedThread?.otherUser.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/threads"] });
    },
  });

  const handleSelectUser = async (otherUser: UserType) => {
    setShowNewMessage(false);
    
    const existingThread = threads.find(t => t.otherUser.id === otherUser.id);
    if (existingThread) {
      setSelectedThread(existingThread);
    } else {
      const newThread: MessageThread = {
        id: Date.now(),
        otherUser,
        unreadCount: 0,
      };
      setSelectedThread(newThread);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0505]">
        <div className="text-center">
          <MessageCircle className="h-16 w-16 mx-auto mb-4 text-[#8B0000]/50" />
          <p className="text-white/60">Please log in to access messages</p>
        </div>
      </div>
    );
  }

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-8rem)] pb-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-4 h-24 sm:h-32 glow-pulse mx-4 sm:mx-6 mt-4"
        style={{ borderRadius: '24px' }}
      >
        <img src={mirrorImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0505]/95 via-[#0A0505]/70 to-[#0A0505]/40" />
        <div className="relative z-10 h-full flex items-center p-4 sm:p-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white text-glow-strong mb-1">Messages</h1>
            <p className="text-white/70 text-sm italic-whisper">Private conversations with your rizz circle</p>
          </div>
        </div>
      </motion.div>

      <div className="flex h-[calc(100%-7rem)] mx-4 sm:mx-6 rounded-2xl overflow-hidden border border-white/10">
        {(!selectedThread || !isMobile) && (
          <div className={`${selectedThread && isMobile ? 'hidden' : ''} ${isMobile ? 'w-full' : 'w-80'} flex-shrink-0`}>
            <ThreadList
              threads={threads}
              selectedThreadId={selectedThread?.id}
              onSelectThread={setSelectedThread}
              onNewMessage={() => setShowNewMessage(true)}
              isLoading={threadsLoading}
            />
          </div>
        )}

        {selectedThread && (
          <div className={`flex-1 ${!isMobile ? '' : 'w-full'}`}>
            <ChatView
              thread={selectedThread}
              messages={messages}
              onSend={(content) => sendMessageMutation.mutate(content)}
              onBack={() => setSelectedThread(null)}
              isLoading={messagesLoading}
              isSending={sendMessageMutation.isPending}
            />
          </div>
        )}

        {!selectedThread && !isMobile && (
          <div className="flex-1 flex items-center justify-center bg-[#0A0505]">
            <div className="text-center">
              <MessageCircle className="h-16 w-16 mx-auto mb-4 text-white/20" />
              <p className="text-white/50 text-lg font-medium">Select a conversation</p>
              <p className="text-white/30 text-sm mt-1">Or start a new message</p>
              <Button
                onClick={() => setShowNewMessage(true)}
                className="mt-4 bg-[#8B0000] hover:bg-[#6B0000]"
              >
                <Heart className="h-4 w-4 mr-2" />
                New Message
              </Button>
            </div>
          </div>
        )}
      </div>

      <NewMessageModal
        isOpen={showNewMessage}
        onClose={() => setShowNewMessage(false)}
        onSelectUser={handleSelectUser}
      />
    </div>
  );
}
