import { Link } from "react-router-dom";
import { CalendarDays, Clock3, MapPin, Users, UserRound } from "lucide-react";

import { formatEventDate, formatEventTime } from "../utils/formatters";
import Card from "./ui/Card";
import Badge from "./ui/Badge";

function EventCard({ event, showOwner = false }) {
  const date = new Date(`${event.date}T00:00:00`);
  const full = event.capacity != null && event.available_spots === 0;
  const categoryTint = { Music: "bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-300", Tech: "bg-primary/10 text-primary", Sports: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", Art: "bg-violet-500/10 text-violet-700 dark:text-violet-300", Food: "bg-amber-500/10 text-amber-700 dark:text-amber-300", Business: "bg-sky-500/10 text-sky-700 dark:text-sky-300" };
  return (
    <Card as={Link} to={`/events/${event.id}`} className="group flex h-full flex-col overflow-hidden p-0 transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <div className="relative h-40 shrink-0 overflow-hidden bg-secondary">
        {event.image_url ? <img src={event.image_url} alt={event.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" /> : <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 via-secondary to-muted text-primary"><CalendarDays size={36} strokeWidth={1.3} /></div>}
        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/75 via-black/20 to-transparent p-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"><p className="line-clamp-3 text-sm leading-6 text-white">{event.description}</p></div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="min-w-10 rounded-lg bg-primary/10 px-1.5 py-1 text-center text-primary">
              <span className="block text-[9px] font-semibold">{date.toLocaleDateString(undefined, { month: "short" }).toUpperCase()}</span>
              <span className="block text-lg font-bold leading-5">{date.getDate()}</span>
            </div>
            <div className="min-w-0"><Badge className={categoryTint[event.category] || ""}>{event.category}</Badge><p className="mt-0.5 truncate text-[11px] text-muted-foreground">{formatEventDate(event.date)}</p></div>
          </div>
          {full ? <Badge variant="warning">Full</Badge> : <Badge variant="success">Open</Badge>}
        </div>

        <h3 className="mt-3 truncate text-base font-semibold text-foreground group-hover:text-primary" title={event.title}>{event.title}</h3>

        <div className="mt-3 space-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
          <p className="flex items-center gap-2"><Clock3 size={13} className="shrink-0 text-primary" />{formatEventTime(event.time)}</p>
          <p className="flex items-center gap-2"><MapPin size={13} className="shrink-0 text-primary" /><span className="truncate">{event.location}</span></p>
          <p className="flex items-center gap-2"><Users size={13} className="shrink-0 text-primary" />{event.attendee_count} registered{event.capacity != null ? ` · ${event.available_spots} spots left` : ""}</p>
          {showOwner && <p className="flex items-center gap-2"><UserRound size={13} className="shrink-0 text-primary" /><span className="truncate">{event.created_by_name}</span></p>}
        </div>
      </div>
    </Card>
  );
}

export default EventCard;
