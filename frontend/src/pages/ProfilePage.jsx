import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import EventCard from "../components/EventCard";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventContext";
import { formatDateTime } from "../utils/formatters";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Skeleton from "../components/ui/Skeleton";

function EventCollection({ title, subtitle, events, emptyMessage, emptyActionLabel, emptyActionTo }) {
  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>

      {events.length === 0 ? (
        <Card className="p-8">
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
          {emptyActionLabel && emptyActionTo ? (
            <Button as={Link} to={emptyActionTo} variant="secondary" className="mt-5">
              {emptyActionLabel}
            </Button>
          ) : null}
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5">
          {events.map((event) => (
            <EventCard key={event.id} event={event} showOwner />
          ))}
        </div>
      )}
    </section>
  );
}

function ProfilePage() {
  const { user } = useAuth();
  const {
    fetchMyEvents,
    fetchMyRegisteredEvents,
    fetchMyBookmarkedEvents,
  } = useEvents();
  const [createdEvents, setCreatedEvents] = useState([]);
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [savedEvents, setSavedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfileCollections() {
      setLoading(true);
      setError("");

      try {
        const [created, registered, bookmarked] = await Promise.all([
          fetchMyEvents(),
          fetchMyRegisteredEvents(),
          fetchMyBookmarkedEvents(),
        ]);
        setCreatedEvents(created);
        setRegisteredEvents(registered);
        setSavedEvents(bookmarked);
      } catch (requestError) {
        setError(requestError.response?.data?.detail || "Unable to load your profile right now.");
      } finally {
        setLoading(false);
      }
    }

    loadProfileCollections();
  }, []);

  const nextHostedEvent = createdEvents[0];
  const nextRegisteredEvent = registeredEvents[0];

  if (loading) {
    return <Card className="space-y-4 p-8"><Skeleton className="h-6 w-40" /><Skeleton className="h-4 w-64" /><Skeleton className="h-24 w-full" /></Card>;
  }

  if (error) {
    return (
      <Card className="p-8">
        <h1 className="text-3xl font-bold text-foreground">Profile unavailable</h1>
        <p className="mt-3 text-sm text-muted-foreground">{error}</p>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      <Card as="section" className="p-6 sm:p-8">
        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr] xl:items-start">
          <div>
            <p className="text-xs   text-primary">Your profile</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              {user?.name ? `Welcome, ${user.name}` : "Event profile"}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
              Keep track of the events you host, register for, save, and follow.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button as={Link} to="/create">
                Create Event
              </Button>
              <Button as={Link} to="/explore" variant="secondary">
                Explore Events
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <p className="text-base font-semibold text-foreground">{user?.name || "Event host"}</p>
            <p className="mt-1 text-sm text-muted-foreground">{user?.email}</p>
            <div className="mt-3"><Badge variant="outline">{user?.role || "user"}</Badge></div>
            <p className="mt-5 text-sm leading-6 text-muted-foreground">
              Manage your hosted events, keep an eye on upcoming registrations, and jump back into saved plans anytime.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-xl border border-border bg-secondary px-4 py-5">
            <p className="text-xs   text-muted-foreground">Hosted Events</p>
            <p className="mt-3 text-3xl font-bold text-foreground">{createdEvents.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-secondary px-4 py-5">
            <p className="text-xs   text-muted-foreground">Registered Events</p>
            <p className="mt-3 text-3xl font-bold text-foreground">{registeredEvents.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-secondary px-4 py-5">
            <p className="text-xs   text-muted-foreground">Saved Events</p>
            <p className="mt-3 text-3xl font-bold text-foreground">{savedEvents.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-secondary px-4 py-5">
            <p className="text-xs   text-muted-foreground">Next Hosted</p>
            <p className="mt-3 text-sm font-medium leading-6 text-foreground">
              {nextHostedEvent ? formatDateTime(nextHostedEvent.date, nextHostedEvent.time) : "No hosted events yet"}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-secondary px-4 py-5">
            <p className="text-xs   text-muted-foreground">Next Attending</p>
            <p className="mt-3 text-sm font-medium leading-6 text-foreground">
              {nextRegisteredEvent ? formatDateTime(nextRegisteredEvent.date, nextRegisteredEvent.time) : "No registrations yet"}
            </p>
          </div>
        </div>
      </Card>

      <EventCollection
        title="Hosted events"
        subtitle="Everything you have created and published."
        events={createdEvents}
        emptyMessage="You have not created any events yet."
        emptyActionLabel="Create your first event"
        emptyActionTo="/create"
      />

      <EventCollection
        title="My registrations"
        subtitle="Events you are officially attending."
        events={registeredEvents}
        emptyMessage="You have not registered for any events yet."
        emptyActionLabel="Explore events"
        emptyActionTo="/explore"
      />

      <EventCollection
        title="Saved events"
        subtitle="Your bookmarked events for later."
        events={savedEvents}
        emptyMessage="You have not saved any events yet."
        emptyActionLabel="Browse events"
        emptyActionTo="/explore"
      />
    </div>
  );
}

export default ProfilePage;
