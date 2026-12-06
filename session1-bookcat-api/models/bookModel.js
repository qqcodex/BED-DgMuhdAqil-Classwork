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
  } finally {
    if (connection) await connection.close();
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
    connection = await sql.connect(dbConfig);
    transaction = new sql.Transaction(connection);
    await transaction.begin();
    const bookRequest = transaction.request();
    bookRequest.input('isbn', sql.Char(10), isbn);
    bookRequest.input('title', sql.VarChar(200), title);
    bookRequest.input('yearPublish', sql.Char(4), yearPublish);
    bookRequest.input('publisherId', sql.SmallInt, publisherId);
    bookRequest.input('bookCat', sql.Char(2), bookCat);
    const bookResult = await bookRequest.query(
      'INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat) OUTPUT INSERTED.* VALUES (@isbn, @title, @yearPublish, @publisherId, @bookCat)'
    );
    const authorRequest = transaction.request();
    authorRequest.input('isbn', sql.Char(10), isbn);
    authorRequest.input('authorId', sql.SmallInt, authorId);
    await authorRequest.query('INSERT INTO BookAuthor (ISBN, AuthorID) VALUES (@isbn, @authorId)');
    await transaction.commit();
    return bookResult.recordset[0];
  } catch (err) {
    if (transaction) {
      try { await transaction.rollback(); } catch (rollbackErr) { console.error(rollbackErr); }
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