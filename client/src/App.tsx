import { Switch, Route } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { CallProvider } from "@/context/CallContext";
import ShellLayout from "./layout/ShellLayout";
import Landing from "./pages/Landing";
import Home from "./pages/Home";
import RizzScore from "./pages/RizzScore";
import Profile from "./pages/Profile";
import Achievements from "./pages/Achievements";
import Premium from "./pages/Premium";
import AdminDashboard from "./pages/AdminDashboard";
import Onboarding from "./pages/Onboarding";
import SaphiraOnboarding from "./pages/SaphiraOnboarding";
import JourneyPersonality from "./pages/JourneyPersonality";
import JourneyPractice from "./pages/JourneyPractice";
import JourneyHub from "./pages/JourneyHub";
import ProfileReveal from "./pages/ProfileReveal";
import SessionReplay from "./pages/SessionReplay";
import Leaderboard from "./pages/Leaderboard";
import Feed from "./pages/Feed";
import Clubs from "./pages/Clubs";
import Challenges from "./pages/Challenges";
import Gamification from "./pages/Gamification";
import Settings from "./pages/Settings";
import TextMuse from "./pages/TextMuse";
import DateEvaluator from "./pages/DateEvaluator";
import CoachPortal from "./pages/CoachPortal";
import CosmicIdentity from "./pages/CosmicIdentity";
import CosmicEvents from "./pages/CosmicEvents";
import Discover from "./pages/Discover";
import Messages from "./pages/Messages";
import Arena from "./pages/Arena";
import WeeklyChallenges from "./pages/WeeklyChallenges";
import PowerUps from "./pages/PowerUps";
import Moments from "./pages/Moments";
import Mentorship from "./pages/Mentorship";
import SpeedDates from "./pages/SpeedDates";
import TarotReading from "./pages/TarotReading";
import Divination from "./pages/Divination";
import Spiritual from "./pages/Spiritual";
import Pricing from "./pages/Pricing";
import Course from "./pages/Course";
import WatchTogether from "./pages/WatchTogether";
import SaphiraCoach from "./pages/SaphiraCoach";
import WatchPartyPrep from "./pages/WatchPartyPractice";
import GroupEventPrep from "./pages/GroupEventPrep";
import GroupEvent from "./pages/GroupEvent";
import DatePrep from "./pages/DatePrep";
import RealDate from "./pages/RealDate";
import CompatibilityResults from "./pages/CompatibilityResults";
import NotFound from "./pages/not-found";
import InstallPrompt from "./components/InstallPrompt";

function AuthenticatedRoutes() {
  return (
    <ShellLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/score" component={RizzScore} />
        <Route path="/profile" component={Profile} />
        <Route path="/profile/:userId" component={Profile} />
        <Route path="/achievements" component={Achievements} />
        <Route path="/premium" component={Premium} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/onboarding" component={Onboarding} />
        <Route path="/journey" component={JourneyHub} />
        <Route path="/journey/welcome" component={SaphiraOnboarding} />
        <Route path="/journey/personality" component={JourneyPersonality} />
        <Route path="/journey/practice" component={JourneyPractice} />
        <Route path="/journey/reveal" component={ProfileReveal} />
        <Route path="/journey/watch-prep" component={WatchPartyPrep} />
        <Route path="/journey/group-event-prep" component={GroupEventPrep} />
        <Route path="/journey/group-event" component={GroupEvent} />
        <Route path="/journey/date-prep" component={DatePrep} />
        <Route path="/journey/real-date" component={RealDate} />
        <Route path="/replay" component={SessionReplay} />
        <Route path="/leaderboard" component={Leaderboard} />
        <Route path="/feed" component={Feed} />
        <Route path="/clubs" component={Clubs} />
        <Route path="/challenges" component={Challenges} />
        <Route path="/gamification" component={Gamification} />
        <Route path="/settings" component={Settings} />
        <Route path="/premium/text-muse" component={TextMuse} />
        <Route path="/premium/saphira-coach" component={SaphiraCoach} />
        <Route path="/premium/date-evaluator" component={DateEvaluator} />
        <Route path="/coach" component={CoachPortal} />
        <Route path="/coach/join/:token" component={CoachPortal} />
        <Route path="/cosmic-identity" component={CosmicIdentity} />
        <Route path="/cosmic-events" component={CosmicEvents} />
        <Route path="/discover" component={Discover} />
        <Route path="/compatibility/:userId" component={CompatibilityResults} />
        <Route path="/messages" component={Messages} />
        <Route path="/arena" component={Arena} />
        <Route path="/weekly-challenges" component={WeeklyChallenges} />
        <Route path="/power-ups" component={PowerUps} />
        <Route path="/moments" component={Moments} />
        <Route path="/mentorship" component={Mentorship} />
        <Route path="/speed-dates" component={SpeedDates} />
        <Route path="/tarot" component={TarotReading} />
        <Route path="/divination" component={Divination} />
        <Route path="/spiritual" component={Spiritual} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/course" component={Course} />
        <Route path="/watch" component={WatchTogether} />
        <Route component={NotFound} />
      </Switch>
    </ShellLayout>
  );
}

function PublicRoutes() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/leaderboard">
        <ShellLayout><Leaderboard /></ShellLayout>
      </Route>
      <Route path="/feed">
        <ShellLayout><Feed /></ShellLayout>
      </Route>
      <Route path="/clubs">
        <ShellLayout><Clubs /></ShellLayout>
      </Route>
      <Route path="/profile/:userId">
        <ShellLayout><Profile /></ShellLayout>
      </Route>
      <Route component={Landing} />
    </Switch>
  );
}

export default function App() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0B0714] via-[#151320] to-[#0B0714] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#6366F1] border-t-transparent rounded-full animate-spin" />
          <p className="text-[#6366F1] animate-pulse">Awakening your rizz...</p>
        </div>
      </div>
    );
  }

  return (
    <CallProvider>
      {isAuthenticated ? <AuthenticatedRoutes /> : <PublicRoutes />}
      <InstallPrompt />
    </CallProvider>
  );
}
