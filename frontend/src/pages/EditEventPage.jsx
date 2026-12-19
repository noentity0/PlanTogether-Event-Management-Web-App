import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import EventForm from "../components/EventForm";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventContext";
import { formatApiError } from "../utils/apiErrors";
import Card from "../components/ui/Card";
import { uploadEventImage, deleteEventImage } from "../api/imageApi";

function EditEventPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getEvent, updateEvent } = useEvents();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadEvent() {
      setLoading(true);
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

  async function handleUpdate(form, imageChange) {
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
        await updateEvent(eventId, payload);
      } catch (requestError) {
        if (requestError.response && uploadedImage?.image_public_id) {
          try { await deleteEventImage(uploadedImage.image_public_id); } catch { /* preserve the original update error */ }
        }
        throw requestError;
      }
      if ((uploadedImage || imageChange?.remove) && event.image_public_id) {
        try { await deleteEventImage(event.image_public_id); } catch { /* event update already succeeded */ }
      }
      navigate(`/events/${eventId}`);
    } catch (requestError) {
      setError(formatApiError(requestError, "Unable to update the event."));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return <Card className="p-8 text-sm text-muted-foreground">Loading event editor...</Card>;
  }

  if (error && !event) {
    return (
      <Card className="p-8">
        <h1 className="text-3xl font-bold text-foreground">Editor unavailable</h1>
        <p className="mt-3 text-sm text-muted-foreground">{error}</p>
      </Card>
    );
  }

  if (user?.id !== event?.created_by) {
    return (
      <Card className="p-8">
        <h1 className="text-3xl font-bold text-foreground">You can't edit this event</h1>
        <p className="mt-3 text-sm text-muted-foreground">Only the original creator can update these details.</p>
      </Card>
    );
  }

  return (
    <EventForm
      heading="Edit your event"
      descriptionText="Adjust the details, capacity, and timing without creating a duplicate listing."
      initialValues={{
        title: event.title,
        description: event.description,
        date: event.date,
        time: event.time,
        location: event.location,
        category: event.category,
        capacity: event.capacity ?? "",
      }}
      initialImage={event.image_url}
      submitLabel="Save changes"
      serverError={error}
      isSubmitting={isSubmitting}
      onSubmit={handleUpdate}
    />
  );
}

export default EditEventPage;
