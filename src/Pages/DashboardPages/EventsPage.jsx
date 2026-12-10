import { useCallback, useEffect, useState } from "react";
import { Popup } from "../../Components/Popup";
import { ErrorBubble } from "../../Components/ErrorBubble";
import { LoadingScreen } from "../../Components/LoadingScreen";
import { NewEventsForm } from "../../Forms/Events/NewEventsForm";
import { UpdateEventsForm } from "../../Forms/Events/UpdateEventsForm";
import { ViewEvent } from "../../Forms/Events/ViewEvent";
import { API_BASE_URL, getAuthHeaders } from "../../auth";

const DEFAULT_EVENT_IMAGE =
  "https://res.cloudinary.com/dwedann7a/image/upload/v1757040406/logo_vwzsue.png";

export const EventsPage = () => {
  const [activePopup, setActivePopup] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [eventList, setEventList] = useState([]);
  const [updateEventId, setUpdateEventId] = useState("");
  const [viewEventId, setViewEventId] = useState("");
  const [deletingEventId, setDeletingEventId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const dismissError = useCallback(() => setErrorMessage(""), []);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage] = useState(10);

  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  // Fetch events
  const fetchEvents = useCallback(async (page = 1) => {
    setIsLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
      });

      const response = await fetch(`${API_BASE_URL}/events?${params}`, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch events");
      }

      // Get events
      const events = Array.isArray(data.data) ? data.data : [];

      setEventList(events);

      // Get pagination information
      if (data.pagination) {
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
      setEventList([]);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to fetch events",
      );
    } finally {
      setIsLoading(false);
    }
  }, [perPage]);

  // Fetch events whenever currentPage changes
  useEffect(() => {
    const loadEvents = async () => {
      await fetchEvents(currentPage);
    };
    loadEvents();
  }, [currentPage, fetchEvents]);

  // Navigate to previous page
  const previousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  // Navigate to next page
  const nextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, pagination.last_page));
  };

  const deleteEvent = async (eventId) => {
    if (!window.confirm("Do you want to delete this event?")) return;

    setDeletingEventId(eventId);

    try {
      const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
        method: "DELETE",
        headers: getAuthHeaders({ Accept: "application/json" }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete event");
      }

      if (eventList.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        await fetchEvents(currentPage);
      }
    } catch (error) {
      console.error("Error deleting event:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to delete event",
      );
    } finally {
      setDeletingEventId(null);
    }
  };

  return (
    <>
      <div id="page_container">
        <nav className="header">
          <div className="action_buttons">
            <button
              className="add_button"
              onClick={() => setActivePopup("new")}
            >
              <i className="ri-add-circle-line"></i>
              <span>Add Event</span>
            </button>
          </div>
        </nav>

        <div id="main_page_content">
          {isLoading && <LoadingScreen message="Loading events..." />}
          <div id="events_container">
            {/* Events list */}
            {!isLoading &&
              eventList.length > 0 &&
              eventList.map((event) => (
                <div className="event" key={event.id}>
                  <div className="image_container">
                    <img
                      src={event.title_image_link || DEFAULT_EVENT_IMAGE}
                      alt={event.event_name}
                      onClick={() => {
                        setActivePopup("view");
                        setViewEventId(event.id);
                      }}
                    />

                    <div className="event_actions">
                      <button
                        onClick={() => {
                          setActivePopup("update");
                          setUpdateEventId(event.id);
                        }}
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        disabled={deletingEventId === event.id}
                        onClick={() => deleteEvent(event.id)}
                      >
                        {deletingEventId === event.id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </div>

                  <h3>{event.event_name}</h3>
                </div>
              ))}

            {/* Empty state */}
            {!isLoading && eventList.length === 0 && <p>No events found.</p>}
          </div>

          {/* Pagination controls */}
          {!isLoading && pagination.total > 0 && (
            <div className="pagination">
              <button onClick={previousPage} disabled={currentPage <= 1}>
                <i className="ri-arrow-left-line"></i>
                Previous
              </button>

              <span>
                Page {pagination.current_page} of {pagination.last_page}
              </span>

              <button
                onClick={nextPage}
                disabled={currentPage >= pagination.last_page}
              >
                Next
                <i className="ri-arrow-right-line"></i>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Pop-up */}
      <Popup
        isOpen={activePopup === "new"}
        onClose={() => setActivePopup(null)}
        title="Add New Event"
      >
        <NewEventsForm onError={setErrorMessage} />
      </Popup>

      <Popup
        isOpen={activePopup === "update"}
        onClose={() => setActivePopup(null)}
        title="Update Event Details"
      >
        <UpdateEventsForm
          isActive={activePopup === "update"}
          eventId={updateEventId}
          onError={setErrorMessage}
        />
      </Popup>

      <Popup
        isOpen={activePopup === "view"}
        onClose={() => setActivePopup(null)}
        title="View Event"
      >
        <ViewEvent
          isActive={activePopup === "view"}
          eventId={viewEventId}
          onError={setErrorMessage}
        />
      </Popup>
      <ErrorBubble
        message={errorMessage}
        onClose={dismissError}
      />
    </>
  );
};
