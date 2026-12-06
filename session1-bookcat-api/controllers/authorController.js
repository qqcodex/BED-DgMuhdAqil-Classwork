const authorModel = require('../models/authorModel');

async function getAllAuthors(req, res) {
  try {
    const authors = await authorModel.getAllAuthors();
    res.status(200).json(authors);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Database error' }); }
}

async function getAuthorById(req, res) {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) return res.status(400).json({ error: 'Invalid author id' });
  try {
    const author = await authorModel.getAuthorById(authorId);
    if (author === null) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(author);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Database error' }); }
}

async function createAuthor(req, res) {
  try {
    const newAuthor = await authorModel.createAuthor(req.body.id, req.body.name);
    res.status(201).json(newAuthor); // 201 CREATED , .json format for REST API
  } catch (err) { console.error(err); res.status(500).json({ error: 'Database error' }); }
}

async function updateAuthor(req, res) {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) return res.status(400).json({ error: 'Invalid author id' });
  try {
    const author = await authorModel.updateAuthor(authorId, req.body.name); //connecting to the Model, then assigned to the author
    if (author === null) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(author); //200 OK 
  } catch (err) { console.error(err); res.status(500).json({ error: 'Database error' }); }
}

async function deleteAuthor(req, res) {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) return res.status(400).json({ error: 'Invalid author id' });
  try {
    const deleted = await authorModel.deleteAuthor(authorId);
    if (deleted === false) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (err) { console.error(err); res.status(500).json({ error: 'Database error' }); }
}

async function getBooksByAuthor(req, res) {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) return res.status(400).json({ error: 'Invalid author id' });
  try {
    const books = await authorModel.getBooksByAuthor(authorId);
    res.status(200).json(books);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Database error' }); }
}

module.exports = { getAllAuthors, getAuthorById, createAuthor, updateAuthor, deleteAuthor, getBooksByAuthor };