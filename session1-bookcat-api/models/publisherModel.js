const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getAllPublishers() {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request().query('SELECT PublisherID, Name FROM Publisher');
    return result.recordset;
  } finally { if (connection) await connection.close(); }
}

async function getPublisherById(id) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', sql.SmallInt, id)
      .query('SELECT PublisherID, Name FROM Publisher WHERE PublisherID = @id');
    if (result.recordset.length === 0) return null;
    return result.recordset[0];
  } finally { if (connection) await connection.close(); }
}

async function createPublisher(publisherId, name) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('publisherId', sql.SmallInt, publisherId)
      .input('name', sql.VarChar(50), name)
      .query('INSERT INTO Publisher (PublisherID, Name) OUTPUT INSERTED.* VALUES (@publisherId, @name)');
    return result.recordset[0];
  } finally { if (connection) await connection.close(); }
}

async function updatePublisher(id, name) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', sql.SmallInt, id)
      .input('name', sql.VarChar(50), name)
      .query('UPDATE Publisher SET Name = @name OUTPUT INSERTED.* WHERE PublisherID = @id');
    if (result.rowsAffected[0] === 0) return null;
    return result.recordset[0];
  } finally { if (connection) await connection.close(); }
}

async function deletePublisher(id) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', sql.SmallInt, id)
      .query('DELETE FROM Publisher WHERE PublisherID = @id');
    return result.rowsAffected[0] > 0; // returns true if a row was deleted (number of rows affected measured using rowsAffected[0]), 
    // false otherwise
    //result.rowsAffected      // [1]   (an array)
    //result.rowsAffected[0]   // 1     (the number)
  } finally { if (connection) await connection.close(); }
}

module.exports = { getAllPublishers, getPublisherById, createPublisher, updatePublisher, deletePublisher };