const url = "https://www.googleapis.com/books/v1/volumes";
const api_key = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY;
export async function searchBooks(query, searchField = "") {
  if (!api_key) {
    throw new Error("API key is missing");
  }
  const searchTerm = searchField
    ? `${searchField}:${query}`
    : query;
  const params = new URLSearchParams({
    q: searchTerm,
    key: api_key,
    maxResults: "12",
  });
  const response = await fetch(`${url}?${params}`);
  if (!response.ok) {
    throw new Error(`books failed to be fetched: ${response.status}`);
  }
  // Convert the response to JSON.
  const data = await response.json();

  // Returned to an array
  return data.items ?? [];
}