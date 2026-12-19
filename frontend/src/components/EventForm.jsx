import { useEffect, useState } from "react";
import { ImagePlus, Sparkles, X } from "lucide-react";

import { EVENT_CATEGORIES } from "../data/categories";
import Card from "./ui/Card";
import Input from "./ui/Input";
import Textarea from "./ui/Textarea";
import Button from "./ui/Button";

const emptyForm = { title: "", description: "", date: "", time: "", location: "", category: "Tech", capacity: "" };

function EventForm({ heading, descriptionText, initialValues = emptyForm, initialImage = "", draftNotice = false, submitLabel, isSubmitting, serverError, onSubmit }) {
  const [form, setForm] = useState({ ...emptyForm, ...initialValues });
  const [validationError, setValidationError] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(initialImage);
  const [removeImage, setRemoveImage] = useState(false);
  const [imageError, setImageError] = useState("");

  useEffect(() => {
    if (!imageFile) { setPreviewUrl(removeImage ? "" : initialImage); return undefined; }
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile, initialImage, removeImage]);

  function validateForm(currentForm) {
    const title = currentForm.title.trim();
    const description = currentForm.description.trim();
    const location = currentForm.location.trim();
    const validCategories = EVENT_CATEGORIES.filter((category) => category !== "All");
    if (!title || !description || !currentForm.date || !currentForm.time || !location || !currentForm.category) return "Please complete every field before submitting.";
    if (title.length < 3 || title.length > 120) return "Title must be between 3 and 120 characters.";
    if (description.length < 10 || description.length > 1500) return "Description must be between 10 and 1500 characters.";
    if (location.length < 2 || location.length > 200) return "Location must be between 2 and 200 characters.";
    if (!validCategories.includes(currentForm.category)) return "Please choose a valid event category.";
    if (currentForm.capacity) {
      const capacityValue = Number(currentForm.capacity);
      if (!Number.isInteger(capacityValue) || capacityValue < 1 || capacityValue > 10000) return "Capacity must be a whole number between 1 and 10000.";
    }
    return "";
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setImageError("Choose a JPG, PNG, or WebP image up to 5 MB.");
      event.target.value = "";
      return;
    }
    setImageError(""); setImageFile(file); setRemoveImage(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setValidationError("");
    const validationMessage = validateForm(form);
    if (validationMessage) { setValidationError(validationMessage); return; }
    const payload = { ...form, title: form.title.trim(), description: form.description.trim(), location: form.location.trim(), capacity: form.capacity ? Number(form.capacity) : null };
    if (imageFile || removeImage) await onSubmit(payload, { file: imageFile, remove: removeImage });
    else await onSubmit(payload);
  }

  const minDate = new Date().toISOString().split("T")[0];
  const labelClass = "mb-1.5 block text-sm font-medium text-foreground";
  return (
    <section className="mx-auto max-w-3xl">
      <Card className="p-5 sm:p-8">
        <div className="mb-6"><p className="text-sm font-medium text-primary">Event studio</p><h1 className="mt-2 text-3xl font-bold text-foreground">{heading}</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">{descriptionText}</p></div>
        {draftNotice && <div className="mb-5 flex items-start gap-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-primary"><Sparkles size={16} className="mt-0.5 shrink-0" /><span>Assistant draft loaded. Review and edit every detail, and optionally add a cover image, before publishing.</span></div>}
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <div className="sm:col-span-2"><label className={labelClass} htmlFor="title">Title</label><Input id="title" name="title" value={form.title} onChange={handleChange} minLength={3} maxLength={120} required placeholder="Midnight Product Launch" /></div>
          <div className="sm:col-span-2"><label className={labelClass} htmlFor="description">Description</label><Textarea id="description" name="description" value={form.description} onChange={handleChange} minLength={10} maxLength={1500} required className="min-h-32 resize-y" placeholder="Tell guests why this event is worth showing up for." /></div>
          <div className="sm:col-span-2"><label className={labelClass} htmlFor="event-image">Cover image <span className="font-normal text-muted-foreground">(optional)</span></label><label htmlFor="event-image" className="group flex cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-muted/40 transition hover:border-primary/50">{previewUrl ? <div className="relative w-full"><img src={previewUrl} alt="Event cover preview" className="h-52 w-full object-cover" /><span className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-lg bg-background/90 px-3 py-2 text-xs font-medium text-foreground shadow-sm"><ImagePlus size={14} />Change image</span></div> : <span className="flex min-h-36 flex-col items-center justify-center gap-2 px-6 text-center text-sm text-muted-foreground"><ImagePlus size={24} className="text-primary" /><span className="font-medium text-foreground">Add an event cover image</span><span>JPG, PNG, or WebP · up to 5 MB</span></span>}<input id="event-image" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handleImageChange} /></label>{imageError && <p role="alert" className="mt-2 text-sm text-destructive">{imageError}</p>}{previewUrl && <div className="mt-2 flex justify-end"><button type="button" onClick={() => { setImageFile(null); setRemoveImage(true); setImageError(""); }} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"><X size={14} />Remove image</button></div>}</div>
          <div><label className={labelClass} htmlFor="date">Date</label><Input id="date" name="date" type="date" min={minDate} value={form.date} onChange={handleChange} required /></div>
          <div><label className={labelClass} htmlFor="time">Time</label><Input id="time" name="time" type="time" value={form.time} onChange={handleChange} required /></div>
          <div><label className={labelClass} htmlFor="location">Location</label><Input id="location" name="location" value={form.location} onChange={handleChange} minLength={2} maxLength={200} required placeholder="Bangalore Convention Hall" /></div>
          <div><label className={labelClass} htmlFor="category">Category</label><select id="category" name="category" value={form.category} onChange={handleChange} required className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">{EVENT_CATEGORIES.filter((category) => category !== "All").map((category) => <option key={category} value={category}>{category}</option>)}</select></div>
          <div><label className={labelClass} htmlFor="capacity">Capacity</label><Input id="capacity" name="capacity" type="number" min="1" max="10000" value={form.capacity} onChange={handleChange} placeholder="Optional" /></div>
          {(validationError || serverError) && <p role="alert" className="sm:col-span-2 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{validationError || serverError}</p>}
          <div className="sm:col-span-2 pt-1"><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : submitLabel}</Button></div>
        </form>
      </Card>
    </section>
  );
}

export default EventForm;
