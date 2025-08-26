const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const Library = require("./library");

const app = express();
const PORT = 8080;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "client")));

const collection = new Library(
  "mongodb://127.0.0.1:27017",
  "library",
  "books"
);

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "client", "index.html"));
});

app.get("/bringmeallthestuff", async (req, res) => {
  try {
    const allBooks = await collection.allBooks();
    res.json(allBooks);
  } catch (err) {
    console.error(err);
    res.status(500).send({ error: "Error fetching books" });
  }
});
// POST add new book
app.post("/addnewstuff", async (req, res) => {
  try {
    const { title, author, copies } = req.body;
    
    // Check if book already exists
    const existing = await collection.findManyBooks({ title });
    if (existing.length > 0) {
      return res.status(400).json({ error: "Book already exists!" });
    }

    await collection.addBook({ title, author, copies: parseInt(copies) || 0 });
    res.json({ success: "Book added successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error adding book" });
  }
});

// POST update book
app.post("/updatebook", async (req, res) => {
  try {
    const { id, title, author, copies } = req.body;
    await collection.changeBook(id, { title, author, copies: parseInt(copies) || 0 });
    res.json({ success: "Book updated successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error updating book" });
  }
});

// POST delete book
app.post("/deletebook", async (req, res) => {
  try {
    const { id } = req.body;
    await collection.removeBook(id);
    res.json({ success: "Book deleted successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error deleting book" });
  }
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
