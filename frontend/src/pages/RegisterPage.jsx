import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { UserRound, Mail, LockKeyhole } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

function RegisterPage() {
  const { register } = useAuth(); const navigate = useNavigate(); const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" }); const [error, setError] = useState(""); const [showLoginHint, setShowLoginHint] = useState(false); const [isSubmitting, setIsSubmitting] = useState(false);
  function handleChange(event) { const { name, value } = event.target; setForm((current) => ({ ...current, [name]: value })); }
  async function handleSubmit(event) {
    event.preventDefault(); setError(""); setShowLoginHint(false); setIsSubmitting(true);
    try { await register(form); navigate(location.state?.from?.pathname || "/profile", { replace: true }); }
    catch (requestError) {
      const status = requestError.response?.status; const detail = requestError.response?.data?.detail;
      if (status === 409) { setError(detail || "This email is already registered."); setShowLoginHint(true); }
      else if (!requestError.response) setError(`Can't reach the backend right now. Make sure the API server is running on ${import.meta.env.VITE_BACKEND_URL || "http://localhost:8001"}.`);
      else setError(detail || "Unable to create your account.");
    } finally { setIsSubmitting(false); }
  }
  return <section className="mx-auto max-w-md"><Card className="p-6 sm:p-8"><span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary"><UserRound size={21} /></span><h1 className="mt-5 text-3xl font-bold text-foreground">Join PlanTogether</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">Create an account to host events, find your people, and keep your plans together.</p>
    <form className="mt-6 space-y-4" onSubmit={handleSubmit}><div><label className="mb-1.5 block text-sm font-medium text-foreground" htmlFor="name">Name</label><div className="relative"><UserRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input id="name" name="name" value={form.name} onChange={handleChange} minLength="2" maxLength="80" required className="pl-10" placeholder="Your full name" /></div></div>
      <div><label className="mb-1.5 block text-sm font-medium text-foreground" htmlFor="email">Email</label><div className="relative"><Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input id="email" name="email" type="email" value={form.email} onChange={handleChange} required className="pl-10" placeholder="you@example.com" /></div></div>
      <div><label className="mb-1.5 block text-sm font-medium text-foreground" htmlFor="password">Password</label><div className="relative"><LockKeyhole size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input id="password" name="password" type="password" minLength="6" value={form.password} onChange={handleChange} required className="pl-10" placeholder="At least 6 characters" /></div></div>
      {error && <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}{showLoginHint && <div className="mt-2"><Link to="/login" className="font-semibold underline">Already have an account? Sign in</Link></div>}</div>}
      <Button type="submit" disabled={isSubmitting} className="w-full">{isSubmitting ? "Creating account..." : "Create account"}</Button>
    </form><p className="mt-5 text-sm text-muted-foreground">Already have an account? <Link to="/login" state={location.state} className="font-semibold text-primary hover:underline">Sign in</Link></p>
  </Card></section>;
}
export default RegisterPage;
