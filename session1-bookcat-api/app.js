const express = require('express'); //use express.js to create a web server
const sql = require('mssql'); // use mssql to connect to SQL Server database
const dbConfig = require('./dbConfig');

const app = express(); // create express app instance
// port 3000 is the default port(address) for express.js, but you can change it to any other port if needed
const bookCopyController = require('./controllers/bookCopyController');
const bookController = require('./controllers/bookController');



app.use(express.json()); // lets Express read JSON sent in req.body (for POST/PUT) // middleware to parse incoming JSON requests
// route handlers for different endpoints
app.get('/', (req, res) => { 
res.send('<strong>Welcome to the Book Category API</strong>'); //
});

const categories = [
  { id: 1, name: 'Fiction' },
  { id: 2, name: 'Non-Fiction' },
  { id: 3, name: 'Biography' }
];



app.get('/categories', (req, res) => {
  console.log('Running get /categories');
  res.json(categories);
});


//hard-coded will stay in memory until the server is restarted. If you want to add a new category, 
// you can use the POST method to send a request to the server with the new category data. 
// The server will then add the new category to the categories array and return the updated list of categories.
/*
app.get('/categories', (req, res) => {
res.json([
{ id: 1, name: 'Fiction' },
{ id: 2, name: 'Non-Fiction' },
{ id: 3, name: 'Biography' }
]);
})
*/


app.get('/about', (req, res) => {
  res.send('Hi, I\'m Q. I\'m a software engineer learning Node.js and Express. I enjoy building web apps and figuring out how things work behind the scenes.');
});


/* -----------------------------------AUTHORS--------------------------------------- */
// SESSION 3 

app.get('/authors', async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .query('SELECT AuthorID, Name FROM Author');
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  } finally {
    if (connection) {
      try { await connection.close(); }
      catch (closeError) { console.error('Error closing connection:', closeError); }
    }
  }
});

// GET one author
app.get('/authors/:id', async (req, res) => {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: 'Invalid author id' });
  }
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input('id', authorId);
    const result = await request.query('SELECT AuthorID, Name FROM Author WHERE AuthorID = @id');
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  } finally {
    if (connection) await connection.close();
  }
});

// GET all books by an author with search parameter for author id (SESSION 4 EXTRAS)
app.get('/authors/:id/books', async (req, res) => {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: 'Invalid author id' });
  }
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('authorId', sql.Int, req.params.id)
      .query(
        'SELECT b.* FROM Book b ' +
        'JOIN BookAuthor ba ON b.ISBN = ba.ISBN ' +
        'WHERE ba.AuthorID = @authorId'
      );
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  } finally {
    if (connection) await connection.close();
  }
});


// POST a new author
app.post('/authors', async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input('id', req.body.id);
    request.input('name', req.body.name);
    const result = await request.query(
      'INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@id, @name)'
    );
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  } finally {
    if (connection) await connection.close();
  }
});

// PUT: change an author's name
app.put('/authors/:id', async (req, res) => {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: 'Invalid author id' });
  }
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input('id', authorId);
    request.input('name', req.body.name);
    const result = await request.query(
      'UPDATE Author SET Name = @name OUTPUT INSERTED.* WHERE AuthorID = @id'
    );
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  } finally {
    if (connection) await connection.close();
  }
});

// DELETE an author
app.delete('/authors/:id', async (req, res) => {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) {
    return res.status(400).json({ error: 'Invalid author id' });
  }
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    request.input('id', authorId);
    const result = await request.query('DELETE FROM Author WHERE AuthorID = @id');
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  } finally {
    if (connection) await connection.close();
  }
});

/* -----------------------------------PUBLISHER--------------------------------------- */

// GET /publishers  -> 200 list | 500
app.get('/publishers', async (req, res) => {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .query('SELECT PublisherID, Name FROM Publisher');
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  } finally {
    if (connection) await connection.close();
  }
});

// GET /publishers/:id  -> 200 publisher | 400 | 404 | 500
app.get('/publishers/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'id must be a number' });
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', sql.SmallInt, id)
      .query('SELECT PublisherID, Name FROM Publisher WHERE PublisherID = @id');
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Publisher not found' });
    }
    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  } finally {
    if (connection) await connection.close();
  }
});

// POST /publishers  body { publisherId, name } -> 201 new | 400 | 409 | 500
app.post('/publishers', async (req, res) => {
  const { publisherId, name } = req.body;
  if (!Number.isInteger(publisherId) || !name) {
    return res.status(400).json({ error: 'publisherId (number) and name are required' });
  }
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('publisherId', sql.SmallInt, publisherId)
      .input('name', sql.VarChar(50), name)
      .query('INSERT INTO Publisher (PublisherID, Name) OUTPUT INSERTED.* VALUES (@publisherId, @name)');
    res.status(201).json(result.recordset[0]);
  } catch (err) {
    if (err.number === 2627) { // duplicate primary key
      return res.status(409).json({ error: 'Publisher ID already exists' });
    }
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  } finally {
    if (connection) await connection.close();
  }
});

// PUT /publishers/:id  body { name } -> 200 updated | 400 | 404 | 500
app.put('/publishers/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const { name } = req.body;
  if (isNaN(id)) return res.status(400).json({ error: 'id must be a number' });
  if (!name) return res.status(400).json({ error: 'name is required' });
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', sql.SmallInt, id)
      .input('name', sql.VarChar(50), name)
      .query('UPDATE Publisher SET Name = @name OUTPUT INSERTED.* WHERE PublisherID = @id');
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Publisher not found' });
    }
    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  } finally {
    if (connection) await connection.close();
  }
});

// DELETE /publishers/:id  -> 204 | 400 | 404 | 500
app.delete('/publishers/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'id must be a number' });
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', sql.SmallInt, id)
      .query('DELETE FROM Publisher WHERE PublisherID = @id');
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Publisher not found' });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  } finally {
    if (connection) await connection.close();
  }
});

/*-----checkpoint 2 OF SESSION 6-----*/
app.get('/books', bookController.getAllBooks);
app.get('/books/:isbn', bookController.getBookByIsbn);
app.get('/books/:isbn/authors', bookController.getBookAuthors);
app.put('/books/:isbn', bookController.updateBook);
app.post('/books', bookController.createBook);

/*-----checkpoint 1 OF SESSION 6-----*/
app.get('/books/:isbn/copies/:copyNo', bookCopyController.getCopy);
app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateRate);
app.delete('/books/:isbn/copies/:copyNo', bookCopyController.deleteCopy);
app.put('/books/:isbn/copies/:copyNo/rent', bookCopyController.rentCopy);
app.put('/books/:isbn/copies/:copyNo/return', bookCopyController.returnCopy);


app.listen(3000, () => {
console.log('Listening on port 3000');
});


