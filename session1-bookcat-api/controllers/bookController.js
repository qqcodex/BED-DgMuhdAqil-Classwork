const bookModel = require('../models/bookModel');

async function getAllBooks(req, res) {
  const { title, bookCat } = req.query;
  try {
    const books = await bookModel.getAllBooks(title, bookCat);
    res.status(200).json(books);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getBookByIsbn(req, res) {
  try {
    const book = await bookModel.getBookByIsbn(req.params.isbn);
    if (book === null) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

async function createBook(req, res) {
  const { isbn, title, yearPublish, publisherId, bookCat, authorId } = req.body; // destructure: unpack the 6 body fields into variables (no validation)
  try {
    const newBook = await bookModel.createBook(isbn, title, yearPublish, publisherId, bookCat, authorId);
    res.status(201).json(newBook);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

async function getBookAuthors(req, res) {
  try {
    const authors = await bookModel.getBookAuthors(req.params.isbn);
    res.status(200).json(authors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

async function updateBook(req, res) { 
  try {
    const book = await bookModel.updateBook(req.params.isbn, req.body.title);
    if (book === null) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

module.exports = { getAllBooks, getBookByIsbn, createBook, getBookAuthors, updateBook };