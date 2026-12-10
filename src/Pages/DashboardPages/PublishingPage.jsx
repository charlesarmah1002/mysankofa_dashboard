import { useCallback, useEffect, useState } from "react";
import { ErrorBubble } from "../../Components/ErrorBubble";
import { LoadingScreen } from "../../Components/LoadingScreen";
import { API_BASE_URL } from "../../auth";

const PER_PAGE = 20;

export const PublishingPage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [result, setResult] = useState({
    page: null,
    publications: [],
    pagination: { currentPage: 1, lastPage: 1, total: 0 },
    errorMessage: "",
  });
  const isLoading = result.page !== currentPage;
  const errorMessage =
    result.page === currentPage ? result.errorMessage : "";
  const publications =
    result.page === currentPage ? result.publications : [];
  const pagination =
    result.page === currentPage
      ? result.pagination
      : { currentPage, lastPage: 1, total: 0 };

  const fetchPublications = useCallback(async (page) => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(PER_PAGE),
      });
      const response = await fetch(
        `${API_BASE_URL}/publishing?${params}`,
        {
          method: "GET",
          headers: { Accept: "application/json" },
        },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || data?.message || "Failed to fetch publications",
        );
      }

      if (
        !Array.isArray(data?.data) ||
        !data.pagination ||
        typeof data.pagination !== "object"
      ) {
        throw new Error("The publications response was not in the expected format.");
      }

      setResult({
        page,
        publications: data.data,
        pagination: data.pagination,
        errorMessage: "",
      });
    } catch (error) {
      console.error("Error fetching publications:", error);
      setResult({
        page,
        publications: [],
        pagination: { currentPage: page, lastPage: 1, total: 0 },
        errorMessage:
          error instanceof Error
            ? error.message
            : "Failed to fetch publications",
      });
    }
  }, []);

  useEffect(() => {
    // The effect starts the request; state updates happen when its response settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPublications(currentPage);
  }, [currentPage, fetchPublications]);

  const dismissError = useCallback(() => {
    setResult((previous) => ({ ...previous, errorMessage: "" }));
  }, []);

  return (
    <>
      <div id="page_container">
        <nav className="header left-aligned">
          <h2>Publishing</h2>
        </nav>
        <main id="main_page_content">
          {isLoading && <LoadingScreen message="Loading publications..." />}
          <div
            id="publishing_container"
            aria-busy={isLoading}
            aria-live="polite"
          >
            {isLoading ? null : publications.length === 0 ? (
              <p>
                {errorMessage
                  ? "Unable to load publications."
                  : "No publications found."}
              </p>
            ) : (
              publications.map((publication) => (
                <article className="publishing" key={publication.id}>
                  <div className="image_container">
                    {publication.display_image ? (
                      <img
                        src={publication.display_image}
                        alt={`${publication.name} display`}
                        loading="lazy"
                      />
                    ) : (
                      <div
                        className="publishing_image_placeholder"
                        aria-hidden="true"
                      >
                        <i className="ri-file-text-line"></i>
                      </div>
                    )}
                  </div>
                  <h3>{publication.name}</h3>
                  <p>{publication.format?.toUpperCase() || "File"}</p>
                  <a
                    href={publication.url}
                    download={publication.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open publication
                  </a>
                </article>
              ))
            )}
          </div>

          {!isLoading && pagination.total > 0 && (
            <div className="pagination">
              <button
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
                disabled={currentPage <= 1}
              >
                Previous
              </button>
              <span>
                Page {pagination.currentPage} of {pagination.lastPage}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(page + 1, pagination.lastPage),
                  )
                }
                disabled={currentPage >= pagination.lastPage}
              >
                Next
              </button>
            </div>
          )}
        </main>
      </div>
      <ErrorBubble message={errorMessage} onClose={dismissError} />
    </>
  );
};
