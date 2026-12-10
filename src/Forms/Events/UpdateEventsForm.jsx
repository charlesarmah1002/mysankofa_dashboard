import { useEffect, useState } from "react";
import { API_BASE_URL, getAuthHeaders } from "../../auth";

export const UpdateEventsForm = ({ isActive, eventId, onError }) => {
  const [eventImage, setEventImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [imageError, setImageError] = useState("");
  const [eventName, setEventName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [location, setLocation] = useState("");
  const [eventRegistrationLink, setEventRegistrationLink] = useState("");

  const [eventData, setEventData] = useState({});

  useEffect(() => {
    if (!imagePreview) return;

    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const setImageFile = (file) => {
    if (!file) return;

    if (!["image/jpeg", "image/gif", "image/png"].includes(file.type)) {
      setImageError("Please upload a JPEG, GIF, or PNG image.");
      return;
    }

    setEventImage(file);
    setImagePreview(URL.createObjectURL(file));
    setImageError("");
  };

  const imageUpload = (e) => {
    setImageFile(e.target.files?.[0]);
  };

  const imageDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    setImageFile(e.dataTransfer.files?.[0]);
  };

  useEffect(() => {
    if (!isActive || !eventId) return;

    const controller = new AbortController();

    const loadEventData = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/events/${eventId}`,
          { signal: controller.signal },
        );
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch event");
        }

        const event = data.data ?? {};
        setEventData(event);
        setEventName(event.event_name ?? "");
        setStartDate(event.start_date?.split(" ")[0] ?? "");
        setEndDate(event.end_date?.split(" ")[0] ?? "");
        setLocation(event.location ?? "");
        setEventRegistrationLink(event.event_registration_link ?? "");
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Error fetching event:", error);
          onError(
            error instanceof Error ? error.message : "Failed to fetch event",
          );
        }
      }
    };

    loadEventData();

    return () => {
      controller.abort();
    };
  }, [isActive, eventId, onError]);

  const updateEvent = async (e) => {
    e.preventDefault();

    const formData = new FormData();

    if (eventImage) {
      formData.append("event_image", eventImage);
    }
    formData.append("event_name", eventName);
    formData.append("start_date", startDate);
    formData.append("end_date", endDate);
    formData.append("location", location);
    formData.append("event_registration_link", eventRegistrationLink);
    formData.append("title_image", eventImage);

    console.log([...formData.entries()]);

    try {
      const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
        method: "POST",
        body: formData,
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update event");
      }

      window.location.reload();
    } catch (error) {
      console.error("Error updating event:", error);
      onError(
        error instanceof Error ? error.message : "Failed to update event",
      );
    }
  };

  const imageSrc = imagePreview || eventData.title_image_link;

  return (
    <>
      <div className="form_container">
        <form action="" onSubmit={updateEvent}>
          <div
            className={`form_field image${isDragging ? " dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={imageDrop}
          >
            <label htmlFor="event_image" className="image_drop">
              {imageSrc && (
                <img
                  src={imageSrc}
                  alt={eventData.event_name || "Event image preview"}
                />
              )}
              {!imageSrc && <i className="ri-upload-2-fill"></i>}
              <p>
                {eventImage
                  ? eventImage.name
                  : isDragging
                    ? "Drop image to upload"
                    : "Upload image here"}
                {!eventImage && (
                  <>
                    <br />
                    Type should be jpeg, jpg, gif or png
                  </>
                )}
              </p>
            </label>
            <input
              type="file"
              name="event_image"
              id="event_image"
              accept="image/jpeg,image/gif,image/png"
              onChange={imageUpload}
              hidden
            />
          </div>
          {imageError && <p role="alert">{imageError}</p>}
          <div className="form_field">
            <label htmlFor="event_name">Event Name:</label>
            <input
              type="text"
              name="event_name"
              id="event_name"
              value={eventName}
              onChange={(e) => {
                setEventName(e.target.value);
              }}
            />
          </div>
          <div className="form_field">
            <label htmlFor="start_date">Start Date:</label>
            <input
              type="date"
              name="start_date"
              id="start_date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="form_field">
            <label htmlFor="end_date">End Date</label>
            <input
              type="date"
              name="end_date"
              id="end_date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <div className="form_field">
            <label htmlFor="location">Location:</label>
            {/* might have to insert google map */}
            <input
              type="text"
              name="location"
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div className="form_field">
            <label htmlFor="event_registration_link">
              Event Registration Link
            </label>
            <input
              type="text"
              name="event_registration_link"
              id="event_registration_link"
              value={eventRegistrationLink}
              onChange={(e) => setEventRegistrationLink(e.target.value)}
            />
          </div>
          <div className="form_field">
            <input type="submit" value="Update Event" />
          </div>
        </form>
      </div>
    </>
  );
};
