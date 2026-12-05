const url = 'https://www.googleapis.com/books/v1/volumes';

const api_key = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY;
export async function searchBooks(query, searchField ='') {
    if(!api_key){
        throw new Error('Api key is missing');
    }
    const searchTerm = searchField
    ? `${searchField}:${query}`
    : query;
    const params = new URLSearchParams({
        q: searchTerm,
        key: api_key,
    });
    const response = await fetch(
        `${url}?${params}`,
    );
    if(!response.ok){
        throw new Error(
            `failed to fetch book ${response.status}`,
        );
        const data  = await response.json();
        return data.items ?? [];
    }
   
}