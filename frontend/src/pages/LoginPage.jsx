import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CalendarDays, Mail, LockKeyhole } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

function LoginPage() {
  const { login } = useAuth(); const navigate = useNavigate(); const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" }); const [error, setError] = useState(""); const [isSubmitting, setIsSubmitting] = useState(false);
  function handleChange(event) { const { name, value } = event.target; setForm((current) => ({ ...current, [name]: value })); }
  async function handleSubmit(event) {
    event.preventDefault(); setError(""); setIsSubmitting(true);
    try { await login(form); navigate(location.state?.from?.pathname || "/profile", { replace: true }); }
    catch (requestError) { setError(requestError.response?.data?.detail || "Unable to sign in right now."); }
    finally { setIsSubmitting(false); }
  }
  return <section className="mx-auto max-w-md"><Card className="p-6 sm:p-8"><span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary"><CalendarDays size={21} /></span><h1 className="mt-5 text-3xl font-bold text-foreground">Welcome back</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">Sign in to manage your events and saved plans.</p>
    <form className="mt-6 space-y-4" onSubmit={handleSubmit}><div><label className="mb-1.5 block text-sm font-medium text-foreground" htmlFor="email">Email</label><div className="relative"><Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input id="email" name="email" type="email" value={form.email} onChange={handleChange} className="pl-10" placeholder="you@example.com" /></div></div>
      <div><label className="mb-1.5 block text-sm font-medium text-foreground" htmlFor="password">Password</label><div className="relative"><LockKeyhole size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" /><Input id="password" name="password" type="password" value={form.password} onChange={handleChange} className="pl-10" placeholder="Enter your password" /></div></div>
      {error && <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}<Button type="submit" disabled={isSubmitting} className="w-full">{isSubmitting ? "Signing in..." : "Sign in"}</Button>
    </form><p className="mt-5 text-sm text-muted-foreground">New to PlanTogether? <Link to="/register" className="font-semibold text-primary hover:underline">Create an account</Link></p>
  </Card></section>;
}
export default LoginPage;
