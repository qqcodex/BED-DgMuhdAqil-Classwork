const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getAllAuthors() {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request().query('SELECT AuthorID, Name FROM Author');
    return result.recordset;
  } finally { if (connection) await connection.close(); }
}

async function getAuthorById(authorId) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', authorId)
      .query('SELECT AuthorID, Name FROM Author WHERE AuthorID = @id');
    if (result.recordset.length === 0) return null;
    return result.recordset[0];
  } finally { if (connection) await connection.close(); }
}

async function createAuthor(id, name) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', id).input('name', name)
      .query('INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@id, @name)');
    return result.recordset[0];
  } finally { if (connection) await connection.close(); }
}

async function updateAuthor(authorId, name) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', authorId).input('name', name)
      .query('UPDATE Author SET Name = @name OUTPUT INSERTED.* WHERE AuthorID = @id');
    if (result.rowsAffected[0] === 0) return null;
    return result.recordset[0];
  } finally { if (connection) await connection.close(); }
}

async function deleteAuthor(authorId) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', authorId)
      .query('DELETE FROM Author WHERE AuthorID = @id');
    return result.rowsAffected[0] > 0; // returns true if a row was deleted (number of rows affected measured using rowsAffected[0]), 
    // false otherwise
    //result.rowsAffected      // [1]   (an array)
    //result.rowsAffected[0]   // 1     (the number)
  } finally { if (connection) await connection.close(); }
}

async function getBooksByAuthor(authorId) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('authorId', sql.Int, authorId)
      .query('SELECT b.* FROM Book b JOIN BookAuthor ba ON b.ISBN = ba.ISBN WHERE ba.AuthorID = @authorId');
    return result.recordset;
  } finally { if (connection) await connection.close(); }
}

module.exports = { getAllAuthors, getAuthorById, createAuthor, updateAuthor, deleteAuthor, getBooksByAuthor };