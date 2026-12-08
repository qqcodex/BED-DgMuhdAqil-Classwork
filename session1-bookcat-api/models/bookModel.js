const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getAllBooks(title, bookCat) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    let query = 'SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book WHERE 1=1';
    if (title) {
      query += " AND Title LIKE '%' + @title + '%'";
      request.input('title', sql.VarChar(200), title);
    }
    if (bookCat) {
      query += ' AND BookCat = @bookCat';
      request.input('bookCat', sql.VarChar(100), bookCat);
    }
    const result = await request.query(query);
    return result.recordset;
  } finally { //will always run regardless of try/catch outcome, even if an error is thrown or a return statement is executed in the try block.
    if (connection) await connection.close(); // Ensure the connection is closed even if an error occurs so connection will stop running 
    // and free up resources. This is important for preventing connection leaks and ensuring that the application can continue to function properly.
  }
}

async function getBookByIsbn(isbn) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('isbn', sql.Char(10), isbn)
      .query('SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book WHERE ISBN = @isbn');
    if (result.recordset.length === 0) return null;
    return result.recordset[0];
  } finally {
    if (connection) await connection.close();
  }
}

async function createBook(isbn, title, yearPublish, publisherId, bookCat, authorId) {
  let connection;
  let transaction;
  try {
    connection = await sql.connect(dbConfig); // connect to the database using the configuration specified in dbConfig.js
    transaction = new sql.Transaction(connection); // create a new transaction object using the established connection
    await transaction.begin(); // begin the transaction, which allows multiple database operations to be executed as a single unit of work
    
    // Create a new request object for the transaction
    const bookRequest = transaction.request(); //need to use transaction.request() instead of connection.request() to 
    // ensure that the request is executed within the context of the transaction
    bookRequest.input('isbn', sql.Char(10), isbn);
    bookRequest.input('title', sql.VarChar(200), title);
    bookRequest.input('yearPublish', sql.Char(4), yearPublish);
    bookRequest.input('publisherId', sql.SmallInt, publisherId);
    bookRequest.input('bookCat', sql.Char(2), bookCat);
    const bookResult = await bookRequest.query(
      'INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat) OUTPUT INSERTED.* VALUES (@isbn, @title, @yearPublish, @publisherId, @bookCat)'
    );

    // Create a new request object for the transaction to insert into BookAuthor table
    const authorRequest = transaction.request();
    authorRequest.input('isbn', sql.Char(10), isbn);
    authorRequest.input('authorId', sql.SmallInt, authorId);
    await authorRequest.query('INSERT INTO BookAuthor (ISBN, AuthorID) VALUES (@isbn, @authorId)');
    await transaction.commit(); // save both the book and author records to the database as a single unit of work
    return bookResult.recordset[0];
  } catch (err) {
    if (transaction) {
      try { await transaction.rollback(); // rollback the transaction if an error occurs and 
      // give the database a chance to revert to its previous state before the transaction began returns 500 error to the client
      } catch (rollbackErr) { console.error(rollbackErr); }
    }
    throw err;
  } finally {
    if (connection) await connection.close();
  }
}

async function getBookAuthors(isbn) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('isbn', sql.Char(10), isbn)
      .query('SELECT a.* FROM Author a JOIN BookAuthor ba ON a.AuthorID = ba.AuthorID WHERE ba.ISBN = @isbn');
    return result.recordset;
  } finally {
    if (connection) await connection.close();
  }
}

async function updateBook(isbn, title) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('isbn', sql.Char(10), isbn)
      .input('title', sql.VarChar(100), title)
      .query('UPDATE Book SET Title = @title OUTPUT INSERTED.* WHERE ISBN = @isbn');
    if (result.rowsAffected[0] === 0) return null;
    return result.recordset[0];
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = { getAllBooks, getBookByIsbn, createBook, getBookAuthors, updateBook };