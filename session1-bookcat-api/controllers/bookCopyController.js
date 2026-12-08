const Joi = require('joi'); // library schema validation for request parameters and body
const bookCopyModel = require('../models/bookCopyModel');
const bookModel = require('../models/bookModel');


const copySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).max(255).required(), //tiny is 1 byte, so max value is 255
});

// OAL Lab 11: 400 -> 404 -> 409 -> 201
const addCopySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).max(255).required(),
  rentalRate: Joi.number().min(2.5).required()
});


// SELF-EDITED FUNCTIONS with JOI VALIDATION (ct revision)
// CREATE/POST
async function createCopy(req, res) {
  // Collect the input: isbn from req.params, copyNo and rentalRate from payload
  const input = { isbn: req.params.isbn, copyNo: req.body.copyNo, rentalRate: req.body.rentalRate }; 
  //1. Validate the input using the addCopySchema, check shape
  const { error, value } = addCopySchema.validate(input);
  if (error) return res.status(400).json({ error: error.details[0].message });

  try {
    const book = await bookModel.getBookByIsbn(value.isbn); //retrieve the book by ISBN to check if it exists before adding a copy
    //2. Row Check: if book is null, return 404 Not Found
    if (book === null) return res.status(404).json({ error: 'Not found' });
    const existing = await bookCopyModel.getCopy(value.isbn, value.copyNo); // retrieve the copy by ISBN and copyNo to check if it already exists before adding a new copy
    //3. State Check: if existing is not null, the copy number is already taken → 409 Conflict
    if (existing !== null) return res.status(409).json({ error: 'Copy already exists' });
    //4. Write: Add the new copy
    const newCopy = await bookCopyModel.addCopy(value.isbn, value.copyNo, value.rentalRate);
    //5. Respond to user with 201 Created and the new copy in JSON format
    res.status(201).json(newCopy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}


// READ/GET
async function getCopy(req, res) {
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const copy = await bookCopyModel.getCopy(value.isbn, value.copyNo);
    if (copy === null) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(copy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}


// UPDATE/PUT
async function updateRate(req, res) {
  const input = { isbn: req.params.isbn, copyNo: req.params.copyNo, rentalRate: req.body.rentalRate };
  const { error, value } = addCopySchema.validate(input);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const copy = await bookCopyModel.updateRate(value.isbn, value.copyNo, value.rentalRate);
    if (copy === null) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(copy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}


async function rentCopy(req, res) {
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const available = await bookCopyModel.checkAvailable(value.isbn, value.copyNo);
    if (available === null) return res.status(404).json({ error: 'Not found' });
    if (available === false) return res.status(409).json({ error: 'Copy is already rented' });
    await bookCopyModel.markRented(value.isbn, value.copyNo);
    res.status(200).json({ ISBN: value.isbn, copyNo: value.copyNo, Status: 'M' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function returnCopy(req, res) {
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const available = await bookCopyModel.checkAvailable(value.isbn, value.copyNo);
    if (available === null) return res.status(404).json({ error: 'Not found' });
    if (available === true) return res.status(409).json({ error: 'Copy is not rented' });
    await bookCopyModel.markReturned(value.isbn, value.copyNo);
    res.status(200).json({ ISBN: value.isbn, copyNo: value.copyNo, Status: 'D' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}


//DELETE
async function deleteCopy(req, res) {
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const deleted = await bookCopyModel.deleteCopy(value.isbn, value.copyNo);
    if (deleted === false) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}


module.exports = { getCopy, updateRate, deleteCopy, rentCopy, returnCopy, createCopy };