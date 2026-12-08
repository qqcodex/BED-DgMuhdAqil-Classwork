const express = require('express');

const bookCopyController = require('./controllers/bookCopyController');
const bookController = require('./controllers/bookController');
const authorController = require('./controllers/authorController');
const publisherController = require('./controllers/publisherController');

const app = express(); // front controller , single entry point that handles all incoming requests for a web application 
// and dispatches them to the appropriate handlers.


app.use(express.json()); // middleware to parse JSON request bodies

app.get('/', (req, res) => {
  res.send('<strong>Welcome to the Book Category API</strong>');
});

const categories = [
  { id: 1, name: 'Fiction' },
  { id: 2, name: 'Non-Fiction' },
  { id: 3, name: 'Biography' }
];

app.get('/categories', (req, res) => {
  res.json(categories);
});

app.get('/about', (req, res) => {
  res.send('Hi, I\'m Q. I\'m a software engineer learning Node.js and Express. I enjoy building web apps and figuring out how things work behind the scenes.');
});

//e.g Author/600/ > req.params.id = 600, 
// { name: 'John Doe' } = req.body ----> router (app.___) links the query to controller 
// ---> go to the controller ---> go to the model (forms operations) , querying DB 
// ---> return the result to controller, convert result into json 
// router connects url to controller, controller connects to model, model connects to database
app.get('/authors', authorController.getAllAuthors);
app.get('/authors/:id', authorController.getAuthorById);
app.get('/authors/:id/books', authorController.getBooksByAuthor);
app.post('/authors', authorController.createAuthor);
app.put('/authors/:id', authorController.updateAuthor);
app.delete('/authors/:id', authorController.deleteAuthor);

app.get('/publishers', publisherController.getAllPublishers);
app.get('/publishers/:id', publisherController.getPublisherById);
app.post('/publishers', publisherController.createPublisher);
app.put('/publishers/:id', publisherController.updatePublisher);
app.delete('/publishers/:id', publisherController.deletePublisher);

app.get('/books', bookController.getAllBooks);
app.get('/books/:isbn', bookController.getBookByIsbn);
app.get('/books/:isbn/authors', bookController.getBookAuthors);
app.put('/books/:isbn', bookController.updateBook);
app.post('/books', bookController.createBook);

app.get('/books/:isbn/copies/:copyNo', bookCopyController.getCopy);
app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateRate);
app.delete('/books/:isbn/copies/:copyNo', bookCopyController.deleteCopy);
app.put('/books/:isbn/copies/:copyNo/rent', bookCopyController.rentCopy);
app.put('/books/:isbn/copies/:copyNo/return', bookCopyController.returnCopy);
app.post('/books/:isbn/copies', bookCopyController.createCopy); // OAL Lab 11

app.listen(3000, () => {
  console.log('Listening on port 3000');
});