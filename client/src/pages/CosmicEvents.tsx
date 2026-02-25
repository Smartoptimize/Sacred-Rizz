import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Calendar, MapPin, Star, Heart, Users, Sparkles, Filter, 
  ChevronRight, Clock, DollarSign, ExternalLink, Check, X,
  Play, Plus, Video, Globe, Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { useLocation } from "wouter";

interface CosmicEvent {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  venue: string | null;
  city: string | null;
  state: string | null;
  startDate: string | null;
  category: string | null;
  subcategory: string | null;
  priceMin: number | null;
  priceMax: number | null;
  url: string | null;
  vibeTags: string[] | null;
}

interface EventRecommendation {
  event: CosmicEvent;
  fitScore: number;
}

interface CompatibleAttendee {
  user: {
    id: string;
    username: string | null;
    profileImageUrl: string | null;
    personaNickname: string | null;
    level: number;
  };
  compatibilityScore: number;
  astroMatch: string;
  matchReason: string;
}

interface EventPreferences {
  shareEventInterest: boolean;
  showOnlyToCompatible: boolean;
  minCompatibilityScore: number;
  preferredRadius: number;
  preferredCity: string | null;
}

interface WatchEvent {
  id: number;
  roomCode: string;
  videoUrl: string;
  videoTitle: string | null;
  description: string | null;
  visibility: string | null;
  scheduledAt: string | null;
  capacity: number | null;
  rsvpCount: number | null;
  status: string | null;
  host: {
    id: string;
    username: string | null;
    profileImageUrl: string | null;
  };
  hasRsvped?: boolean;
  participants?: Array<{
    user: {
      id: string;
      username: string | null;
      profileImageUrl: string | null;
    };
  }>;
}

export default function CosmicEvents() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [selectedCity, setSelectedCity] = useState("Los Angeles");
  const [selectedEvent, setSelectedEvent] = useState<CosmicEvent | null>(null);
  const [showPreferences, setShowPreferences] = useState(false);
  const [showCreateWatchEvent, setShowCreateWatchEvent] = useState(false);
  const [selectedWatchEvent, setSelectedWatchEvent] = useState<WatchEvent | null>(null);
  
  // Watch event form state
  const [watchVideoUrl, setWatchVideoUrl] = useState("");
  const [watchTitle, setWatchTitle] = useState("");
  const [watchDescription, setWatchDescription] = useState("");
  const [watchVisibility, setWatchVisibility] = useState("public");
  const [watchScheduledAt, setWatchScheduledAt] = useState("");
  const [watchCapacity, setWatchCapacity] = useState("10");

  const { data: recommendations = [], isLoading: loadingEvents } = useQuery<EventRecommendation[]>({
    queryKey: ["/api/events/recommendations", selectedCity],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/events/recommendations?city=${encodeURIComponent(selectedCity)}`);
      return res.json();
    },
  });

  const { data: userRsvps = [] } = useQuery<{ eventId: number }[]>({
    queryKey: ["/api/events/user/rsvps"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/events/user/rsvps");
      return res.json();
    },
  });

  const { data: preferences } = useQuery<EventPreferences>({
    queryKey: ["/api/events/preferences"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/events/preferences");
      return res.json();
    },
  });

  const { data: compatibleAttendees = [] } = useQuery<CompatibleAttendee[]>({
    queryKey: ["/api/events/compatibility", selectedEvent?.id],
    enabled: !!selectedEvent,
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/events/${selectedEvent?.id}/compatibility`);
      return res.json();
    },
  });

  const rsvpMutation = useMutation({
    mutationFn: async (eventId: number) => {
      const res = await apiRequest("POST", `/api/events/${eventId}/rsvp`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events/user/rsvps"] });
    },
  });

  const removeRsvpMutation = useMutation({
    mutationFn: async (eventId: number) => {
      const res = await apiRequest("DELETE", `/api/events/${eventId}/rsvp`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events/user/rsvps"] });
    },
  });

  const updatePrefsMutation = useMutation({
    mutationFn: async (data: Partial<EventPreferences>) => {
      const res = await apiRequest("POST", "/api/events/preferences", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events/preferences"] });
    },
  });

  // Watch Together Events queries
  const { data: watchEvents = [], isLoading: loadingWatchEvents } = useQuery<WatchEvent[]>({
    queryKey: ["/api/watch/events"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/watch/events");
      return res.json();
    },
  });

  const { data: upcomingWatchEvents = [] } = useQuery<WatchEvent[]>({
    queryKey: ["/api/watch/events/upcoming"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/watch/events/upcoming");
      return res.json();
    },
  });

  const createWatchEventMutation = useMutation({
    mutationFn: async (data: {
      videoUrl: string;
      videoTitle: string;
      description: string;
      visibility: string;
      scheduledAt: string;
      capacity: number;
    }) => {
      const res = await apiRequest("POST", "/api/watch/events", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watch/events"] });
      setShowCreateWatchEvent(false);
      resetWatchEventForm();
    },
  });

  const watchRsvpMutation = useMutation({
    mutationFn: async (eventId: number) => {
      const res = await apiRequest("POST", `/api/watch/events/${eventId}/rsvp`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watch/events"] });
      queryClient.invalidateQueries({ queryKey: ["/api/watch/events/upcoming"] });
    },
  });

  const cancelWatchRsvpMutation = useMutation({
    mutationFn: async (eventId: number) => {
      const res = await apiRequest("DELETE", `/api/watch/events/${eventId}/rsvp`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watch/events"] });
      queryClient.invalidateQueries({ queryKey: ["/api/watch/events/upcoming"] });
    },
  });

  const resetWatchEventForm = () => {
    setWatchVideoUrl("");
    setWatchTitle("");
    setWatchDescription("");
    setWatchVisibility("public");
    setWatchScheduledAt("");
    setWatchCapacity("10");
  };

  const handleCreateWatchEvent = () => {
    if (!watchVideoUrl || !watchScheduledAt) return;
    createWatchEventMutation.mutate({
      videoUrl: watchVideoUrl,
      videoTitle: watchTitle || "Watch Party",
      description: watchDescription,
      visibility: watchVisibility,
      scheduledAt: watchScheduledAt,
      capacity: parseInt(watchCapacity) || 10,
    });
  };

  const isRsvped = (eventId: number) => userRsvps.some(r => r.eventId === eventId);

  const handleRsvp = (event: CosmicEvent) => {
    if (isRsvped(event.id)) {
      removeRsvpMutation.mutate(event.id);
    } else {
      rsvpMutation.mutate(event.id);
    }
  };

  const getFitScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-[#A97142]/80";
  };

  const getCompatibilityColor = (score: number) => {
    if (score >= 80) return "from-[#8B0000] to-[#8B0000]";
    if (score >= 65) return "from-[#8B0000] to-[#8B0000]";
    return "from-[#8B0000] to-[#8B0000]";
  };

  return (
    <div className="min-h-screen p-4 md:p-6 pb-24">
      <div className="max-w-6xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <div className="flex items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-[#8B0000] to-[#8B0000] flex items-center justify-center">
              <Calendar className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-[#8B0000] via-[#DC143C] to-[#CD7F32] bg-clip-text text-transparent">
              Cosmic Events
            </h1>
          </div>
          <p className="text-[#A97142]/80 max-w-xl mx-auto">
            Discover local events matched to your cosmic profile. Meet compatible souls who share your vibe.
          </p>
        </motion.div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A97142]/80" />
              <Input
                data-testid="input-city"
                placeholder="Enter city..."
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="pl-10 bg-[#120808]/5 border-white/10 w-48"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              data-testid="button-preferences"
              onClick={() => setShowPreferences(true)}
              className="border-white/20"
            >
              <Filter className="h-4 w-4 mr-2" />
              Preferences
            </Button>
          </div>

          {preferences?.shareEventInterest && (
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
              <Check className="h-3 w-3 mr-1" />
              Visible to matches
            </Badge>
          )}
        </div>

        <Tabs defaultValue="recommended" className="w-full">
          <TabsList className="bg-[#120808]/5 border border-white/10">
            <TabsTrigger value="recommended" data-testid="tab-recommended">
              <Star className="h-4 w-4 mr-2" />
              For You
            </TabsTrigger>
            <TabsTrigger value="attending" data-testid="tab-attending">
              <Heart className="h-4 w-4 mr-2" />
              Attending
            </TabsTrigger>
            <TabsTrigger value="watch" data-testid="tab-watch">
              <Video className="h-4 w-4 mr-2" />
              Watch Parties
            </TabsTrigger>
          </TabsList>

          <TabsContent value="recommended" className="mt-6">
            {loadingEvents ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <Card key={i} className="bg-[#120808]/5 border-white/10 animate-pulse">
                    <div className="h-48 bg-[#120808]/10 rounded-t-lg" />
                    <CardContent className="p-4 space-y-3">
                      <div className="h-6 bg-[#120808]/10 rounded w-3/4" />
                      <div className="h-4 bg-[#120808]/10 rounded w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {recommendations.map(({ event, fitScore }, index) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card
                        data-testid={`card-event-${event.id}`}
                        className="bg-[#120808]/5 border-white/10 overflow-hidden hover:border-[#8B0000]/50 transition-all cursor-pointer group"
                        onClick={() => setSelectedEvent(event)}
                      >
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={event.imageUrl || "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800"}
                            alt={event.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                          
                          <div className="absolute top-3 right-3 flex items-center gap-2">
                            <Badge className={`bg-black/50 backdrop-blur-sm ${getFitScoreColor(fitScore)}`}>
                              <Sparkles className="h-3 w-3 mr-1" />
                              {fitScore}% Match
                            </Badge>
                          </div>

                          <div className="absolute bottom-3 left-3 right-3">
                            <h3 className="text-lg font-semibold text-white line-clamp-2">{event.name}</h3>
                          </div>
                        </div>

                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-center gap-2 text-sm text-[#A97142]/80">
                            <MapPin className="h-4 w-4" />
                            <span>{event.venue || "Venue TBA"} • {event.city}</span>
                          </div>

                          {event.startDate && (
                            <div className="flex items-center gap-2 text-sm text-[#A97142]/80">
                              <Clock className="h-4 w-4" />
                              <span>{format(new Date(event.startDate), "MMM d, yyyy 'at' h:mm a")}</span>
                            </div>
                          )}

                          <div className="flex items-center justify-between">
                            <div className="flex flex-wrap gap-1">
                              {event.vibeTags?.slice(0, 2).map(tag => (
                                <Badge key={tag} variant="outline" className="text-xs border-white/20">
                                  {tag}
                                </Badge>
                              ))}
                            </div>

                            {event.priceMin !== null && (
                              <div className="flex items-center text-sm text-[#A97142]/80">
                                <DollarSign className="h-3 w-3" />
                                <span>{event.priceMin}{event.priceMax && event.priceMax !== event.priceMin ? `-${event.priceMax}` : ""}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 pt-2">
                            <Button
                              data-testid={`button-rsvp-${event.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRsvp(event);
                              }}
                              variant={isRsvped(event.id) ? "default" : "outline"}
                              size="sm"
                              className={isRsvped(event.id) 
                                ? "bg-[#8B0000] hover:bg-[#4A0404] flex-1" 
                                : "border-[#8B0000]/50 text-[#8B0000] hover:bg-[#8B0000]/10 flex-1"
                              }
                            >
                              {isRsvped(event.id) ? (
                                <>
                                  <Check className="h-4 w-4 mr-1" />
                                  Going
                                </>
                              ) : (
                                <>
                                  <Heart className="h-4 w-4 mr-1" />
                                  I'm Interested
                                </>
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEvent(event);
                              }}
                            >
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </TabsContent>

          <TabsContent value="attending" className="mt-6">
            {userRsvps.length === 0 ? (
              <div className="text-center py-12">
                <Heart className="h-12 w-12 mx-auto text-[#A97142]/50 mb-4" />
                <h3 className="text-lg font-medium text-[#A97142]/80">No events yet</h3>
                <p className="text-[#A97142]/60">Find events that match your cosmic vibe and RSVP</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations
                  .filter(r => isRsvped(r.event.id))
                  .map(({ event, fitScore }) => (
                    <Card
                      key={event.id}
                      data-testid={`card-attending-${event.id}`}
                      className="bg-[#120808]/5 border-[#8B0000]/30 overflow-hidden"
                    >
                      <div className="relative h-32 overflow-hidden">
                        <img
                          src={event.imageUrl || "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800"}
                          alt={event.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                        <Badge className="absolute top-2 right-2 bg-[#8B0000]">
                          <Check className="h-3 w-3 mr-1" />
                          Going
                        </Badge>
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold line-clamp-1">{event.name}</h3>
                        <p className="text-sm text-[#A97142]/80">{event.startDate && format(new Date(event.startDate), "MMM d")}</p>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="mt-2 w-full"
                          onClick={() => setSelectedEvent(event)}
                        >
                          View Compatible Matches
                          <Users className="h-4 w-4 ml-2" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="watch" className="mt-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-white">Watch Together Events</h2>
              <Button
                data-testid="button-create-watch-event"
                onClick={() => setShowCreateWatchEvent(true)}
                className="bg-gradient-to-r from-[#8B0000] to-[#DC143C]"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Watch Party
              </Button>
            </div>
            
            {upcomingWatchEvents.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-medium text-[#DC143C] mb-4">Your Upcoming Watch Parties</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {upcomingWatchEvents.map((event) => (
                    <Card
                      key={event.id}
                      data-testid={`card-upcoming-watch-${event.id}`}
                      className="bg-[#8B0000]/10 border-[#8B0000]/30 overflow-hidden"
                    >
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-center gap-2">
                          <Play className="h-5 w-5 text-[#DC143C]" />
                          <h4 className="font-semibold text-white line-clamp-1">
                            {event.videoTitle || "Watch Party"}
                          </h4>
                        </div>
                        {event.scheduledAt && (
                          <div className="flex items-center gap-2 text-sm text-[#A97142]/80">
                            <Clock className="h-4 w-4" />
                            {format(new Date(event.scheduledAt), "MMM d, h:mm a")}
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-sm text-[#A97142]/80">
                          <Users className="h-4 w-4" />
                          {event.rsvpCount || 0}/{event.capacity || 10} attending
                        </div>
                        <Button
                          size="sm"
                          onClick={() => setLocation(`/watch?code=${event.roomCode}`)}
                          className="w-full bg-[#6B0000] hover:bg-[#4A0404]"
                        >
                          Join Room
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
            
            <h3 className="text-lg font-medium text-[#A97142] mb-4">Public Watch Parties</h3>
            {loadingWatchEvents ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="bg-[#120808]/5 border-white/10 animate-pulse">
                    <CardContent className="p-4 space-y-3">
                      <div className="h-6 bg-[#120808]/10 rounded w-3/4" />
                      <div className="h-4 bg-[#120808]/10 rounded w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : watchEvents.length === 0 ? (
              <div className="text-center py-12">
                <Video className="h-12 w-12 mx-auto text-[#A97142]/50 mb-4" />
                <h3 className="text-lg font-medium text-[#A97142]/80">No watch parties yet</h3>
                <p className="text-[#A97142]/60 mb-4">Be the first to create a watch party!</p>
                <Button
                  onClick={() => setShowCreateWatchEvent(true)}
                  className="bg-gradient-to-r from-[#8B0000] to-[#DC143C]"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Watch Party
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {watchEvents.map((event, index) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card
                      data-testid={`card-watch-event-${event.id}`}
                      className="bg-[#120808]/5 border-white/10 overflow-hidden hover:border-[#8B0000]/50 transition-all"
                    >
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
                              <Play className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-white line-clamp-1">
                                {event.videoTitle || "Watch Party"}
                              </h4>
                              <p className="text-xs text-[#A97142]/80">
                                by {event.host?.username || "Anonymous"}
                              </p>
                            </div>
                          </div>
                          <Badge className={event.visibility === "public" 
                            ? "bg-green-500/20 text-green-400" 
                            : "bg-[#0A0505]0/20 text-[#A97142]/80"
                          }>
                            {event.visibility === "public" ? (
                              <><Globe className="h-3 w-3 mr-1" /> Public</>
                            ) : (
                              <><Lock className="h-3 w-3 mr-1" /> Private</>
                            )}
                          </Badge>
                        </div>
                        
                        {event.description && (
                          <p className="text-sm text-[#A97142]/80 line-clamp-2">{event.description}</p>
                        )}
                        
                        <div className="flex items-center gap-4 text-sm text-[#A97142]/80">
                          {event.scheduledAt && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {format(new Date(event.scheduledAt), "MMM d, h:mm a")}
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {event.rsvpCount || 0}/{event.capacity || 10}
                          </div>
                        </div>
                        
                        <div className="flex gap-2 pt-2">
                          {event.hasRsvped ? (
                            <>
                              <Button
                                size="sm"
                                onClick={() => setLocation(`/watch?code=${event.roomCode}`)}
                                className="flex-1 bg-[#6B0000] hover:bg-[#4A0404]"
                              >
                                Join Room
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => cancelWatchRsvpMutation.mutate(event.id)}
                                className="border-[#8B0000]/50 text-[#DC143C] hover:bg-[#8B0000]/10"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </>
                          ) : (
                            <Button
                              data-testid={`button-rsvp-watch-${event.id}`}
                              size="sm"
                              onClick={() => watchRsvpMutation.mutate(event.id)}
                              className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C]"
                              disabled={(event.capacity && event.rsvpCount && event.rsvpCount >= event.capacity) || false}
                            >
                              {event.capacity && event.rsvpCount && event.rsvpCount >= event.capacity ? (
                                "Full"
                              ) : (
                                <>
                                  <Heart className="h-4 w-4 mr-1" />
                                  RSVP
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Create Watch Event Dialog */}
      <Dialog open={showCreateWatchEvent} onOpenChange={setShowCreateWatchEvent}>
        <DialogContent className="bg-[#1a1625] border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white">Create Watch Party</DialogTitle>
            <DialogDescription>
              Schedule a watch party event for others to join
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-[#A97142]/80 mb-1 block">YouTube Video URL</label>
              <Input
                data-testid="input-watch-video-url"
                placeholder="https://youtube.com/watch?v=..."
                value={watchVideoUrl}
                onChange={(e) => setWatchVideoUrl(e.target.value)}
                className="bg-[#120808]/10 border-white/20 text-white"
              />
            </div>
            <div>
              <label className="text-sm text-[#A97142]/80 mb-1 block">Event Title</label>
              <Input
                data-testid="input-watch-title"
                placeholder="Movie Night, Documentary Club, etc."
                value={watchTitle}
                onChange={(e) => setWatchTitle(e.target.value)}
                className="bg-[#120808]/10 border-white/20 text-white"
              />
            </div>
            <div>
              <label className="text-sm text-[#A97142]/80 mb-1 block">Description (optional)</label>
              <Textarea
                data-testid="input-watch-description"
                placeholder="What's this watch party about?"
                value={watchDescription}
                onChange={(e) => setWatchDescription(e.target.value)}
                className="bg-[#120808]/10 border-white/20 text-white"
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-[#A97142]/80 mb-1 block">Visibility</label>
                <Select value={watchVisibility} onValueChange={setWatchVisibility}>
                  <SelectTrigger className="bg-[#120808]/10 border-white/20 text-white" data-testid="select-watch-visibility">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-[#A97142]/80 mb-1 block">Max Capacity</label>
                <Input
                  data-testid="input-watch-capacity"
                  type="number"
                  min="2"
                  max="50"
                  value={watchCapacity}
                  onChange={(e) => setWatchCapacity(e.target.value)}
                  className="bg-[#120808]/10 border-white/20 text-white"
                />
              </div>
            </div>
            <div>
              <label className="text-sm text-[#A97142]/80 mb-1 block">Scheduled Time</label>
              <Input
                data-testid="input-watch-scheduled-at"
                type="datetime-local"
                value={watchScheduledAt}
                onChange={(e) => setWatchScheduledAt(e.target.value)}
                className="bg-[#120808]/10 border-white/20 text-white"
              />
            </div>
            <Button
              data-testid="button-submit-watch-event"
              onClick={handleCreateWatchEvent}
              disabled={!watchVideoUrl || !watchScheduledAt || createWatchEventMutation.isPending}
              className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C]"
            >
              {createWatchEventMutation.isPending ? "Creating..." : "Create Watch Party"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
        <DialogContent className="bg-[#1a1625] border-white/10 max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedEvent && (
            <>
              <div className="relative h-48 -mx-6 -mt-6 mb-4 overflow-hidden rounded-t-lg">
                <img
                  src={selectedEvent.imageUrl || "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800"}
                  alt={selectedEvent.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a1625] via-transparent to-transparent" />
              </div>

              <DialogHeader>
                <DialogTitle className="text-2xl">{selectedEvent.name}</DialogTitle>
                <DialogDescription className="text-[#A97142]/80">
                  {selectedEvent.venue} • {selectedEvent.city}, {selectedEvent.state}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                <div className="flex flex-wrap gap-3">
                  {selectedEvent.startDate && (
                    <Badge variant="outline" className="border-white/20">
                      <Calendar className="h-3 w-3 mr-1" />
                      {format(new Date(selectedEvent.startDate), "EEEE, MMM d 'at' h:mm a")}
                    </Badge>
                  )}
                  {selectedEvent.category && (
                    <Badge variant="outline" className="border-white/20">
                      {selectedEvent.category}
                    </Badge>
                  )}
                </div>

                {selectedEvent.description && (
                  <p className="text-[#A97142]">{selectedEvent.description}</p>
                )}

                <div className="flex items-center gap-3">
                  <Button
                    data-testid={`button-rsvp-modal-${selectedEvent.id}`}
                    onClick={() => handleRsvp(selectedEvent)}
                    className={isRsvped(selectedEvent.id)
                      ? "bg-[#8B0000] hover:bg-[#4A0404]"
                      : "bg-[#120808]/10 hover:bg-[#120808]/20"
                    }
                  >
                    {isRsvped(selectedEvent.id) ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        I'm Going!
                      </>
                    ) : (
                      <>
                        <Heart className="h-4 w-4 mr-2" />
                        I'm Interested
                      </>
                    )}
                  </Button>

                  {selectedEvent.url && (
                    <Button variant="outline" asChild className="border-white/20">
                      <a href={selectedEvent.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Get Tickets
                      </a>
                    </Button>
                  )}
                </div>

                {isRsvped(selectedEvent.id) && (
                  <div className="border-t border-white/10 pt-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Users className="h-5 w-5 text-[#8B0000]" />
                      <h3 className="text-lg font-semibold">Compatible Matches Going</h3>
                    </div>

                    {!preferences?.shareEventInterest ? (
                      <div className="bg-[#120808]/5 rounded-lg p-4 text-center">
                        <p className="text-[#A97142]/80 mb-3">Enable event visibility to see compatible matches</p>
                        <Button
                          size="sm"
                          onClick={() => updatePrefsMutation.mutate({ shareEventInterest: true })}
                          className="bg-[#8B0000] hover:bg-[#4A0404]"
                        >
                          Enable Visibility
                        </Button>
                      </div>
                    ) : compatibleAttendees.length === 0 ? (
                      <div className="bg-[#120808]/5 rounded-lg p-4 text-center">
                        <p className="text-[#A97142]/80">No visible matches yet. Be the first to RSVP!</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {compatibleAttendees.map((match) => (
                          <motion.div
                            key={match.user.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-4 p-3 bg-[#120808]/5 rounded-lg hover:bg-[#120808]/10 transition-colors"
                          >
                            <Avatar className="h-12 w-12 border-2 border-[#8B0000]/50">
                              <AvatarImage src={match.user.profileImageUrl || undefined} />
                              <AvatarFallback className="bg-gradient-to-br from-[#8B0000] to-[#8B0000]">
                                {(match.user.username?.[0] || "?").toUpperCase()}
                              </AvatarFallback>
                            </Avatar>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-medium truncate">
                                  {match.user.personaNickname || match.user.username || "Cosmic Soul"}
                                </span>
                                <Badge className={`bg-gradient-to-r ${getCompatibilityColor(match.compatibilityScore)} text-white text-xs`}>
                                  {match.compatibilityScore}%
                                </Badge>
                              </div>
                              <p className="text-sm text-[#A97142]/80 truncate">{match.astroMatch}</p>
                              <p className="text-xs text-[#8B0000]">{match.matchReason}</p>
                            </div>

                            <Sparkles className="h-5 w-5 text-[#8B0000] flex-shrink-0" />
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showPreferences} onOpenChange={setShowPreferences}>
        <DialogContent className="bg-[#1a1625] border-white/10">
          <DialogHeader>
            <DialogTitle>Event Preferences</DialogTitle>
            <DialogDescription>
              Control your visibility and matching preferences
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Share Event Interest</p>
                <p className="text-sm text-[#A97142]/80">Let compatible users see you're attending events</p>
              </div>
              <Switch
                data-testid="switch-share-interest"
                checked={preferences?.shareEventInterest || false}
                onCheckedChange={(checked) => updatePrefsMutation.mutate({ shareEventInterest: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Show Only Compatible</p>
                <p className="text-sm text-[#A97142]/80">Filter matches by minimum compatibility score</p>
              </div>
              <Switch
                data-testid="switch-only-compatible"
                checked={preferences?.showOnlyToCompatible ?? true}
                onCheckedChange={(checked) => updatePrefsMutation.mutate({ showOnlyToCompatible: checked })}
              />
            </div>

            <div>
              <label className="block font-medium mb-2">Minimum Compatibility</label>
              <Input
                type="number"
                data-testid="input-min-score"
                value={preferences?.minCompatibilityScore || 60}
                onChange={(e) => updatePrefsMutation.mutate({ minCompatibilityScore: parseInt(e.target.value) })}
                min={0}
                max={100}
                className="bg-[#120808]/5 border-white/10 w-32"
              />
            </div>

            <div>
              <label className="block font-medium mb-2">Preferred City</label>
              <Input
                data-testid="input-preferred-city"
                value={preferences?.preferredCity || ""}
                onChange={(e) => updatePrefsMutation.mutate({ preferredCity: e.target.value })}
                placeholder="e.g., Los Angeles"
                className="bg-[#120808]/5 border-white/10"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
