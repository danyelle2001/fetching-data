const bookList = document.getElementById("book-list");
const addForm = document.getElementById("add-book-form");
const updateForm = document.getElementById("update-book-form");
const deleteForm = document.getElementById("delete-book-form");

const showAddBtn = document.getElementById("show-add");
const showUpdateBtn = document.getElementById("show-update");
const showDeleteBtn = document.getElementById("show-delete");
const showAllBtn = document.getElementById("show-all");

const forms = [addForm, updateForm, deleteForm];
const messageDiv = document.getElementById("message");

function hideAllForms() {
  forms.forEach(f => f.style.display = "none");
}

function showForm(form) {
  hideAllForms();
  form.style.display = "block";
  bookList.innerHTML = "";
}

showAddBtn.addEventListener("click", () => showForm(addForm));
showUpdateBtn.addEventListener("click", () => showForm(updateForm));
showDeleteBtn.addEventListener("click", () => showForm(deleteForm));
showAllBtn.addEventListener("click", fetchBooks);

function showMessage(text, type = "success") {
  messageDiv.textContent = text;
  messageDiv.className = type;
  setTimeout(() => {
    messageDiv.textContent = "";
    messageDiv.className = "";
  }, 3000);
}

function renderBooks(books) {
  bookList.innerHTML = "";
  books.forEach(book => {
    const div = document.createElement("div");
    div.classList.add("book-item");
    div.textContent = `${book.title} by ${book.author} - Copies: ${book.copies || 0}`;
    div.addEventListener("click", () => {
      alert(`Title: ${book.title}\nAuthor: ${book.author}\nCopies: ${book.copies}`);
    });
    bookList.appendChild(div);
  });
}

async function fetchBooks() {
  try {
    const res = await fetch("/bringmeallthestuff");
    const data = await res.json();
    renderBooks(data);
  } catch (err) {
    console.error("Error fetching books:", err);
    showMessage("Error fetching books", "error");
  }
}

addForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(addForm);

  const res = await fetch("/addnewstuff", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: formData.get("title"),
      author: formData.get("author"),
      copies: parseInt(formData.get("copies")) || 0
    })
  });

  const data = await res.json();
  if (res.ok) {
    showMessage(data.success, "success");
    addForm.reset();
    fetchBooks();
  } else {
    showMessage(data.error, "error");
  }
});

updateForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(updateForm);
  const oldTitle = formData.get("title");
  const newTitle = formData.get("newTitle");
  const newAuthor = formData.get("newAuthor");
  const newCopies = parseInt(formData.get("copies")) || 0;

  try {
    const resAll = await fetch("/bringmeallthestuff");
    const books = await resAll.json();
    const bookToUpdate = books.find(book => book.title === oldTitle);

    if (!bookToUpdate) {
      showMessage("Book not found", "error");
      return;
    }

    const res = await fetch("/updatebook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: bookToUpdate._id,
        title: newTitle || bookToUpdate.title,
        author: newAuthor || bookToUpdate.author,
        copies: newCopies || bookToUpdate.copies
      })
    });

    const data = await res.json();
    if (res.ok) {
      showMessage(data.success, "success");
      updateForm.reset();
      fetchBooks();
    } else {
      showMessage(data.error, "error");
    }
  } catch (err) {
    console.error(err);
    showMessage("Error updating book", "error");
  }
});

deleteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(deleteForm);
  const titleToDelete = formData.get("title");

  try {
    const resAll = await fetch("/bringmeallthestuff");
    const books = await resAll.json();
    const bookToDelete = books.find(book => book.title === titleToDelete);

    if (!bookToDelete) {
      showMessage("Book not found", "error");
      return;
    }

    const res = await fetch("/deletebook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: bookToDelete._id })
    });

    const data = await res.json();
    if (res.ok) {
      showMessage(data.success, "success");
      deleteForm.reset();
      fetchBooks();
    } else {
      showMessage(data.error, "error");
    }
  } catch (err) {
    console.error(err);
    showMessage("Error deleting book", "error");
  }
});

hideAllForms();
