
const Anime = require('../models/Anime');
const generateAnimeHTML = require('../utils/generateAnimeHTML');

exports.exportAnimeHTML = async (req, res) => {
  try {
    const animeList = await Anime.find({
      user: req.user.id
    })
      .sort({ createdAt: -1 })
      .lean();

    const html = generateAnimeHTML(animeList);
    const date = new Date().toISOString().split('T')[0];

    res.setHeader('Content-Type', 'text/html; charset=utf-8');

    res.setHeader(
      'Content-Disposition',
      `attachment; filename="risuto-library-${date}.html"`
    );

    res.setHeader('Cache-Control', 'no-store');

    return res.status(200).send(html);

  } catch (error) {
    console.error('HTML export error:', error);

    return res.status(500).json({
      message: 'Failed to export anime library.'
    });
  }
};
