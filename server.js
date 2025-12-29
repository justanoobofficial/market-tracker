const express = require('express');
const cors = require('cors');
const axios = require('axios');
const cheerio = require('cheerio');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// API Keys (move to environment variables in production)
const API_KEYS = {
  ALPHA_VANTAGE: process.env.ALPHA_VANTAGE_KEY || 'YOUR_API_KEY',
  // Add other API keys here
};

// Routes

// Stock prices endpoint
app.get('/api/stocks/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const response = await axios.get(
      `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${API_KEYS.ALPHA_VANTAGE}`
    );

    if (response.data['Global Quote']) {
      res.json({
        symbol: symbol.toUpperCase(),
        price: parseFloat(response.data['Global Quote']['05. price']),
        change: parseFloat(response.data['Global Quote']['09. change']),
        changePercent: parseFloat(response.data['Global Quote']['10. change percent'].replace('%', '')),
        timestamp: new Date()
      });
    } else {
      res.status(404).json({ error: 'Stock not found' });
    }
  } catch (error) {
    console.error('Stock API error:', error);
    res.status(500).json({ error: 'Failed to fetch stock data' });
  }
});

// Nigerian market data (example scraping)
app.get('/api/nigerian-markets', async (req, res) => {
  try {
    // Example: Scrape from a market website
    // Replace with actual Nigerian market websites

    // For now, return sample data
    const marketData = [
      {
        item: 'Rice (50kg bag)',
        price: 45000,
        market: 'Mile 12 Market',
        state: 'Lagos',
        category: 'Grains & Cereals',
        source: 'Sample Data'
      },
      {
        item: 'Tomatoes (1 basket)',
        price: 2500,
        market: 'Oyingbo Market',
        state: 'Lagos',
        category: 'Vegetables',
        source: 'Sample Data'
      }
      // Add more sample data
    ];

    res.json(marketData);
  } catch (error) {
    console.error('Market data error:', error);
    res.status(500).json({ error: 'Failed to fetch market data' });
  }
});

// Government data endpoint
app.get('/api/government-data', async (req, res) => {
  try {
    // Example: Fetch from Nigerian Bureau of Statistics
    // This would require actual API access

    // For now, return sample government data
    const governmentData = [
      {
        item: 'Consumer Price Index',
        price: 100,
        market: 'National Average',
        state: 'Nigeria',
        category: 'Economic Indicators',
        source: 'NBS (Sample)'
      }
    ];

    res.json(governmentData);
  } catch (error) {
    console.error('Government data error:', error);
    res.status(500).json({ error: 'Failed to fetch government data' });
  }
});

// Web scraping endpoint (example)
app.get('/api/scrape', async (req, res) => {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({ error: 'URL parameter required' });
    }

    // Basic web scraping (be respectful and check terms of service)
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'MarketTrackerNG/1.0 (Educational Project)'
      }
    });

    const $ = cheerio.load(response.data);

    // Extract price data (this is highly site-specific)
    const prices = [];
    $('.price-item').each((i, elem) => {
      const item = $(elem).find('.item-name').text();
      const price = parseFloat($(elem).find('.price').text().replace(/[^0-9.]/g, ''));

      if (item && price) {
        prices.push({ item, price });
      }
    });

    res.json({ url, prices, scrapedAt: new Date() });

  } catch (error) {
    console.error('Scraping error:', error);
    res.status(500).json({ error: 'Failed to scrape website' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date(),
    version: '1.0.0'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Market Tracker API server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;