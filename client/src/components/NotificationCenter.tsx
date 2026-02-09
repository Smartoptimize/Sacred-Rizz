import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bell, Heart, MessageCircle, Users, Flame, Trophy, Star, 
  Sparkles, X, Check, Trash2, Crown, TrendingUp, Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import type { Notification, User } from "@shared/schema";

type NotificationWithActor = Notification & { actor?: User };

function NotificationItem({ 
  notification, 
  onMarkRead,
  onNavigate
}: { 
  notification: NotificationWithActor;
  onMarkRead: (id: number) => void;
  onNavigate: (path: string) => void;
}) {
  const getIcon = (type: string) => {
    switch (type) {
      case "follow": return <Users className="h-5 w-5 text-blue-400" />;
      case "reaction": return <Heart className="h-5 w-5 text-indigo-400" />;
      case "comment": return <MessageCircle className="h-5 w-5 text-purple-400" />;
      case "challenge": return <Flame className="h-5 w-5 text-orange-400" />;
      case "challenge_won": return <Trophy className="h-5 w-5 text-yellow-400" />;
      case "achievement": return <Star className="h-5 w-5 text-amber-400" />;
      case "club_invite": return <Crown className="h-5 w-5 text-purple-400" />;
      case "level_up": return <TrendingUp className="h-5 w-5 text-green-400" />;
      case "weekly_challenge": return <Calendar className="h-5 w-5 text-cyan-400" />;
      default: return <Sparkles className="h-5 w-5 text-indigo-400" />;
    }
  };

  const getNavigationPath = () => {
    switch (notification.targetType) {
      case "score": return `/feed`;
      case "user": return `/profile/${notification.targetId || notification.actorId}`;
      case "challenge": return `/challenges`;
      case "club": return `/clubs`;
      case "weekly_challenge": return `/challenges`;
      case "message": return `/messages`;
      case "conversation": return `/messages`;
      default: return "/";
    }
  };

  const handleClick = () => {
    if (!notification.isRead) {
      onMarkRead(notification.id);
    }
    onNavigate(getNavigationPath());
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      onClick={handleClick}
      data-testid={`notification-${notification.id}`}
      className={`p-4 cursor-pointer transition-all hover:bg-white/10 border-b border-white/10 ${
        !notification.isRead ? 'bg-indigo-500/10' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="relative">
          {notification.actor ? (
            <Avatar className="h-10 w-10 border border-white/20">
              <AvatarImage src={notification.actor.profileImageUrl || undefined} />
              <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                {(notification.actor.firstName?.[0] || "?").toUpperCase()}
              </AvatarFallback>
            </Avatar>
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              {getIcon(notification.type)}
            </div>
          )}
          <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-gray-900 border border-white/20">
            {getIcon(notification.type)}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <p className={`text-sm ${notification.isRead ? 'text-white/70' : 'text-white font-medium'}`}>
            {notification.title}
          </p>
          {notification.message && (
            <p className="text-xs text-white/50 mt-0.5 line-clamp-1">{notification.message}</p>
          )}
          <p className="text-xs text-white/40 mt-1">
            {notification.createdAt ? formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true }) : "just now"}
          </p>
        </div>

        {!notification.isRead && (
          <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2" />
        )}
      </div>
    </motion.div>
  );
}

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery<NotificationWithActor[]>({
    queryKey: ["/api/notifications"],
    enabled: isAuthenticated,
    refetchInterval: 30000, // Poll every 30 seconds
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markReadMutation = useMutation({
    mutationFn: async (notificationId: number) => {
      return apiRequest("PATCH", `/api/notifications/${notificationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/notifications/read-all");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const handleNavigate = (path: string) => {
    setOpen(false);
    setLocation(path);
  };

  if (!isAuthenticated) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative"
          data-testid="button-notifications"
        >
          <Bell className="h-5 w-5 text-white/70 hover:text-white transition-colors" />
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-500 text-white text-xs rounded-full flex items-center justify-center font-bold"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </motion.span>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent side="right" className="w-full sm:w-96 bg-[#151320] border-white/10 p-0">
        <SheetHeader className="p-4 border-b border-white/10">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-white flex items-center gap-2">
              <Bell className="h-5 w-5 text-indigo-400" />
              Notifications
            </SheetTitle>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => markAllReadMutation.mutate()}
                className="text-xs text-white/60 hover:text-white"
                data-testid="button-mark-all-read"
              >
                <Check className="h-4 w-4 mr-1" />
                Mark all read
              </Button>
            )}
          </div>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)]">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Bell className="h-12 w-12 text-white/20 mb-4" />
              </motion.div>
              <p className="text-white/40 text-sm">No notifications yet</p>
              <p className="text-white/30 text-xs mt-1">Your activity will appear here</p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {notifications.map(notification => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkRead={(id) => markReadMutation.mutate(id)}
                  onNavigate={handleNavigate}
                />
              ))}
            </AnimatePresence>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
