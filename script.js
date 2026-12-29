let books = [];

try {
  books = JSON.parse(localStorage.getItem("books")) || [];
  if (!Array.isArray(books)) books = [];
} catch (error) {
  books = [];
}

let currentBook = null;

// RATING DISPLAY
function stars(rating) {
  const number = Math.max(0, Math.min(5, Number(rating) || 0));
  return number ? "⭐".repeat(number) : "Not rated";
}

// DISPLAY BOOKS
function displayBooks(list = books) {
  const shelf = document.getElementById("bookShelf");
  const emptyMessage = document.getElementById("emptyMessage");
  const count = document.getElementById("bookCount");

  shelf.innerHTML = "";

  if (count) {
    count.textContent = `${books.length} BOOKS`;
  }

  if (emptyMessage) {
    emptyMessage.hidden = list.length !== 0;
  }

  list.forEach((book) => {
    const index = books.indexOf(book);
    const div = document.createElement("div");

    div.className = "book " + (book.status || "none");

    const statusNames = {
      library: "Library",
      online: "Online",
      both: "Library + online",
      none: "Not owned"
    };

    div.innerHTML = `
      <div class="book-topline">
        <span class="book-status">
          ${statusNames[book.status] || "Not owned"}
        </span>
        ${book.read ? "" : '<span class="unread-dot"></span>'}
      </div>

      <div class="book-information">
        <div class="book-title"></div>
        <div class="book-author"></div>
      </div>

      <div class="book-bottom">
        <span class="book-rating"></span>
        <span class="book-read-label">
          ${book.read ? "READ" : "UNREAD"}
        </span>
      </div>
    `;

    div.querySelector(".book-title").textContent =
      book.title || "Untitled";

    div.querySelector(".book-author").textContent =
      book.author || "Unknown author";

    div.querySelector(".book-rating").textContent =
      stars(book.rating);

    div.onclick = () => openBook(index);

    shelf.appendChild(div);
  });

  displayTopTen();
}

// TOP 10 FAVORITES
function displayTopTen() {
  const top = document.getElementById("topTen");
  top.innerHTML = "";

  const favorites = books
    .map((book, index) => ({ book, index }))
    .filter(item => item.book.favorite)
    .slice(0, 10);

  favorites.forEach(({ book, index }) => {
    const div = document.createElement("div");

    div.className = "top-book";

    div.innerHTML = `
      <div class="top-book-title"></div>
      <div class="top-book-rating"></div>
    `;

    div.querySelector(".top-book-title").textContent =
      book.title || "Untitled";

    div.querySelector(".top-book-rating").textContent =
      stars(book.rating);

    div.onclick = () => openBook(index);

    top.appendChild(div);
  });
}

// ADD BOOK
function addBook() {
  books.push({
    title: "New Book",
    author: "",
    rating: 0,
    status: "none",
    notes: "",
    favorite: false,
    read: false
  });

  saveData();
  openBook(books.length - 1);
}

// OPEN BOOK
function openBook(index) {
  currentBook = index;

  const book = books[index];

  document.getElementById("title").value = book.title || "";
  document.getElementById("author").value = book.author || "";
  document.getElementById("rating").value = book.rating || 0;
  document.getElementById("status").value = book.status || "none";
  document.getElementById("notes").value = book.notes || "";
  document.getElementById("favorite").checked = !!book.favorite;
  document.getElementById("read").checked = !!book.read;

  document.getElementById("bookModal").style.display = "flex";
}

// CLOSE MODAL
function closeModal() {
  document.getElementById("bookModal").style.display = "none";
  currentBook = null;
}

// SAVE BOOK
function saveBook() {
  if (currentBook === null) return;

  const book = books[currentBook];

  book.title = document.getElementById("title").value.trim();
  book.author = document.getElementById("author").value.trim();
  book.rating = Number(document.getElementById("rating").value) || 0;
  book.status = document.getElementById("status").value;
  book.notes = document.getElementById("notes").value;
  book.favorite = document.getElementById("favorite").checked;
  book.read = document.getElementById("read").checked;

  saveData();
  closeModal();
}

// DELETE BOOK
function deleteBook() {
  if (currentBook === null) return;

  if (confirm("Are you sure you want to delete this book?")) {
    books.splice(currentBook, 1);
    saveData();
    closeModal();
  }
}

// SEARCH
function searchBooks() {
  const searchInput = document.getElementById("searchInput");
  const search = searchInput.value.toLowerCase().trim();

  const topSection = document.querySelector(".top-section");

  if (topSection) {
    if (search.length > 0) {
      topSection.style.setProperty("display", "none", "important");
    } else {
      topSection.style.removeProperty("display");
    }
  }

  const results = books.filter(book => {
    const title = (book.title || "").toLowerCase();
    const author = (book.author || "").toLowerCase();

    return title.includes(search) || author.includes(search);
  });

  displayBooks(results);
}

// SAVE DATA
function saveData() {
  localStorage.setItem("books", JSON.stringify(books));
  displayBooks();
}

// EXPORT LIBRARY
function exportBooks() {
  const data = JSON.stringify(books, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "my-book-library.json";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

// IMPORT LIBRARY
function importBooks(event) {
  const file = event.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = function(e) {
    try {
      const importedBooks = JSON.parse(e.target.result);

      if (!Array.isArray(importedBooks)) {
        alert("That file doesn't contain a valid book library.");
        return;
      }

      if (!confirm("Import these books and replace your current library?")) {
        return;
      }

      books = importedBooks.map(book => ({
        ...book,
        title: book.title || "",
        author: book.author || "",
        rating: Number(book.rating) || 0,
        status: book.status || "none",
        notes: book.notes || "",
        favorite: !!book.favorite,
        read: !!book.read
      }));

      saveData();

      alert(`Successfully imported ${books.length} books!`);
    } catch (error) {
      alert("Something went wrong while importing the library.");
    }
  };

  reader.readAsText(file);
  event.target.value = "";
}

// UPDATE OLDER BOOKS WITHOUT DELETING EXISTING DATA
books = books.map(book => ({
  ...book,
  title: book.title || "",
  author: book.author || "",
  rating: Number(book.rating) || 0,
  status: book.status || "none",
  notes: book.notes || "",
  favorite: !!book.favorite,
  read: !!book.read
}));

localStorage.setItem("books", JSON.stringify(books));

displayBooks();
