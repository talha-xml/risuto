const axios = require('axios');
const {
  searchAnime,
  getAnimeInfo,
  getCharacterInfo,
  getAnimeRecommendations,
  findLibraryMatches
} = require('../services/anilistService');

const { analyzeQuestionPrompt, buildFinalSystemPrompt } = require('../prompts/aiPrompts');
const Anime = require('../models/Anime');

// Validate and limit conversation history
const sanitizeConversationHistory = (history) => {
  if (!Array.isArray(history)) {
    return [];
  }

  return history
    .filter(
      (item) =>
        item &&
        ['user', 'assistant'].includes(item.role) &&
        typeof item.content === 'string' &&
        item.content.trim()
    )
    .slice(-6)
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, 800)
    }));
};

const getLLMConfig = () => {
  const baseUrl = (process.env.LLM_BASE_URL || 'https://api.groq.com/openai/v1').replace(/\/$/, '');
  const model = process.env.LLM_MODEL || 'qwen/qwen3.8-27b';
  const apiKey = process.env.GROQ_API_KEY;
  return { baseUrl, model, apiKey };
};

const stripThinking = (text) => {
  if (!text) return '';
  return text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getRetryDelayMs = (error) => {
  const retryAfter = error.response?.headers?.['retry-after'];
  if (retryAfter && !Number.isNaN(Number(retryAfter))) {
    return Math.min(Math.max(Number(retryAfter) * 1000, 300), 4000);
  }
  const msg = error.response?.data?.error?.message || '';
  const msMatch = msg.match(/try again in\s+([\d.]+)ms/i);
  if (msMatch) return Math.min(Math.max(Math.ceil(Number(msMatch[1])) + 100, 300), 4000);
  const sMatch = msg.match(/try again in\s+([\d.]+)s/i);
  if (sMatch) return Math.min(Math.max(Math.ceil(Number(sMatch[1]) * 1000) + 100, 300), 4000);
  return 1000;
};

const callLLM = async ({
  systemPrompt,
  userMessage,
  conversationHistory = [],
  temperature = 0.2,
  maxTokens = 350,
  jsonMode = false
}) => {
  const { baseUrl, model, apiKey } = getLLMConfig();

  const payload = {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      ...sanitizeConversationHistory(conversationHistory),
      { role: 'user', content: userMessage }
    ],
    temperature,
    max_tokens: maxTokens
  };

  if (jsonMode) {
    payload.response_format = { type: 'json_object' };
  }

  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const { data } = await axios.post(`${baseUrl}/chat/completions`, payload, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      return stripThinking(data?.choices?.[0]?.message?.content);
    } catch (error) {
      if (error.response?.status === 429 && attempt < maxAttempts) {
        const delayMs = getRetryDelayMs(error);
        console.warn(`Groq rate limit hit (attempt ${attempt}/${maxAttempts}), retrying in ${delayMs}ms...`);
        await sleep(delayMs);
        continue;
      }
      throw error;
    }
  }
};

// Analyze what the user is asking
const analyzeQuestion = async (message) => {
  const raw = await callLLM({
    systemPrompt: analyzeQuestionPrompt,
    userMessage: message,
    temperature: 0,
    maxTokens: 800
  });

  const result = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
  console.log('QUESTION ANALYSIS:', result);

  if (!result) {
    console.warn('LLM did not analyze the question; using fallback analysis.');
    return { intent: 'general_anime', source: 'both', anime: null, character: null };
  }

  try {
    const jsonMatch = result.match(/\{[\s\S]*\}/);
    return JSON.parse(jsonMatch ? jsonMatch[0] : result);
  } catch (error) {
    console.error('QUESTION ANALYSIS JSON ERROR:', result);
    return { intent: 'general_anime', source: 'both', anime: null, character: null };
  }
};

// Helper to clean descriptions and minimize tokens
const cleanText = (text, maxLength = 220) => {
  if (!text) return '';
  const cleaned = text
    .replace(/<[^>]*>/g, ' ')
    .replace(/~!.*?~!/g, '')
    .replace(/\[.*?\]\(.*?\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.length > maxLength ? `${cleaned.slice(0, maxLength)}...` : cleaned;
};

// Create the final LLM response
const generateFinalResponse = async (
  message,
  intent,
  source,
  anilistData = null,
  libraryData = null,
  conversationHistory = []
) => {
  const systemPrompt = buildFinalSystemPrompt({
    message,
    intent,
    source,
    anilistData,
    libraryData
  });

  return callLLM({
    systemPrompt,
    userMessage: message,
    conversationHistory,
    temperature: 0.2,
    maxTokens: 1024
  });
};

// Main AI controller
exports.askAI = async (req, res) => {
  try {
    const { message, conversationHistory: rawConversationHistory } = req.body;

    // Validate the message
    if (!message || !message.trim()) {
      return res.status(400).json({
        message: 'Please enter a question.'
      });
    }

    const userMessage = message.trim();
    const conversationHistory = sanitizeConversationHistory(rawConversationHistory);

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({
        message: 'Risuto AI is not configured (missing GROQ_API_KEY).'
      });
    }

    // Get the user's anime library
    const animeList = await Anime.find({
      user: req.user.id
    }).select('title status genres favorite priority mature');

    const formatLibraryAnime = (anime) => ({
      title: anime.title,
      status: anime.status,
      genres: anime.genres,
      favorite: anime.favorite,
      priority: anime.priority,
      mature: Boolean(anime.mature)
    });

    // Analyze the question
    const analysis = await analyzeQuestion(userMessage);

    console.log('QUESTION ANALYSIS:', analysis);

    const intent = analysis.intent;
    const source = analysis.source;
    const sourceAnimeTitle = analysis.anime;
    const characterName = analysis.character;

    let anilistData = null;
    let libraryData = animeList.slice(0, 50).map(formatLibraryAnime);

    // Handle recommendation questions
    if (intent === 'recommendation') {
      if (source === 'risuto') {
        console.log('Using Risuto library for recommendations.');

        const planToWatch = animeList
          .filter((anime) => anime.status === 'Plan to Watch')
          .slice(0, 15)
          .map(formatLibraryAnime);

        if (planToWatch.length > 0) {
          libraryData = planToWatch;
        }
      } else if (source === 'anilist') {
        if (sourceAnimeTitle) {
          console.log('Getting AniList recommendations for:', sourceAnimeTitle);

          const raw = await getAnimeRecommendations(sourceAnimeTitle);
          if (raw) {
            anilistData = {
              title: raw.title?.english || raw.title?.romaji,
              recommendations: raw.recommendations?.nodes
                ?.filter(
                  (n) => !n.mediaRecommendation?.type || n.mediaRecommendation.type === 'ANIME'
                )
                ?.slice(0, 5)
                ?.map((n) => ({
                  title:
                    n.mediaRecommendation?.title?.english || n.mediaRecommendation?.title?.romaji,
                  genres: n.mediaRecommendation?.genres,
                  score: n.mediaRecommendation?.averageScore
                }))
            };
          } else {
            anilistData = { notFound: true, searchedTitle: sourceAnimeTitle };
          }
        }
      } else if (source === 'both') {
        if (sourceAnimeTitle) {
          console.log('Getting AniList recommendations for:', sourceAnimeTitle);

          const raw = await getAnimeRecommendations(sourceAnimeTitle);
          if (raw) {
            const matches = findLibraryMatches(animeList, raw);
            libraryData = matches
              .filter((match) => match.libraryAnime.status === 'Plan to Watch')
              .slice(0, 10)
              .map((match) => ({
                ...formatLibraryAnime(match.libraryAnime),
                matchedWith: match.anilistAnime?.title?.english || match.anilistAnime?.title?.romaji
              }));

            anilistData = {
              title: raw.title?.english || raw.title?.romaji,
              recommendations: raw.recommendations?.nodes?.slice(0, 5)?.map((n) => ({
                title:
                  n.mediaRecommendation?.title?.english || n.mediaRecommendation?.title?.romaji,
                genres: n.mediaRecommendation?.genres
              }))
            };
          } else {
            anilistData = { notFound: true, searchedTitle: sourceAnimeTitle };
          }
        }
      }
    }

    // Handle anime information / general / comparison questions
    else if (
      (intent === 'anime_information' || intent === 'general_anime' || intent === 'comparison') &&
      (source === 'anilist' || source === 'both') &&
      sourceAnimeTitle
    ) {
      console.log('Getting AniList anime information for:', sourceAnimeTitle);

      const raw = await getAnimeInfo(sourceAnimeTitle);
      if (raw) {
        anilistData = {
          title: raw.title?.english || raw.title?.romaji || raw.title?.native,
          genres: raw.genres,
          format: raw.format,
          status: raw.status,
          episodes: raw.episodes,
          seasonYear: raw.seasonYear,
          score: raw.averageScore,
          summary: cleanText(raw.description, 220),
          studios: raw.studios?.nodes?.map((s) => s.name).slice(0, 2),
          relations: raw.relations?.edges?.slice(0, 5)?.map((e) => ({
            relation: e.relationType,
            title: e.node?.title?.english || e.node?.title?.romaji
          }))
        };
      } else {
        anilistData = { notFound: true, searchedTitle: sourceAnimeTitle };
      }
    }

    // Handle personal anime information
    else if (intent === 'anime_information' && source === 'risuto') {
      console.log('Using Risuto for anime information.');

      if (sourceAnimeTitle) {
        libraryData = animeList
          .filter((anime) => anime.title.toLowerCase().includes(sourceAnimeTitle.toLowerCase()))
          .map(formatLibraryAnime);
      } else {
        libraryData = animeList.slice(0, 15).map(formatLibraryAnime);
      }
    }

    // Handle character information
    else if (intent === 'character_information' && characterName) {
      console.log('Getting AniList character information for:', characterName);

      const raw = await getCharacterInfo(characterName);
      if (raw) {
        anilistData = {
          name: raw.name?.full || raw.name?.native,
          gender: raw.gender,
          age: raw.age,
          bio: cleanText(raw.description, 250),
          appearsIn: raw.media?.nodes?.slice(0, 4)?.map((m) => m.title?.english || m.title?.romaji)
        };
      } else {
        anilistData = { notFound: true, searchedCharacter: characterName };
      }
    }

    // Handle anime relation questions
    else if (
      intent === 'anime_relations' &&
      (source === 'anilist' || source === 'both') &&
      sourceAnimeTitle
    ) {
      console.log('Getting AniList relations for:', sourceAnimeTitle);

      const raw = await getAnimeInfo(sourceAnimeTitle);
      if (raw) {
        anilistData = {
          title: raw.title?.english || raw.title?.romaji,
          relations: raw.relations?.edges?.slice(0, 6)?.map((e) => ({
            relation: e.relationType,
            title: e.node?.title?.english || e.node?.title?.romaji,
            format: e.node?.format
          }))
        };
      } else {
        anilistData = { notFound: true, searchedTitle: sourceAnimeTitle };
      }
    }

    // Handle airing questions
    else if (
      intent === 'airing_information' &&
      (source === 'anilist' || source === 'both') &&
      sourceAnimeTitle
    ) {
      console.log('Getting AniList airing information for:', sourceAnimeTitle);

      const raw = await searchAnime(sourceAnimeTitle);
      if (raw) {
        anilistData = {
          title: raw.title?.english || raw.title?.romaji,
          status: raw.status,
          episodes: raw.episodes,
          nextAiringEpisode: raw.nextAiringEpisode
        };
      } else {
        anilistData = { notFound: true, searchedTitle: sourceAnimeTitle };
      }
    }

    // Generate the final response
    const response = await generateFinalResponse(
      userMessage,
      intent,
      source,
      anilistData,
      libraryData,
      conversationHistory
    );

    console.log('GROQ RESPONSE:', response);

    // Validate the response
    if (!response) {
      return res.status(200).json({
        response:
          "I couldn't find any information on that. Perhaps you meant someone else or typed the spelling incorrectly?"
      });
    }

    // Send the response
    return res.status(200).json({
      response
    });
  } catch (error) {
    const errMsg = error.response?.data?.error?.message || error.message;
    console.error('RISUTO AI ERROR:', errMsg);

    return res.status(500).json({
      message: errMsg || 'Risuto AI encountered an error. Please try again later.'
    });
  }
};
