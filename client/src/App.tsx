import React from "react";
import { Switch, Route } from "wouter";
import ShellLayout from "./layout/ShellLayout";
import Home from "./pages/Home";
import RizzScore from "./pages/RizzScore";
import Profile from "./pages/Profile";
import Achievements from "./pages/Achievements";
import Premium from "./pages/Premium";
import AdminDashboard from "./pages/AdminDashboard";
import Onboarding from "./pages/Onboarding";
import SessionReplay from "./pages/SessionReplay";
import NotFound from "./pages/not-found";
import MicPermissionModal from "./components/MicPermissionModal";

export default function App() {
  return (
    <ShellLayout>
      <MicPermissionModal />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/score" component={RizzScore} />
        <Route path="/profile" component={Profile} />
        <Route path="/achievements" component={Achievements} />
        <Route path="/premium" component={Premium} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/onboarding" component={Onboarding} />
        <Route path="/replay" component={SessionReplay} />
        <Route component={NotFound} />
      </Switch>
    </ShellLayout>
  );
}
