const express = require('express');
const router = express.Router();
const { exportAnimeHTML } = require('../controllers/exportController');
const authMiddleware = require('../middleware/authMiddleware');
const {
  addAnime,
  getAnime,
  getStats,
  getRecentlyAdded,
  getAnimeById,
  updateAnime,
  deleteAnime
} = require('../controllers/animeController');
router.post('/', authMiddleware, addAnime);
router.get('/', authMiddleware, getAnime);
router.get('/stats', authMiddleware, getStats);
router.get('/recent', authMiddleware, getRecentlyAdded);
router.get('/:id', authMiddleware, getAnimeById);
router.put('/:id', authMiddleware, updateAnime);
router.delete('/:id', authMiddleware, deleteAnime);
router.get('/export/html', authMiddleware, exportAnimeHTML);
module.exports = router;
