import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Zap, Sparkles, Flame, Shield, Target, Crown, Star, Check, Package, 
  ShoppingBag, Wand2, Eye, EyeOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

interface PowerUp {
  id: number;
  name: string;
  description: string;
  effect: string;
  duration: number;
  cost: number;
  rarity: string;
  icon: string;
}

interface UserPowerUp {
  powerUpId: number;
  quantity: number;
  lastUsed?: string;
  powerUp: PowerUp;
}

interface Aura {
  id: number;
  name: string;
  description: string;
  effect: string;
  color: string;
  cost: number;
  rarity: string;
}

interface UserAura {
  auraId: number;
  isEquipped: boolean;
  aura: Aura;
}

const rarityColors: Record<string, string> = {
  common: "from-gray-400 to-gray-600",
  uncommon: "from-green-400 to-emerald-600",
  rare: "from-blue-400 to-indigo-600",
  epic: "from-purple-400 to-violet-600",
  legendary: "from-amber-400 via-orange-500 to-red-500",
  mythic: "from-indigo-500 via-indigo-400 to-amber-400",
};

const rarityBadgeColors: Record<string, string> = {
  common: "bg-gray-500/20 text-gray-300 border-gray-500/30",
  uncommon: "bg-green-500/20 text-green-300 border-green-500/30",
  rare: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  epic: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  legendary: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  mythic: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
};

const powerUpIcons: Record<string, React.ReactNode> = {
  "2x_xp": <Zap className="w-6 h-6" />,
  "score_boost": <Target className="w-6 h-6" />,
  "streak_shield": <Shield className="w-6 h-6" />,
  "charm_amplifier": <Sparkles className="w-6 h-6" />,
  "confidence_fire": <Flame className="w-6 h-6" />,
  "default": <Star className="w-6 h-6" />,
};

function PowerUpCard({ 
  powerUp, 
  owned, 
  onPurchase, 
  onUse,
  isPurchasing,
  isUsing,
  userAp 
}: { 
  powerUp: PowerUp; 
  owned?: UserPowerUp;
  onPurchase: () => void;
  onUse: () => void;
  isPurchasing: boolean;
  isUsing: boolean;
  userAp: number;
}) {
  const canAfford = userAp >= powerUp.cost;
  const quantity = owned?.quantity || 0;
  const gradient = rarityColors[powerUp.rarity] || rarityColors.common;
  const icon = powerUpIcons[powerUp.icon] || powerUpIcons.default;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="relative"
    >
      <Card className="bg-black/20 border-white/10 overflow-hidden">
        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient}`} />
        
        <CardContent className="p-5">
          <div className="flex items-start gap-4 mb-4">
            <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} text-white`}>
              {icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold truncate">{powerUp.name}</h3>
                <Badge className={`text-xs ${rarityBadgeColors[powerUp.rarity]}`}>
                  {powerUp.rarity}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">{powerUp.description}</p>
            </div>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
            <span className="flex items-center gap-1">
              <Zap className="w-4 h-4 text-yellow-500" />
              {powerUp.cost} AP
            </span>
            {powerUp.duration > 0 && (
              <span>{powerUp.duration} min duration</span>
            )}
          </div>

          <div className="flex gap-2">
            {quantity > 0 ? (
              <>
                <Button
                  onClick={onUse}
                  disabled={isUsing}
                  className={`flex-1 bg-gradient-to-r ${gradient} text-white border-0`}
                  data-testid={`button-use-powerup-${powerUp.id}`}
                >
                  <Wand2 className="w-4 h-4 mr-2" />
                  {isUsing ? "Using..." : `Use (${quantity})`}
                </Button>
                <Button
                  onClick={onPurchase}
                  disabled={isPurchasing || !canAfford}
                  variant="outline"
                  className="border-white/20"
                  data-testid={`button-buy-more-powerup-${powerUp.id}`}
                >
                  <ShoppingBag className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <Button
                onClick={onPurchase}
                disabled={isPurchasing || !canAfford}
                className={`w-full ${canAfford ? `bg-gradient-to-r ${gradient}` : "bg-gray-600"} text-white border-0`}
                data-testid={`button-buy-powerup-${powerUp.id}`}
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                {isPurchasing ? "Buying..." : canAfford ? "Purchase" : "Not enough AP"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function AuraCard({ 
  aura, 
  owned,
  isEquipped,
  onPurchase, 
  onEquip,
  onUnequip,
  isPurchasing,
  isEquipping,
  userAp 
}: { 
  aura: Aura; 
  owned: boolean;
  isEquipped: boolean;
  onPurchase: () => void;
  onEquip: () => void;
  onUnequip: () => void;
  isPurchasing: boolean;
  isEquipping: boolean;
  userAp: number;
}) {
  const canAfford = userAp >= aura.cost;
  const gradient = rarityColors[aura.rarity] || rarityColors.common;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="relative"
    >
      <Card className={`bg-black/20 border-white/10 overflow-hidden ${isEquipped ? "ring-2 ring-amber-500" : ""}`}>
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-10`} />
        
        {isEquipped && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30">
              <Check className="w-3 h-3 mr-1" />
              Equipped
            </Badge>
          </div>
        )}
        
        <CardContent className="relative p-5">
          <div className="flex items-center gap-4 mb-4">
            <div 
              className={`w-16 h-16 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center`}
              style={{ boxShadow: `0 0 30px ${aura.color || "rgba(255,100,100,0.5)"}` }}
            >
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold truncate">{aura.name}</h3>
                <Badge className={`text-xs ${rarityBadgeColors[aura.rarity]}`}>
                  {aura.rarity}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">{aura.description}</p>
            </div>
          </div>

          {aura.effect && (
            <p className="text-xs text-purple-400 mb-4 italic">
              Effect: {aura.effect}
            </p>
          )}

          <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4 text-indigo-500" />
              {aura.cost} AP
            </span>
          </div>

          <div className="flex gap-2">
            {owned ? (
              isEquipped ? (
                <Button
                  onClick={onUnequip}
                  disabled={isEquipping}
                  variant="outline"
                  className="w-full border-amber-500/50 text-amber-400"
                  data-testid={`button-unequip-aura-${aura.id}`}
                >
                  <EyeOff className="w-4 h-4 mr-2" />
                  {isEquipping ? "..." : "Unequip"}
                </Button>
              ) : (
                <Button
                  onClick={onEquip}
                  disabled={isEquipping}
                  className={`w-full bg-gradient-to-r ${gradient} text-white border-0`}
                  data-testid={`button-equip-aura-${aura.id}`}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  {isEquipping ? "..." : "Equip Aura"}
                </Button>
              )
            ) : (
              <Button
                onClick={onPurchase}
                disabled={isPurchasing || !canAfford}
                className={`w-full ${canAfford ? `bg-gradient-to-r ${gradient}` : "bg-gray-600"} text-white border-0`}
                data-testid={`button-buy-aura-${aura.id}`}
              >
                <Crown className="w-4 h-4 mr-2" />
                {isPurchasing ? "Buying..." : canAfford ? "Purchase" : "Not enough AP"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function PowerUps() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("power-ups");

  const { data: powerUps = [] } = useQuery<PowerUp[]>({
    queryKey: ["/api/power-ups"],
  });

  const { data: userPowerUps = [] } = useQuery<UserPowerUp[]>({
    queryKey: ["/api/user/power-ups"],
    enabled: !!user,
  });

  const { data: auras = [] } = useQuery<Aura[]>({
    queryKey: ["/api/auras"],
  });

  const { data: userAuras = [] } = useQuery<UserAura[]>({
    queryKey: ["/api/user/auras"],
    enabled: !!user,
  });

  const purchasePowerUpMutation = useMutation({
    mutationFn: async (powerUpId: number) => {
      return apiRequest("POST", `/api/power-ups/${powerUpId}/purchase`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/power-ups"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast.success("Power-up purchased!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to purchase power-up");
    },
  });

  const usePowerUpMutation = useMutation({
    mutationFn: async (powerUpId: number) => {
      return apiRequest("POST", `/api/power-ups/${powerUpId}/use`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/power-ups"] });
      toast.success("Power-up activated!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to use power-up");
    },
  });

  const purchaseAuraMutation = useMutation({
    mutationFn: async (auraId: number) => {
      return apiRequest("POST", `/api/auras/${auraId}/purchase`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/auras"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast.success("Aura purchased!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to purchase aura");
    },
  });

  const equipAuraMutation = useMutation({
    mutationFn: async (auraId: number) => {
      return apiRequest("POST", `/api/auras/${auraId}/equip`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/auras"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast.success("Aura equipped!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to equip aura");
    },
  });

  const unequipAuraMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/auras/unequip");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/auras"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast.success("Aura unequipped");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to unequip aura");
    },
  });

  const userAp = user?.ap || 0;
  const ownedPowerUpMap = new Map(userPowerUps.map(up => [up.powerUpId, up]));
  const ownedAuraIds = new Set(userAuras.map(ua => ua.auraId));
  const equippedAuraId = userAuras.find(ua => ua.isEquipped)?.auraId;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-black/50 py-6 px-4 md:px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center mb-8">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-500 via-indigo-500 to-amber-500 bg-clip-text text-transparent"
          >
            Power-Ups & Auras
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground mt-2"
          >
            Boost your sessions and show off your style
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-full border border-amber-500/30"
          >
            <Star className="w-5 h-5 text-amber-400" />
            <span className="font-semibold text-amber-300">{userAp} AP Available</span>
          </motion.div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto bg-black/20 border border-white/10">
            <TabsTrigger value="power-ups" className="flex items-center gap-2" data-testid="tab-powerups">
              <Zap className="w-4 h-4" />
              Power-Ups
            </TabsTrigger>
            <TabsTrigger value="auras" className="flex items-center gap-2" data-testid="tab-auras">
              <Sparkles className="w-4 h-4" />
              Auras
            </TabsTrigger>
          </TabsList>

          <AnimatePresence mode="wait">
            <TabsContent value="power-ups" className="mt-6">
              {powerUps.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {powerUps.map((powerUp) => (
                    <PowerUpCard
                      key={powerUp.id}
                      powerUp={powerUp}
                      owned={ownedPowerUpMap.get(powerUp.id)}
                      onPurchase={() => purchasePowerUpMutation.mutate(powerUp.id)}
                      onUse={() => usePowerUpMutation.mutate(powerUp.id)}
                      isPurchasing={purchasePowerUpMutation.isPending}
                      isUsing={usePowerUpMutation.isPending}
                      userAp={userAp}
                    />
                  ))}
                </div>
              ) : (
                <Card className="bg-black/20 border-white/10">
                  <CardContent className="p-12 text-center">
                    <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-medium mb-2">No Power-Ups Available</h3>
                    <p className="text-muted-foreground">
                      Power-ups will appear here once they're added.
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="auras" className="mt-6">
              {auras.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {auras.map((aura) => (
                    <AuraCard
                      key={aura.id}
                      aura={aura}
                      owned={ownedAuraIds.has(aura.id)}
                      isEquipped={equippedAuraId === aura.id}
                      onPurchase={() => purchaseAuraMutation.mutate(aura.id)}
                      onEquip={() => equipAuraMutation.mutate(aura.id)}
                      onUnequip={() => unequipAuraMutation.mutate()}
                      isPurchasing={purchaseAuraMutation.isPending}
                      isEquipping={equipAuraMutation.isPending || unequipAuraMutation.isPending}
                      userAp={userAp}
                    />
                  ))}
                </div>
              ) : (
                <Card className="bg-black/20 border-white/10">
                  <CardContent className="p-12 text-center">
                    <Sparkles className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-medium mb-2">No Auras Available</h3>
                    <p className="text-muted-foreground">
                      Auras will appear here once they're added.
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </AnimatePresence>
        </Tabs>
      </div>
    </div>
  );
}
