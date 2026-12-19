import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CalendarDays, Clock3, MapPin, Users, Share2, Bookmark, MessageCircle, CheckCircle2 } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventContext";
import { formatEventDate, formatEventTime } from "../utils/formatters";
import { formatApiError } from "../utils/apiErrors";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Textarea from "../components/ui/Textarea";
import Card from "../components/ui/Card";
import ConfirmDialog from "../components/ui/ConfirmDialog";

function StatCard({ label, value, hint }) {
  return (
    <Card className="p-5">
      <p className="text-xs   text-muted-foreground">{label}</p>
      <p className="mt-3 text-3xl font-bold text-foreground">{value}</p>
      {hint ? <p className="mt-2 text-sm text-muted-foreground">{hint}</p> : null}
    </Card>
  );
}

function PeopleList({ title, people, emptyMessage }) {
  return (
    <Card className="p-6">
      <p className="text-xs   text-primary">{title}</p>
      {people?.length ? (
        <div className="mt-5 space-y-3">
          {people.map((person) => (
            <div key={person.user_id || person.id} className="rounded-xl border border-border bg-card px-4 py-3">
              <p className="font-semibold text-foreground">{person.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{person.email}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">{emptyMessage}</p>
      )}
    </Card>
  );
}

function EventDetailsPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const {
    getEvent,
    deleteEvent,
    registerForEvent,
    leaveEventRegistration,
    bookmarkEvent,
    removeBookmark,
    addComment,
    deleteComment,
  } = useEvents();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [commentMessage, setCommentMessage] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [activeAction, setActiveAction] = useState("");
  const [shareMessage, setShareMessage] = useState("");

  useEffect(() => {
    async function loadEvent() {
      setLoading(true);
      setError("");
      try {
        const data = await getEvent(eventId);
        setEvent(data);
      } catch (requestError) {
        setError(formatApiError(requestError, "Unable to load the event."));
      } finally {
        setLoading(false);
      }
    }

    loadEvent();
  }, [eventId]);

  async function runAction(actionName, actionFn) {
    setActionError("");
    setShareMessage("");
    setActiveAction(actionName);
    try {
      const updatedEvent = await actionFn();
      setEvent(updatedEvent);
    } catch (requestError) {
      setActionError(formatApiError(requestError, "Unable to update the event right now."));
    } finally {
      setActiveAction("");
    }
  }

  async function handleDelete() {
    setDeleteError("");
    setIsDeleting(true);
    try {
      await deleteEvent(eventId);
      navigate("/profile");
    } catch (requestError) {
      setDeleteError(formatApiError(requestError, "Unable to delete the event."));
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleCommentSubmit(submitEvent) {
    submitEvent.preventDefault();
    const message = commentMessage.trim();
    if (!message) {
      return;
    }

    setActionError("");
    setIsSubmittingComment(true);
    try {
      const updatedEvent = await addComment(eventId, message);
      setEvent(updatedEvent);
      setCommentMessage("");
    } catch (requestError) {
      setActionError(formatApiError(requestError, "Unable to post your comment."));
    } finally {
      setIsSubmittingComment(false);
    }
  }

  async function handleShare() {
    const eventUrl = window.location.href;
    setShareMessage("");

    try {
      if (navigator.share) {
        await navigator.share({
          title: event?.title,
          text: `Check out this event on PlanTogether: ${event?.title}`,
          url: eventUrl,
        });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(eventUrl);
      }
      setShareMessage("Event link ready to share.");
    } catch {
      setShareMessage("Sharing was canceled.");
    }
  }

  if (loading) {
    return <Card className="p-8 text-sm text-muted-foreground">Loading event details...</Card>;
  }

  if (error || !event) {
    return (
      <Card className="p-8">
        <h1 className="text-3xl font-bold text-foreground">Event not available</h1>
        <p className="mt-3 text-sm text-muted-foreground">{error || "This event may have been removed."}</p>
      </Card>
    );
  }

  const isOwner = isAuthenticated && user?.id === event.created_by;
  const registerLabel = event.is_registered ? "Leave Event" : "Register";
  const bookmarkLabel = event.is_bookmarked ? "Saved" : "Save Event";
  const isEventFull = Boolean(event.capacity && event.available_spots === 0 && !event.is_registered);

  return (
    <div className="space-y-8">
      {event.image_url && <Card className="overflow-hidden p-0"><img src={event.image_url} alt={`${event.title} cover`} className="h-56 w-full object-cover sm:h-80 lg:h-[26rem]" /></Card>}
      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-6 sm:p-9">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
              {event.category}
            </span>
            <span className="text-xs   text-muted-foreground">Hosted by {event.created_by_name}</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">{event.title}</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            Hosted by {event.created_by_name}
            {event.created_by_email ? ` (${event.created_by_email})` : ""}
          </p>
          <p className="mt-6 whitespace-pre-line text-base leading-8 text-muted-foreground">{event.description}</p>

          {event.capacity != null && <div className="mt-8"><div className="mb-2 flex justify-between text-sm"><span className="text-muted-foreground">Availability</span><span className="font-medium text-foreground">{event.available_spots} of {event.capacity} spots left</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.max(0, Math.min(100, (event.available_spots / event.capacity) * 100))}%` }} /></div></div>}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <StatCard label="Total Registered" value={event.attendee_count} hint="People registered for this event" />
            <StatCard
              label="Capacity"
              value={event.capacity ?? "Open"}
              hint={event.capacity ? `${event.available_spots} spots left` : "No attendee limit"}
            />
          </div>
        </Card>

        <aside className="self-start space-y-4 lg:sticky lg:top-28">
          <Card className="p-6">
            <p className="text-xs   text-primary">Event details</p>
            <div className="mt-6 space-y-4 text-sm text-foreground">
              <div>
                <p className="text-muted-foreground">When</p>
                <p className="mt-1 flex items-center gap-2 text-base text-foreground"><CalendarDays size={16} className="text-primary" />{formatEventDate(event.date)}</p><p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground"><Clock3 size={15} className="text-primary" />{formatEventTime(event.time)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Where</p>
                <p className="mt-1 flex items-center gap-2 text-base text-foreground"><MapPin size={16} className="text-primary" />{event.location}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Category</p>
                <p className="mt-1 text-base text-foreground">{event.category}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <div className="mt-1"><Badge variant={event.is_registered ? "success" : isEventFull ? "warning" : "primary"}>{event.is_registered ? <><CheckCircle2 size={13} />Registered</> : isEventFull ? "Full" : "Open to join"}</Badge></div>
              </div>
            </div>
          </Card>

          {isOwner ? (
            <Card className="p-6">
              <p className="text-xs   text-primary">Manage</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button as={Link} to={`/events/${event.id}/edit`}>
                  Edit Event
                </Button>
                <Button type="button" variant="destructive" onClick={() => { setDeleteError(""); setDeleteDialogOpen(true); }} disabled={isDeleting}>
                  Delete event
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="p-6">
              <p className="text-xs   text-primary">Join in</p>
              {isAuthenticated ? (
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button
                    type="button"
                    disabled={activeAction === "register" || isEventFull}
                    onClick={() =>
                      runAction("register", () =>
                        event.is_registered ? leaveEventRegistration(event.id) : registerForEvent(event.id)
                      )
                    }
                  >
                    {activeAction === "register" ? "Saving..." : registerLabel}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={activeAction === "bookmark"}
                    onClick={() =>
                      runAction("bookmark", () =>
                        event.is_bookmarked ? removeBookmark(event.id) : bookmarkEvent(event.id)
                      )
                    }
                  ><Bookmark size={15} />
                    {activeAction === "bookmark" ? "Saving..." : bookmarkLabel}
                  </Button>
                  <Button type="button" variant="secondary" onClick={handleShare}><Share2 size={15} />Share</Button>
                </div>
              ) : (
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  <Link to="/login" className="font-semibold text-primary">
                    Sign in
                  </Link>{" "}
                  or{" "}
                  <Link to="/register" className="font-semibold text-primary">
                    create an account
                  </Link>{" "}
                  to register, save this event, or join the conversation.
                </p>
              )}
              {shareMessage ? <p className="mt-4 text-sm text-primary">{shareMessage}</p> : null}
              {isEventFull ? <p className="mt-4 text-sm text-muted-foreground">This event has reached its capacity.</p> : null}
              {actionError ? <p className="mt-4 text-sm text-primary">{actionError}</p> : null}
            </Card>
          )}
        </aside>
      </section>

      {isOwner ? (
        <section className="grid gap-6">
          <PeopleList title="Registered attendees" people={event.registrations} emptyMessage="No one has registered yet." />
        </section>
      ) : null}

      <Card as="section" className="p-8 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs   text-primary">Conversation</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">Questions and comments</h2>
          </div>
        </div>

        {isAuthenticated ? (
          <form className="mt-8 space-y-4" onSubmit={handleCommentSubmit}>
            <Textarea
              value={commentMessage}
              onChange={(inputEvent) => setCommentMessage(inputEvent.target.value)}
              className="min-h-28 resize-y"
              maxLength={600}
              placeholder="Ask a question, share a thought, or leave a note for the host."
            />
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={isSubmittingComment}><MessageCircle size={15} />{isSubmittingComment ? "Posting..." : "Post comment"}</Button>
              <p className="text-sm text-muted-foreground">{commentMessage.trim().length}/600</p>
            </div>
          </form>
        ) : (
          <p className="mt-6 text-sm text-muted-foreground">
            Sign in to comment and interact with this event.
          </p>
        )}

        <div className="mt-8 space-y-4">
          {event.comments?.length ? (
            event.comments.map((comment) => {
              const canDeleteComment = isAuthenticated && (comment.author.id === user?.id || isOwner);
              return (
                <div key={comment.id} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-foreground">{comment.author.name}</p>
                      <p className="mt-1 text-xs   text-muted-foreground">{comment.author.email}</p>
                    </div>
                    {canDeleteComment ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => runAction("comment-delete", () => deleteComment(event.id, comment.id))}
                      >
                        Delete
                      </Button>
                    ) : null}
                  </div>
                  <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground">{comment.message}</p>
                </div>
              );
            })
          ) : (
            <div className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
              No comments yet. Be the first to start the conversation.
            </div>
          )}
        </div>
      </Card>
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete this event?"
        description="This permanently removes the event and its cover image. This action cannot be undone."
        confirmLabel="Delete event"
        busy={isDeleting}
        error={deleteError}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}

export default EventDetailsPage;
