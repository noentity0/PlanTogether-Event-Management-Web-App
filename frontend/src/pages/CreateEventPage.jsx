import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import EventForm from "../components/EventForm";
import { useEvents } from "../context/EventContext";
import { formatApiError } from "../utils/apiErrors";
import { uploadEventImage, deleteEventImage } from "../api/imageApi";

function CreateEventPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { createEvent } = useEvents();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initialValues, setInitialValues] = useState(undefined);
  const [draftLoaded, setDraftLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("plantogether:draft");
      if (!raw) { setInitialValues(undefined); setDraftLoaded(false); return; }
      sessionStorage.removeItem("plantogether:draft");
      const draft = JSON.parse(raw);
      if (!draft || typeof draft !== "object") { setInitialValues(undefined); setDraftLoaded(false); return; }
      setInitialValues({ title: draft.title, description: draft.description, category: draft.category, date: draft.date,
        time: draft.time, location: draft.location, capacity: draft.capacity == null ? "" : String(draft.capacity) });
      setDraftLoaded(true);
    } catch { setInitialValues(undefined); setDraftLoaded(false); }
  }, [location.key]);

  async function handleCreate(form, imageChange) {
    setError("");
    setIsSubmitting(true);

    try {
      let uploadedImage = null;
      try {
        const payload = { ...form };
        if (imageChange?.file) {
          uploadedImage = await uploadEventImage(imageChange.file);
          Object.assign(payload, uploadedImage);
        } else if (imageChange?.remove) {
          payload.image_url = null;
          payload.image_public_id = null;
        }
        await createEvent(payload);
      } catch (requestError) {
        if (requestError.response && uploadedImage?.image_public_id) {
          try { await deleteEventImage(uploadedImage.image_public_id); } catch { /* preserve the original create error */ }
        }
        throw requestError;
      }
      navigate("/profile");
    } catch (requestError) {
      setError(formatApiError(requestError, "Unable to create the event."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <EventForm
      key={`${location.key}:${draftLoaded ? "draft" : "empty"}`}
      heading="Create a new event"
      descriptionText="Fill in the essentials, set an optional capacity, and publish an event people can discover, save, and join right away."
      initialValues={initialValues}
      draftNotice={draftLoaded}
      submitLabel="Publish event"
      serverError={error}
      isSubmitting={isSubmitting}
      onSubmit={handleCreate}
    />
  );
}

export default CreateEventPage;
