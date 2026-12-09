// thi is  a back up for my google library and to meet requiremnet by byu-i
const openlibraryurl= "https://openlibrary.org";
export async function searchopenlbrary(query, searchField = "") {

    const paramsmeter = new URLSearchParams();

    if (searchField === "intitle") {
        paramsmeter.set("title", query);
    } else if (searchField === "inauthor") {
        paramsmeter.set("author", query);
    } else {
        paramsmeter.set("q", query);
    }

    paramsmeter.set(
        "fields",
        "key,title,author_name,first_publish_year,cover_i,edition_key"
    );

    paramsmeter.set("limit", "12");

    const response = await fetch(
        `${openlibraryurl}/search.json?${paramsmeter.toString()}`
    );

    if (!response.ok) {
        throw new Error(`Open Library search failed: ${response.status}`);
    }

    const data = await response.json();

    return (data.docs ?? [])
        .filter((book) => book.edition_key?.length)
        .map((book) => {

            const openLibraryId = book.edition_key[0];

            const info = {
                title: book.title ?? "Untitled",
                authors: book.author_name ?? [],
                publishedDate: book.first_publish_year
                    ? String(book.first_publish_year)
                    : "Unavailable"
            };

            if (book.cover_i) {
                info.imageLinks = {
                    thumbnail: `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
                };
            }

            return {
                id: `ol_${openLibraryId}`,
                source: "openlibrary",
                volumeInfo: info
            };
        });
}


export async function getopenlibrarybookbyid(bookId) {

    const openLibraryId = bookId.replace("ol_", "");

    const paramsmeter = new URLSearchParams({
        bibkeys: `OLID:${openLibraryId}`,
        jscmd: "data",
        format: "json"
    });

    const response = await fetch(
        `${openlibraryurl}/api/books?${paramsmeter.toString()}`
    );

    if (!response.ok) {
        throw new Error(
            `Open Library book request failed: ${response.status}`
        );
    }

    const data = await response.json();

    const book = data[`OLID:${openLibraryId}`];

    if (!book) {
        throw new Error("Open Library book was not found.");
    }

    return {
        id: `ol_${openLibraryId}`,
        source: "openlibrary",
        volumeInfo: {
            title: book.title ?? "Untitled",

            authors: (book.authors ?? []).map(
                (author) => author.name
            ),

            publisher: (book.publishers ?? []).map((publisher) => publisher.name).join(", ") || "Unavailable",
            publishedDate: book.publish_date ?? "Unavailable",
            pageCount: book.number_of_pages ?? "Unavailable",
            description: book.excerpts?.[0]?.text ??
                "Description unavailable",
            imageLinks: book.cover?.medium
                ? { thumbnail: book.cover.medium }
                : undefined
        }
    };
}
