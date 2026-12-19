import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bot, CalendarDays, MapPin, Clock3, Send, X, Sparkles, ArrowUpRight, LogIn, UserPlus } from "lucide-react";

import { askAssistant } from "../api/assistantApi";
import { useAuth } from "../context/AuthContext";
import { formatApiError } from "../utils/apiErrors";
import { formatEventDate, formatEventTime } from "../utils/formatters";
import Button from "./ui/Button";
import Card from "./ui/Card";
import Input from "./ui/Input";
import Badge from "./ui/Badge";

const suggestions = ["Find tech events this week", "Events with seats available", "Help me organize a hackathon next month"];

function AssistantWidget() {
  const [open, setOpen] = useState(false); const [messages, setMessages] = useState([]); const [input, setInput] = useState(""); const [loading, setLoading] = useState(false); const [error, setError] = useState("");
  const { isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const returnState = { from: { pathname: location.pathname } };
  async function sendMessage(value = input) {
    const content = value.trim(); if (!content || loading) return;
    const next = [...messages, { role: "user", content }]; setMessages(next); setInput(""); setError(""); setLoading(true);
    try {
      const response = await askAssistant(next.slice(-10).map(({ role, content: text }) => ({ role, content: text })));
      setMessages([...next, { role: "assistant", content: response.reply, events: response.events || [], draft: response.draft || null }]);
    } catch (requestError) { setError(formatApiError(requestError, "The assistant couldn't connect. Please try again in a moment.")); }
    finally { setLoading(false); }
  }
  function reviewDraft(draft) { sessionStorage.setItem("plantogether:draft", JSON.stringify(draft)); setOpen(false); navigate("/create", { state: { draftOpenedAt: Date.now() } }); }

  return <>
    {open && <Card aria-label="PlanTogether assistant" className="fixed inset-x-2 bottom-20 z-40 flex h-[min(700px,calc(100dvh-6rem))] flex-col overflow-hidden shadow-lg sm:inset-x-auto sm:bottom-24 sm:right-6 sm:w-[420px]">
      <header className="flex items-center justify-between border-b border-border px-4 py-3"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Bot size={19} /></span><div><h2 className="text-sm font-semibold text-foreground">PlanTogether assistant</h2><p className="text-xs text-muted-foreground">Event discovery and planning</p></div></div><Button type="button" variant="ghost" size="sm" aria-label="Close assistant" onClick={() => setOpen(false)} className="h-9 w-9 px-0"><X size={17} /></Button></header>
      {authLoading ? <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">Checking your sign-in...</div> : !isAuthenticated ? <div className="flex flex-1 flex-col items-center justify-center bg-background/60 p-6 text-center"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><Bot size={23} /></span><h3 className="mt-4 text-lg font-semibold text-foreground">Sign in to use the assistant</h3><p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">Your assistant chats and event drafts are tied to your account. Sign in or create an account to continue.</p><div className="mt-5 flex w-full max-w-xs flex-col gap-2"><Button as={Link} to="/login" state={returnState}><LogIn size={15} />Sign in</Button><Button as={Link} to="/register" variant="secondary" state={returnState}><UserPlus size={15} />Create an account</Button></div></div> : <>
      <div className="flex-1 space-y-4 overflow-y-auto bg-background/60 p-4" aria-live="polite">
        {!messages.length && <div className="space-y-3"><p className="flex items-center gap-2 text-sm text-muted-foreground"><Sparkles size={15} className="text-primary" />What would you like help with?</p>{suggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => sendMessage(suggestion)} className="block w-full rounded-lg border border-border bg-card px-3 py-2.5 text-left text-sm text-foreground transition hover:border-primary/40 hover:bg-muted">{suggestion}</button>)}</div>}
        {messages.map((message, index) => <div key={`${message.role}-${index}`} className={`max-w-[94%] rounded-xl px-3.5 py-3 text-sm ${message.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "border border-border bg-card text-card-foreground shadow-xs"}`}>
          <p className="whitespace-pre-wrap leading-6">{message.content}</p>
          {!!message.events?.length && <div className="mt-3 space-y-2">{message.events.map((event) => <Link key={event.id} to={`/events/${event.id}`} onClick={() => setOpen(false)} className="block overflow-hidden rounded-lg border border-border bg-background transition hover:border-primary/40">{event.image_url && <img src={event.image_url} alt="" className="h-24 w-full object-cover" loading="lazy" />}<div className="p-3"><div className="flex items-start justify-between gap-2"><div><Badge variant="primary">{event.category}</Badge><strong className="mt-2 block text-sm text-foreground">{event.title}</strong></div><ArrowUpRight size={15} className="shrink-0 text-muted-foreground" /></div><span className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarDays size={13} />{formatEventDate(event.date)}<Clock3 size={13} className="ml-1" />{formatEventTime(event.time)}</span><span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin size={13} />{event.location}</span>{event.capacity != null && <span className="mt-2 block text-xs text-muted-foreground">{event.available_spots} spots left</span>}</div></Link>)}</div>}
          {message.draft && <Card className="mt-3 border-primary/20 bg-primary/5 p-3"><Badge variant="primary"><Sparkles size={12} />Draft preview</Badge><strong className="mt-2 block text-foreground">{message.draft.title}</strong><p className="mt-1 text-xs leading-5 text-muted-foreground">{message.draft.category} · {formatEventDate(message.draft.date)} at {formatEventTime(message.draft.time)}<br />{message.draft.location}{message.draft.capacity ? ` · ${message.draft.capacity} seats` : " · unlimited capacity"}</p><p className="mt-2 line-clamp-4 text-xs leading-5 text-muted-foreground">{message.draft.description}</p><p className="mt-2 text-xs text-muted-foreground">You can add an optional cover image on the review form.</p><Button type="button" size="sm" className="mt-3 w-full" onClick={() => reviewDraft(message.draft)}>Review draft</Button></Card>}
        </div>)}
        {loading && <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-muted-foreground"><Bot size={15} className="text-primary" />Thinking...</div>}
        {error && <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      </div>
      <form className="flex gap-2 border-t border-border bg-card p-3" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}><Input aria-label="Ask about events" value={input} onChange={(event) => setInput(event.target.value)} maxLength={1000} placeholder="Ask about events..." /><Button type="submit" aria-label="Send message" disabled={loading || !input.trim()} className="shrink-0 px-3"><Send size={16} /></Button></form>
      </>}
    </Card>}
    <Button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="fixed bottom-4 right-4 z-40 rounded-full shadow-md sm:bottom-5 sm:right-6">{open ? <X size={17} /> : <Bot size={17} />}{open ? "Close" : "Ask assistant"}</Button>
  </>;
}

export default AssistantWidget;
