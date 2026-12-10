import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../auth";

const formatEventDate = (dateString) => {
  if (!dateString) return "";

  const date = new Date(`${dateString}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return dateString;

  const day = date.getUTCDate();
  const daySuffix =
    day % 100 >= 11 && day % 100 <= 13
      ? "th"
      : { 1: "st", 2: "nd", 3: "rd" }[day % 10] || "th";
  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "UTC",
  }).format(date);
  const month = new Intl.DateTimeFormat("en-US", {
    month: "long",
    timeZone: "UTC",
  }).format(date);

  return `${weekday}, ${day}${daySuffix} ${month}, ${date.getUTCFullYear()}`;
};

export const ViewEvent = ({ isActive, eventId, onError }) => {
  const [eventImage, setEventImage] = useState(null);
  const [eventName, setEventName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [location, setLocation] = useState("");
  const [eventRegistrationLink, setEventRegistrationLink] = useState("");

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
        setEventImage(event.title_image_link ?? "");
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

  return (
    <>
      <div className="event_display_container">
        <div className="image_container">
          <img src={eventImage} alt="" />
        </div>
        <div className="event_details">
          <h2>{eventName}</h2>
          <p>
            Start Date: <strong>{formatEventDate(startDate)}</strong>
          </p>
          <p>
            End Date: <strong>{formatEventDate(endDate)}</strong>
          </p>
          <p>
            Location: <strong>{location}</strong>
          </p>
          <p>
            Registration Link:{" "}
            <a href={eventRegistrationLink} target="_BLANK">
              {eventRegistrationLink}
            </a>
          </p>
        </div>
      </div>
    </>
  );
};
