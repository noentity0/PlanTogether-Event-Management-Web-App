import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Sparkles } from "lucide-react";

import EventCard from "../components/EventCard";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventContext";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Skeleton from "../components/ui/Skeleton";

function HomePage() {
  const { isAuthenticated } = useAuth();
  const { events, eventsLoading, fetchEvents } = useEvents();
  useEffect(() => { fetchEvents({ search: "", category: "All", includePast: false }); }, []);

  return (
    <div className="space-y-10">
      <section className="grid gap-8 rounded-xl border border-border bg-card p-6 shadow-sm sm:p-9 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div><p className="inline-flex items-center gap-2 text-sm font-medium text-primary"><Sparkles size={16} />Make time for what brings us together</p><h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight text-foreground sm:text-5xl">Good things happen when we gather.</h1><p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">Discover local moments, meet your people, and host something worth remembering.</p><div className="mt-6 flex flex-wrap gap-3"><Button as={Link} to="/explore" size="lg">Explore events<ArrowRight size={16} /></Button><Button as={Link} to={isAuthenticated ? "/create" : "/register"} variant="secondary" size="lg">{isAuthenticated ? "Host an event" : "Get started"}</Button></div></div>
        <Card className="hidden min-h-52 items-center justify-center bg-primary/5 p-8 lg:flex"><div className="text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary"><CalendarDays size={25} /></span><p className="mt-4 text-lg font-semibold text-foreground">Find your next favorite thing</p><p className="mt-1 text-sm text-muted-foreground">A little discovery can make the week.</p></div></Card>
      </section>
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4"><div><p className="text-sm font-medium text-primary">On the calendar</p><h2 className="mt-1 text-2xl font-bold text-foreground">Upcoming events</h2></div><Button as={Link} to="/explore" variant="ghost" size="sm">View all<ArrowRight size={15} /></Button></div>
        {eventsLoading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5">{[0, 1, 2, 3, 4].map((item) => <Card key={item} className="space-y-4 p-4"><Skeleton className="h-40 w-full" /><Skeleton className="h-6 w-3/4" /><Skeleton className="h-14 w-full" /></Card>)}</div> : events.length === 0 ? <Card className="p-8"><h3 className="text-lg font-semibold text-foreground">No upcoming events yet</h3><p className="mt-1 text-sm text-muted-foreground">Be the first to bring people together.</p><Button as={Link} to={isAuthenticated ? "/create" : "/register"} className="mt-5">{isAuthenticated ? "Create an event" : "Sign up to create events"}</Button></Card> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5">{events.map((event) => <EventCard key={event.id} event={event} />)}</div>}
      </section>
    </div>
  );
}

export default HomePage;
