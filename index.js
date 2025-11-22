import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import axios from "axios";
import methodOverride from "method-override";

const app = express();
const port = 3000;

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

const db = new pg.Client({
  user: "rebeccaomer",
  host: "localhost",
  database: "booknotes",
  password: "yourpassword",
  port: 5432,
});
db.connect();

// 🏠 Home route — now supports sorting
app.get("/", async (req, res) => {
  const sort = req.query.sort || "date"; // default sort by recency
  let orderBy = "date_read DESC";

  if (sort === "rating") {
    orderBy = "rating DESC";
  }

  const result = await db.query(`SELECT * FROM books ORDER BY ${orderBy};`);
  res.render("index", { books: result.rows, sort });
});

// ➕ Add new book
app.get("/add", (req, res) => {
  res.render("add");
});

app.post("/add", async (req, res) => {
  const { title, author, rating, review, date_read } = req.body;
  let cover_id = null;
  try {
    const response = await axios.get(
      `https://openlibrary.org/search.json?title=${encodeURIComponent(title)}`
    );
    cover_id = response.data.docs[0]?.cover_i || null;
  } catch (error) {
    console.log("Error fetching cover:", error);
  }

  await db.query(
    "INSERT INTO books (title, author, rating, review, date_read, cover_id) VALUES ($1, $2, $3, $4, $5, $6)",
    [title, author, rating, review, date_read, cover_id]
  );
  res.redirect("/");
});

// ✏️ Edit book
app.get("/edit/:id", async (req, res) => {
  const { id } = req.params;
  const result = await db.query("SELECT * FROM books WHERE id=$1", [id]);
  res.render("edit", { book: result.rows[0] });
});

app.post("/edit/:id", async (req, res) => {
  const { id } = req.params;
  const { title, author, rating, review, date_read } = req.body;
  await db.query(
    "UPDATE books SET title=$1, author=$2, rating=$3, review=$4, date_read=$5 WHERE id=$6",
    [title, author, rating, review, date_read, id]
  );
  res.redirect("/");
});

// 🗑️ Delete book
app.delete("/delete/:id", async (req, res) => {
  const { id } = req.params;
  await db.query("DELETE FROM books WHERE id=$1", [id]);
  res.redirect("/");
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
