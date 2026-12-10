import { useCallback, useEffect, useState } from "react";
import { ErrorBubble } from "../../Components/ErrorBubble";
import { LoadingScreen } from "../../Components/LoadingScreen";
import { API_BASE_URL, getAuthHeaders } from "../../auth";

const PER_PAGE = 20;

const formatAmount = (amountTotal, currency) => {
  const amount = Number(amountTotal);

  if (!Number.isFinite(amount) || typeof currency !== "string" || !currency) {
    return "—";
  }

  const currencyCode = currency.toUpperCase();

  try {
    const formatter = new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currencyCode,
    });
    const fractionDigits = formatter.resolvedOptions().maximumFractionDigits;

    return formatter.format(amount / 10 ** fractionDigits);
  } catch {
    return `${currencyCode} ${amount}`;
  }
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime()) ? "—" : parsedDate.toLocaleString();
};

export const TransactionsPage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [result, setResult] = useState({
    page: null,
    transactions: [],
    pagination: { currentPage: 1, lastPage: 1, total: 0 },
    errorMessage: "",
  });
  const isLoading = result.page !== currentPage;
  const errorMessage =
    result.page === currentPage ? result.errorMessage : "";
  const transactions =
    result.page === currentPage ? result.transactions : [];
  const pagination =
    result.page === currentPage
      ? result.pagination
      : { currentPage, lastPage: 1, total: 0 };

  const fetchTransactions = useCallback(async (page) => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        per_page: String(PER_PAGE),
      });
      const response = await fetch(
        `${API_BASE_URL}/checkout/checkout-events?${params}`,
        {
          method: "GET",
          headers: getAuthHeaders({ Accept: "application/json" }),
        },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Failed to fetch transactions",
        );
      }

      if (
        !Array.isArray(data.data) ||
        !data.pagination ||
        typeof data.pagination !== "object"
      ) {
        throw new Error("The transactions response was not in the expected format.");
      }

      setResult({
        page,
        transactions: data.data,
        pagination: data.pagination,
        errorMessage: "",
      });
    } catch (error) {
      console.error("Error fetching transactions:", error);
      setResult({
        page,
        transactions: [],
        pagination: { currentPage: page, lastPage: 1, total: 0 },
        errorMessage:
          error instanceof Error
            ? error.message
            : "Failed to fetch transactions",
      });
    }
  }, []);

  useEffect(() => {
    // The effect starts the request; state updates happen when its response settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTransactions(currentPage);
  }, [currentPage, fetchTransactions]);

  const dismissError = useCallback(() => {
    setResult((previous) => ({ ...previous, errorMessage: "" }));
  }, []);

  return (
    <>
      <div id="page_container">
        <div className="header left-aligned">
          <h2>Transactions</h2>
        </div>
        <div id="main_page_content">
          {isLoading && <LoadingScreen message="Loading transactions..." />}
          <table id="transactions_display" aria-busy={isLoading}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer Email</th>
                <th>Amount Total</th>
                <th>Currency</th>
                <th>Created At</th>
                <th>Received At</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? null : transactions.length === 0 ? (
                <tr>
                  <td colSpan="7">
                    {errorMessage
                      ? "Unable to load transactions."
                      : "No transactions found."}
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{transaction.id}</td>
                    <td>{transaction.customer_email || "—"}</td>
                    <td>
                      {formatAmount(
                        transaction.amount_total,
                        transaction.currency,
                      )}
                    </td>
                    <td>{transaction.currency?.toUpperCase() || "—"}</td>
                    <td>{formatDate(transaction.stripe_created_at)}</td>
                    <td>{formatDate(transaction.received_at)}</td>
                    <td>
                      {transaction.payment_status ||
                        transaction.processing_status ||
                        "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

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
        </div>
      </div>
      <ErrorBubble message={errorMessage} onClose={dismissError} />
    </>
  );
};
