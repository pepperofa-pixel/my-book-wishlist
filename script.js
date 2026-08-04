let books = JSON.parse(localStorage.getItem("books")) || [];

let currentBook = null;


// DISPLAY BOOKS

function displayBooks(list = books) {

    let shelf = document.getElementById("bookShelf");

    shelf.innerHTML = "";


    list.forEach((book) => {

        let index = books.indexOf(book);


        let div = document.createElement("div");


        div.className = "book " + book.status;


        div.innerHTML = `

        ${book.read ? "" : '<span class="unread-dot"></span>'}

        <div>
        ${book.title || "Untitled"}

        <br>

        ${book.rating ? "⭐".repeat(book.rating) : ""}
        </div>

        `;


        div.onclick = () => openBook(index);


        shelf.appendChild(div);


    });


    displayTopTen();

}





// TOP TEN DISPLAY

function displayTopTen() {


    let top = document.getElementById("topTen");


    top.innerHTML = "";


    books

    .filter(book => book.favorite)

    .slice(0,10)

    .forEach(book => {


        let div = document.createElement("div");


        div.className = "top-book";


        div.innerHTML = `

        ${book.title}

        <br>

        ${book.rating ? "⭐".repeat(book.rating) : ""}

        `;


        top.appendChild(div);


    });


}







// ADD BOOK

function addBook() {


    books.push({

        title:"New Book",

        author:"",

        rating:0,

        status:"none",

        notes:"",

        favorite:false,

        read:false

    });



    saveData();


    openBook(books.length - 1);


}







// OPEN BOOK EDIT WINDOW

function openBook(index) {


    currentBook = index;


    let b = books[index];


    document.getElementById("title").value = b.title;

    document.getElementById("author").value = b.author;

    document.getElementById("rating").value = b.rating;

    document.getElementById("status").value = b.status;

    document.getElementById("notes").value = b.notes;

    document.getElementById("favorite").checked = b.favorite;

    document.getElementById("read").checked = b.read;



    document.getElementById("bookModal").style.display = "block";


}







// CLOSE WINDOW

function closeModal() {


    document.getElementById("bookModal").style.display = "none";


}







// SAVE BOOK

function saveBook() {


    let b = books[currentBook];


    b.title = document.getElementById("title").value;


    b.author = document.getElementById("author").value;


    b.rating = parseInt(
        document.getElementById("rating").value
    );


    b.status = document.getElementById("status").value;


    b.notes = document.getElementById("notes").value;


    b.favorite =
    document.getElementById("favorite").checked;


    b.read =
    document.getElementById("read").checked;



    saveData();


    closeModal();


}







// DELETE WITH CONFIRMATION

function deleteBook() {


    let confirmDelete = confirm(
        "Are you sure you want to delete this book?"
    );


    if(confirmDelete) {


        books.splice(currentBook,1);


        saveData();


        closeModal();


    }


}







// SEARCH BOOKS

function searchBooks() {


    let search = document

    .getElementById("searchBar")

    .value

    .toLowerCase();



    let results = books.filter(book =>


        book.title

        .toLowerCase()

        .includes(search)


    );


    displayBooks(results);


}







// SAVE EVERYTHING

function saveData() {


    localStorage.setItem(

        "books",

        JSON.stringify(books)

    );


    displayBooks();


}







// FIX OLD BOOKS WITHOUT NEW FEATURES

books.forEach(book => {


    if(book.read === undefined)

        book.read = false;



    if(book.favorite === undefined)

        book.favorite = false;


});



saveData();

displayBooks();
// EXPORT ENTIRE LIBRARY

function exportBooks() {

    const data = JSON.stringify(books, null, 2);

    const blob = new Blob([data], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "my-book-library.json";

    link.click();

    URL.revokeObjectURL(url);
}



// IMPORT ENTIRE LIBRARY

function importBooks(event) {

    const file = event.target.files[0];

    if (!file) {
        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {

        try {

            const importedBooks = JSON.parse(e.target.result);

            if (!Array.isArray(importedBooks)) {
                alert("That file doesn't contain a valid book library.");
                return;
            }

            const replaceLibrary = confirm(
                "Import these books and replace your current library?"
            );

            if (!replaceLibrary) {
                return;
            }

            books = importedBooks;

            localStorage.setItem(
                "books",
                JSON.stringify(books)
            );

            displayBooks();

            alert(
                `Successfully imported ${books.length} books! 📚`
            );

        } catch (error) {

            alert(
                "Something went wrong while importing the library."
            );

        }

    };

    reader.readAsText(file);

}