import React from "react";
import { Switch, Route } from "wouter";
import ShellLayout from "./layout/ShellLayout";
import Home from "./pages/Home";
import RizzScore from "./pages/RizzScore";
import Profile from "./pages/Profile";
import Achievements from "./pages/Achievements";
import Premium from "./pages/Premium";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/not-found";

export default function App() {
  return (
    <ShellLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/score" component={RizzScore} />
        <Route path="/profile" component={Profile} />
        <Route path="/achievements" component={Achievements} />
        <Route path="/premium" component={Premium} />
        <Route path="/admin" component={AdminDashboard} />
        <Route component={NotFound} />
      </Switch>
    </ShellLayout>
  );
}
