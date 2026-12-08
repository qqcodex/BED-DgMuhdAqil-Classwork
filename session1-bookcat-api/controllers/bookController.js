const bookModel = require('../models/bookModel');
const Joi = require('joi'); // library schema validation for request parameters and body


// JOI VALIDATION SCHEMAS
const bookSchema = Joi.object({ // a schema for transaction validation of the request body for creating a new book
  isbn: Joi.string().length(10).required(),
  title: Joi.string().max(200).required(),
  yearPublish: Joi.string().length(4).required(),
  bookCat: Joi.string().max(2),
  publisherId: Joi.number().integer().min(1),
  authorId: Joi.number().integer().min(1).required()
});

const titleSchema = Joi.object({ // need a new schema for updateBook because the request body only contains title, not all 6 fields
  isbn: Joi.string().length(10).required(),
  title: Joi.string().max(200).required()
});

const isbnSchema = Joi.object({ // checks :isbn in req.params (used by getBookByIsbn and getBookAuthors)
  isbn: Joi.string().length(10).required()
});

const searchSchema = Joi.object({
  title: Joi.string().max(200),    // no .required(), because filters are optional
  bookCat: Joi.string().length(2)
});


// SELF-EDITED FUNCTIONS with JOI VALIDATION (ct revision)
// CREATE/POST
async function createBook(req, res) {
  const { error, value } = bookSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  const { isbn, title, yearPublish, publisherId, bookCat, authorId } = value; // destructure: unpack the 6 body fields into variables (from validated value)
  try {
    const newBook = await bookModel.createBook(isbn, title, yearPublish, publisherId, bookCat, authorId);
    res.status(201).json(newBook);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' }); // return a 500 if request fails due to a database error 
    // (e.g. foreign key constraint violation, duplicate primary key, etc.) OR rollback runs in Model
  }
}

// READ/GET
async function getAllBooks(req, res) {
  const { error, value } = searchSchema.validate(req.query);
  if (error) return res.status(400).json({ error: error.details[0].message });
  const { title, bookCat } = value; // destructure: unpack the 2 query fields into variables (from validated value)
  try {
    const books = await bookModel.getAllBooks(title, bookCat); //same as value.title, value.bookCat
    res.status(200).json(books);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getBookByIsbn(req, res) {
  const { error, value } = isbnSchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const book = await bookModel.getBookByIsbn(value.isbn);
    if (book === null) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

async function getBookAuthors(req, res) {
  const { error, value } = isbnSchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const authors = await bookModel.getBookAuthors(value.isbn);
    res.status(200).json(authors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}


// UPDATE/PUT

async function updateBook(req, res) {
  const input = {
    isbn: req.params.isbn,
    title: req.body.title
  };
  const { error, value } = titleSchema.validate(input);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const book = await bookModel.updateBook(value.isbn, value.title); //no need to destructure
    if (book === null) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}


/* CODES GIVEN BY THE LABS 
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
*/
module.exports = { getAllBooks, getBookByIsbn, createBook, getBookAuthors, updateBook };