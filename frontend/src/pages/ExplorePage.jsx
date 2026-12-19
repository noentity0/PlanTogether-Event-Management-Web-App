import { useEffect, useState } from "react";
import { Search, X, LayoutGrid, Music2, Code2, Trophy, Palette, Utensils, BriefcaseBusiness } from "lucide-react";

import EventCard from "../components/EventCard";
import { EVENT_CATEGORIES } from "../data/categories";
import { useEvents } from "../context/EventContext";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Skeleton from "../components/ui/Skeleton";

const categoryIcons = {
  All: LayoutGrid,
  Music: Music2,
  Tech: Code2,
  Sports: Trophy,
  Art: Palette,
  Food: Utensils,
  Business: BriefcaseBusiness,
};

function EventGridSkeleton() {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5" aria-label="Loading events">{[0, 1, 2, 3, 4].map((item) => <Card key={item} className="overflow-hidden p-0"><Skeleton className="h-40 rounded-none" /><div className="space-y-3 p-4"><Skeleton className="h-5 w-24" /><Skeleton className="h-5 w-3/4" /><Skeleton className="h-4 w-full" /></div></Card>)}</div>;
}

function ExplorePage() {
  const { events, eventsLoading, fetchEvents } = useEvents();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [availableOnly, setAvailableOnly] = useState(false);
  const visibleEvents = availableOnly
    ? events.filter((event) => event.available_spots == null || event.available_spots > 0)
    : events;

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => fetchEvents({ search: search.trim(), category, includePast: false }, { signal: controller.signal }), 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [search, category]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-sm font-medium text-primary">Discover</p><h1 className="mt-1 text-2xl font-bold text-foreground">Explore events</h1><p className="mt-0.5 text-xs text-muted-foreground">{eventsLoading ? "Updating…" : `${visibleEvents.length} ${visibleEvents.length === 1 ? "event" : "events"}`}</p></div>
        <div className="mx-auto w-full sm:max-w-lg">
        <div className="relative">
          <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search events" className="rounded-full bg-card py-3 pl-11 pr-11 shadow-sm" placeholder="Search events or destinations" value={search} onChange={(event) => setSearch(event.target.value)} />
          {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"><X size={16} /></button>}
        </div>
        </div>
      </div>

      <div id="filter" className="flex items-center justify-between gap-4 overflow-hidden pb-2">
        <nav aria-label="Filter events by category" className="flex min-w-0 flex-1 items-center gap-4 overflow-x-auto sm:justify-between sm:gap-3">
          {EVENT_CATEGORIES.map((item) => {
            const Icon = categoryIcons[item];
            const active = category === item;
            return <Button key={item} type="button" size="xs" variant="subtle" onClick={() => setCategory(item)} aria-pressed={active} className={`group flex min-w-[58px] shrink-0 flex-col gap-1 rounded-none px-1 py-1 transition-opacity ${active ? "text-foreground opacity-100" : "text-muted-foreground opacity-70 hover:opacity-100"}`}>
              <Icon size={19} strokeWidth={1.8} className={active ? "text-primary" : "group-hover:text-primary"} />
              <span className="text-[11px] font-medium">{item === "All" ? "All events" : item}</span>
            </Button>;
          })}
        </nav>
        <label className="flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-medium text-foreground shadow-sm sm:px-4 sm:text-sm">
          <input type="checkbox" checked={availableOnly} onChange={(event) => setAvailableOnly(event.target.checked)} className="h-4 w-4 accent-primary" />
          <span>Only events with spots</span>
        </label>
      </div>

      {eventsLoading ? <EventGridSkeleton /> : visibleEvents.length === 0 ? <Card className="p-8 text-center"><h2 className="text-lg font-semibold text-foreground">No upcoming events found</h2><p className="mt-1 text-sm text-muted-foreground">Try another search or category.</p></Card> : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5">{visibleEvents.map((event) => <EventCard key={event.id} event={event} />)}</div>}
    </div>
  );
}

export default ExplorePage;
