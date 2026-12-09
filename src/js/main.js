import "../css/style.css";
import { searchBooks , Bookbyid} from "./googleBooks.js";
import { addandremove,getFavourites,getReadingList,addandremovefromreadinglist,updatereadingstatus } from "./storage.js";
import { searchopenlbrary,getopenlibrarybookbyid} from "./openLibrary.js";
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const searchFieldSelect = document.getElementById("search-type");
const resultsContainer = document.getElementById("book-results");
const searchMessage = document.getElementById("search-message");
const bookDetailsContainer = document.getElementById("bookdetails");
const favouritePage = document.getElementById("favouritepage")
const favouriteresults = document.getElementById("favouriteresults")
const favouritesMessage = document.getElementById("favouritesMessage");
const readinglistPage = document.getElementById("readinglistpage");
const readinglistresults = document.getElementById("readinglistresults");
const readinglistMessage = document.getElementById("readinglistMessage");
const urlparams = new URLSearchParams(window.location.search);
const BookId = urlparams .get("book");
const selectpage = urlparams.get("page");
// Check whether a book ID exists in the URL
if (selectpage === "favourites") {
  document.getElementById("home").hidden = true;
  document.getElementById("categories").hidden = true;
  document.getElementById("results-section").hidden = true;
  bookDetailsContainer.hidden = true;
  favouritePage.hidden = false;
  displayFavourites();
}
else if(BookId){
  document.getElementById("home").hidden = true;
  document.getElementById("categories").hidden = true;
  document.getElementById("results-section").hidden = true;
  loadBookDetails(BookId);
}
else if (selectpage === "readinglist") {
  document.getElementById("home").hidden = true;document.getElementById("categories").hidden = true;document.getElementById("results-section").hidden = true;
  bookDetailsContainer.hidden = true;favouritePage.hidden = true;readinglistPage.hidden = false;
  displayReadingList();
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  const searchField = searchFieldSelect.value;
  runSearch(query, searchField);
});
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
// changinging this to use openLibrary as back up check for errors 
  try {
    let books = [];
    let source = "Google Books";

    try {

        books = await searchBooks(query, searchField);

    } catch (googleError) {

        console.warn(
            "Google Books failed. atteptingg Open Library:",
            googleError
        );

    }

    if (books.length === 0) {

        source = "Open Library";

        books = await searchopenlbrary(query, searchField);

    }

    displayBooks(books);

    searchMessage.textContent = books.length
        ? `Found ${books.length} books for "${query}" using ${source}.`
        : `No books found for "${query}".`;

} catch (error) {

    console.error("book search error:", error);

    searchMessage.textContent =
        "An error occurred while searching for books.";

}}
// Create and display book cards
function displayBooks(books) {

  // Clear previous search results
  resultsContainer.replaceChildren();

  books.forEach((book) => {
    const info = book.volumeInfo ?? {};
    const card = document.createElement("article");
    card.className = "book-card";
    const cover = document.createElement("div");
  cover.className = "book-detail__cover";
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

    // Added the completed card to the results container and making it clickable in my step 2

    const link = document.createElement("a");
    link.href = `?book=${encodeURIComponent(book.id)}`;
    link.className = "book-card-link";
    link.appendChild(card);
    resultsContainer.appendChild(link);


  });

}

async function loadBookDetails(bookId) {
  bookDetailsContainer.hidden = false;
  bookDetailsContainer.textContent = "Loading...";
  try{
    const book = bookId.startsWith("ol_")
        ? await getopenlibrarybookbyid(bookId)
        : await Bookbyid(bookId);
    displayBookDetails(book);
  }
  catch(error){
    console.error("book details error:", error);
    bookDetailsContainer.innerHTML = "Book details failed to load.";
  }
}

function displayBookDetails(book) {
  const info = book.volumeInfo ?? {};
  bookDetailsContainer.replaceChildren();
  const backlink = document.createElement("a");
  backlink.href = "/";
  backlink.textContent = "<< back";
  backlink.className = "back-link";
  const layout = document.createElement("div");
  layout.className  = "book-detail";
  const cover = document.createElement("div");
  cover.className = "book-cover";
  if(info.imageLinks?.thumbnail){
    const img = document.createElement("img");
    img.src = info.imageLinks.thumbnail.replace(/^http:/, "https:");
    img.alt = `cover of ${info.title}`;
    cover.appendChild(img);
  }else{
    cover.textContent = "Cover iss unavailable";
  }

  const details = document.createElement("div");
  details.className = "book-detail__info";
  const title =document.createElement("h2");
  title.textContent = info.title ?? "Untitled";
  const author =  document.createElement("p");
  author.textContent = (info.authors ?? ["Author unavailable"]).join(", ");
  const publisher =  document.createElement("p");
  publisher.textContent = `Publisher: ${info.publisher ?? "Unavailable"}`;
  const publication = document.createElement("p");
  publication.textContent = `publisheed: ${info.publishedDate ?? "date unavailable"}`
  const pages = document.createElement("p");
  pages.textContent = `Pages: ${info.pageCount ?? "Unavailable"}`;
  const categories = document.createElement("p");
  categories.textContent = `Categories: ${
    (info.categories ?? ["Unavailable"]).join(", ")
  }`;
  const language = document.createElement("p");
  language.textContent = `Language: ${info.language ?? "Unavailable"}`;const rating = document.createElement("p");
  rating.textContent = `Average Rating: ${
    info.averageRating ?? "Not rated"
  }`;
  const ratingsCount = document.createElement("p");
  ratingsCount.textContent = `Number of Ratings: ${
    info.ratingsCount ?? 0
  }`;
// ?description
const description = document.createElement("p");
  const descriptionHeading = document.createElement("h2");
  descriptionHeading.textContent = "About this book";
description.textContent = info.description ?? "Description unavailable";
details.append(title,author,publisher,publication,pages,categories,language,rating,ratingsCount,descriptionHeading,description);
if (info.previewLink)
{
  const previewLink = document.createElement("a");
  previewLink.href = info.previewLink;
  previewLink.target = "_blank";
  previewLink.rel = "noopener noreferrer";
  previewLink.textContent = "Preview This Book";
  details.appendChild(previewLink);
}
const  favouriteButton = document.createElement("button");
favouriteButton.type = "button";
const saved = getFavourites().some((favourite) => favourite.id === book.id);
favouriteButton.innerHTML = saved ?"Remove from favourite": "add to favourite";
favouriteButton.addEventListener('click', () => {const added = addandremove(book); favouriteButton.innerHTML= added? "remove from favourite":"addto favourite"});
details.append(favouriteButton);
layout.append(cover, details);
bookDetailsContainer.append(backlink, layout);
  favouriteButton.textContent = saved ? "Remove from favourites" : "Add to favourites";
  details.appendChild(favouriteButton);

const readinglistbtn = document.createElement('button');
readinglistbtn.type = "button";
const savedreadinglist = getReadingList().some((readingbook) => readingbook.id === book.id);
readinglistbtn.textContent = savedreadinglist
  ? "Remove from reading list"
  : "Add to reading list";
;

readinglistbtn.addEventListener("click",() =>{
  const added = addandremovefromreadinglist(book);
  readinglistbtn.textContent = added
    ? "Remove from reading list"
    : "Add to reading list";
});
details.appendChild(readinglistbtn);
}


export function displayFavourites() {

  const favourites = getFavourites();

  favouriteresults.replaceChildren();

  if (favourites.length === 0) {

    favouritesMessage.textContent =
      "Nothing has been saved just yet.";

    return;
  }

  favouritesMessage.textContent =
    `You have ${favourites.length} favourite books.`;

  favourites.forEach((book) => {

    const info = book.volumeInfo ?? {};

    const card = document.createElement("article");

    card.className = "book-card";
    const link = document.createElement("a");
    link.href = `?book=${encodeURIComponent(book.id)}`;

    link.className = "book-card-link";
    const cover = document.createElement("div");

    cover.className = "book-cover";

    if (info.imageLinks?.thumbnail) {

      const image = document.createElement("img");

      image.src = info.imageLinks.thumbnail.replace(
        /^http:/,
        "https:"
      );

      image.alt = `Cover of ${info.title ?? "book"}`;

      cover.appendChild(image);

    } else {

      cover.textContent = "Cover unavailable";
    }
    const title = document.createElement("h3");
    title.textContent = info.title ?? "Untitled";
    const author = document.createElement("p");
    author.textContent = (
      info.authors ?? ["Author unavailable"]
    ).join(", ");
    link.append(cover, title, author);
    const removebtn = document.createElement("button");
    removebtn.type = "button";
    removebtn.textContent = "Remove from favourites";
    removebtn.addEventListener("click", () => {
      addandremove(book);
      displayFavourites();
      alert("removed successfully");
    });
    card.append(link, removebtn);
    favouriteresults.appendChild(card);
    removebtn.style.border ="1 px solid black";
    removebtn.style.background = "#F87171";
    removebtn.style.color = "black";
    removebtn.style.padding = "5px";
    // removebtn.style.borderRadius = "10px";


  });
}
function displayReadingList() {

  const readinglist = getReadingList();

  readinglistresults.replaceChildren();

  if (readinglist.length === 0) {

    readinglistMessage.textContent =
      "Your reading list is currently empty.";

    return;
  }

  readinglistMessage.textContent =
    `You have ${readinglist.length} books in your reading list.`;

  readinglist.forEach((book) => {

    const info = book.volumeInfo ?? {};

    const card = document.createElement("article");
    card.className = "book-card";

    const link = document.createElement("a");
    link.href = `?book=${encodeURIComponent(book.id)}`;
    link.className = "book-card-link";

    const cover = document.createElement("div");
    cover.className = "book-cover";

    if (info.imageLinks?.thumbnail) {

      const image = document.createElement("img");

      image.src = info.imageLinks.thumbnail.replace(
        /^http:/,
        "https:"
      );

      image.alt = `Cover of ${info.title ?? "book"}`;

      cover.appendChild(image);

    } else {

      cover.textContent = "Cover unavailable";

    }

    const title = document.createElement("h3");
    title.textContent = info.title ?? "Untitled";

    const author = document.createElement("p");
    author.textContent = (
      info.authors ?? ["Author unavailable"]
    ).join(", ");

    const statusSelect = document.createElement("select");

    statusSelect.className = "reading-status-select";

    const statuses = [
      "Want to Read",
      "Currently Reading",
      "Completed"
    ];

    statuses.forEach((status) => {

      const option = document.createElement("option");

      option.value = status;
      option.textContent = status;

      statusSelect.appendChild(option);

    });

    statusSelect.value = book.readingStatus ?? "Want to Read";

    statusSelect.addEventListener("change", () => {

      updatereadingstatus(book.id, statusSelect.value);

    });

    link.append(cover, title, author);

    const removebtn = document.createElement("button");

    removebtn.type = "button";
    removebtn.className = "remove-readinglist-btn";
    removebtn.textContent = "Remove from reading list";

    removebtn.addEventListener("click", () => {

      addandremovefromreadinglist(book);

      displayReadingList();

    });//end that here

    card.append(link,statusSelect, removebtn);

    readinglistresults.appendChild(card);

  });

}