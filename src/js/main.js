// import "../css/style.css";
// import { searchBooks } from "./googleBooks.js";


// // Gettin refrence to the search fields
// const searchForm = document.getElementById("search-form");
// const searchInput = document.getElementById("search-input");
// const searchFieldSelect = document.getElementById("search-type");
// const resultsContainer = document.getElementById("book-results");
// const searchMessage = document.getElementById("search-message");

// // Add event listener for whats submitted by the user

// searchForm.addEventListener("submit", (event) =>{
//   event.preventDefault();
//   const query = searchInput.value.trim();
//   const searchField = searchFieldSelect.value;
//   runSearch(query, searchField);
// })

// // listening fr buttion clicks
// document.querySelectorAll("[data-query]").forEach((button) =>{
//   button.addEventListener("click", () => {
//     runSearch(button.dataset.query);
//   });
// });
// // retriveing the books and displaying them function note: keep and eye out here for errors

// async function runSearch(query, searchField = ""){
//   if(!query){
//     searchMessage.innerHTML = "Enter a search term";
//     return; 
//   }
//   searchMessage.innerHTML = "Loading...";
//   try{
//     const books = await searchBooks(query, searchField);
//     displayBooks(books);
//     searchMessage.innerHTML = books.length
//       ? `Found ${books.length} books for "${query}".`
//       : `No books found for "${query}".`;
//   } catch (error){
//     console.error(error);
//     searchMessage.innerHTML = "an error occured while searching for boooks";
//   }
// }
// // displaying book card
// function displayBooks(books){
//   bookResults.replaceChildren();
//   books.forEach((book) => {
//     const info = book.volumeInfo ?? {};
//     const card = document.createElement("article");
//     card.className = "book-card";
//     const cover = document.createElement("div");
//     cover.className = "book-cover";
    
//     if(info.imageLinks?.thumbnail){
//       const image = document.createElement("img");
//       image.src = info.imageLinks.thumbnail.replace(
//         /^http:/,
//         "https:",
//       );
//       image.alt = `cover of ${info.title}`;
//       cover.appendChild(image);
//     }else{
//       const title = document.createElement("p");
//       title.innerText = "Cover is currently unavailable";
//       cover.append(placeholder);
//     }
//     const title = document.createElement("h3");
//         title.textContent = info.title ?? "Untitled";
//         const author = document.createElement("p");
//         author.className = "book-author";
//         author.textContent = (info.authors ?? ["Author unavailable"]).join(", ");
//     const publication = document.createElement("p");
//     publication.className = "book-date";
//     publication.textContent = info.publishedDate
//           ? `Published: ${info.publishedDate}`
//           : "Publication date unavailable";
//     card.append(cover, title, author, publication);
//     bookResults.append(card);
//   });
// }


import "../css/style.css";
import { searchBooks } from "./googleBooks.js";

// Gettin refrence to the search fields
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchFieldSelect = document.getElementById("search-type");
const resultsContainer = document.getElementById("book-results");
const searchMessage = document.getElementById("search-message");


// listening fr buttion clicks
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  const searchField = searchFieldSelect.value;
  runSearch(query, searchField);
});


// Listen for category button clicks
document.querySelectorAll("[data-query]").forEach((button) => {
  button.addEventListener("click", () => {
    runSearch(button.dataset.query);
  });

});


// Retrieve books and display search result
async function runSearch(query, searchField = "") {

  if (!query) {
    searchMessage.textContent = "Enter a search term.";
    return;
  }
  searchMessage.textContent = "books loading...";
  resultsContainer.replaceChildren();

  try {

    const books = await searchBooks(query, searchField);

    displayBooks(books);

    searchMessage.textContent = books.length
      ? `Found ${books.length} books for "${query}".`
      : `No books found for "${query}".`;

  } catch (error) {

    console.error("book search error:", error);

    searchMessage.textContent =
      "an error occurred while searching for books.";

  }
}


// Create and display book cards
function displayBooks(books) {

  // Clear previous search results
  resultsContainer.replaceChildren();

  books.forEach((book) => {

    // Get the information returned by Google Books
    const info = book.volumeInfo ?? {};

    // Create the main book card
    const card = document.createElement("article");
    card.className = "book-card";

    // Create the book cover container
    const cover = document.createElement("div");
    cover.className = "book-cover";

    // Check whether the book has a cover image
    if (info.imageLinks?.thumbnail) {

      const image = document.createElement("img");

      image.src = info.imageLinks.thumbnail.replace(
        /^http:/,
        "https:"
      );

      image.alt = `Cover of ${info.title ?? "book"}`;

      cover.appendChild(image);

    } else {

      const placeholder = document.createElement("p");

      placeholder.textContent = "over is currently unavailable";

      cover.appendChild(placeholder);

    }

    // Create the book title
    const title = document.createElement("h3");

    title.textContent = info.title ?? "Untitled";

    // Create the author information
    const author = document.createElement("p");

    author.className = "book-author";

    author.textContent = (
      info.authors ?? ["Author unavailable"]
    ).join(", ");

    // Create the publication information
    const publication = document.createElement("p");

    publication.className = "book-date";

    publication.textContent = info.publishedDate
      ? `Published: ${info.publishedDate}`
      : "Publication date unavailable";

    // Add everything to the card
    card.append(
      cover,
      title,
      author,
      publication
    );

    // Add the completed card to the results container
    resultsContainer.appendChild(card);

  });

}