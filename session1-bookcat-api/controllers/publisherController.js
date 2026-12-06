const publisherModel = require('../models/publisherModel');

async function getAllPublishers(req, res) {
  try {
    const publishers = await publisherModel.getAllPublishers();
    res.status(200).json(publishers);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Database error' }); }
}

async function getPublisherById(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'id must be a number' });
  try {
    const publisher = await publisherModel.getPublisherById(id);
    if (publisher === null) return res.status(404).json({ error: 'Publisher not found' });
    res.status(200).json(publisher);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Database error' }); }
}

async function createPublisher(req, res) {
  const { publisherId, name } = req.body;
  if (!Number.isInteger(publisherId) || !name) {
    return res.status(400).json({ error: 'publisherId (number) and name are required' });
  }
  try {
    const newPublisher = await publisherModel.createPublisher(publisherId, name);
    res.status(201).json(newPublisher);
  } catch (err) {
    if (err.number === 2627) return res.status(409).json({ error: 'Publisher ID already exists' });
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

async function updatePublisher(req, res) {
  const id = parseInt(req.params.id);
  const { name } = req.body;
  if (isNaN(id)) return res.status(400).json({ error: 'id must be a number' });
  if (!name) return res.status(400).json({ error: 'name is required' });
  try {
    const publisher = await publisherModel.updatePublisher(id, name);
    if (publisher === null) return res.status(404).json({ error: 'Publisher not found' });
    res.status(200).json(publisher);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Database error' }); }
}

async function deletePublisher(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'id must be a number' });
  try {
    const deleted = await publisherModel.deletePublisher(id);
    if (deleted === false) return res.status(404).json({ error: 'Publisher not found' });
    res.status(204).send();
  } catch (err) { console.error(err); res.status(500).json({ error: 'Database error' }); }
}

module.exports = { getAllPublishers, getPublisherById, createPublisher, updatePublisher, deletePublisher };