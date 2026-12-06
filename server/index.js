const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

let searxngServer = null;

// راه‌اندازی SearXNG به صورت داخلی با استفاده از dynamic import
(async () => {
  try {
    // استفاده از import() به جای require()
    const { startServer } = await import('@searxng-js/searxng');
    searxngServer = await startServer();
    console.log('✅ SearXNG internal server is ready.');
  } catch (err) {
    console.error('❌ Failed to start SearXNG:', err);
  }
})();

// سرو کردن فایل‌های استاتیک فرانت‌اند
app.use(express.static(path.join(__dirname, '..', 'public')));

// Health check برای Render
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', searxng: searxngServer ? 'ready' : 'starting' });
});

// Endpoint اصلی جستجو
app.get('/api/search', async (req, res) => {
  if (!searxngServer) {
    return res.status(503).json({
      error: 'Search engine is still starting. Please try again in a few seconds.',
    });
  }

  const {
    q,
    category = 'general',
    language = 'all',
    timeRange = '',
    page = '1',
  } = req.query;

  if (!q || !q.trim()) {
    return res.status(400).json({ error: 'Query parameter "q" is required.' });
  }

  try {
    const searchParams = {
      q: q.trim(),
      categories: [category],
      page: parseInt(page, 10) || 1,
      safeSearch: 0,
    };

    if (language && language !== 'all') {
      searchParams.language = language;
    }

    if (timeRange && timeRange !== '') {
      searchParams.timeRange = timeRange;
    }

    const result = await searxngServer.client.search(searchParams);

    res.json({
      query: q,
      category,
      language,
      timeRange,
      page: searchParams.page,
      number_of_results: result.results ? result.results.length : 0,
      results: result.results || [],
      infoboxes: result.infoboxes || [],
      suggestions: result.suggestions || [],
      unresponsive_engines: result.unresponsive_engines || [],
    });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Search failed. Please try again.' });
  }
});

// هر مسیر دیگری به index.html برود (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 App listening on port ${PORT}`);
});

// خاموشی تمیز
process.on('SIGTERM', async () => {
  if (searxngServer && searxngServer.stop) {
    await searxngServer.stop();
  }
  process.exit(0);
});