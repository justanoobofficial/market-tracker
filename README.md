# Market Tracker NG

A comprehensive market price tracking application for Nigeria, featuring real-time price monitoring, analytics, and crowdsourced data collection.

## 🌟 Features

- **Real-time Price Tracking**: Monitor food and commodity prices across Nigerian markets
- **Interactive Map**: Visualize price data geographically
- **Analytics Dashboard**: Price trends, averages, and market insights
- **Crowdsourced Updates**: Community-driven price submissions
- **User Authentication**: Secure login with Google
- **Export Functionality**: CSV/JSON data export
- **Mobile Responsive**: Works on all devices
- **API Integration**: Connects to external data sources

## 🚀 Quick Start

### Frontend Only (Current Setup)
1. Open `index.html` in your browser
2. The app uses Firebase for data storage
3. Prices are currently crowdsourced

### With Backend API (Recommended)
1. Install Node.js dependencies:
   ```bash
   npm install
   ```

2. Start the backend server:
   ```bash
   npm start
   # or for development:
   npm run dev
   ```

3. Open `index.html` in your browser
4. The app will now fetch data from APIs

## 📊 Data Sources

### Current Sources
- **Crowdsourced Data**: User submissions via web form
- **Sample Market Data**: Pre-loaded Nigerian market prices
- **API Integration**: Ready for external data sources

### Adding Real Data Sources

See `DATA_SOURCES_GUIDE.md` for comprehensive instructions on integrating:

- **Stock Market APIs** (Alpha Vantage, Yahoo Finance)
- **Nigerian Government Data** (NBS, Ministry of Agriculture)
- **Web Scraping** (Market websites, agricultural boards)
- **Commercial Data Providers** (Bloomberg, Refinitiv)

## 🛠️ API Endpoints (Backend Server)

When running the backend server on port 3001:

- `GET /api/health` - Server health check
- `GET /api/stocks/:symbol` - Stock price data
- `GET /api/nigerian-markets` - Nigerian market prices
- `GET /api/government-data` - Government statistics
- `GET /api/scrape?url=...` - Web scraping utility

## 🔧 Configuration

### Firebase Setup
1. Create a Firebase project at https://console.firebase.google.com/
2. Enable Firestore Database
3. Enable Authentication with Google provider
4. Copy your config to `script.js`

### API Keys
Add your API keys to the backend server:
```javascript
const API_KEYS = {
  ALPHA_VANTAGE: 'your_alpha_vantage_key',
  // Add other keys
};
```

Or use environment variables:
```bash
export ALPHA_VANTAGE_KEY=your_key_here
```

## 📱 Usage

1. **Browse Prices**: Use filters to find specific items
2. **View on Map**: See price locations geographically
3. **Check Trends**: Analyze price changes over time
4. **Submit Prices**: Login and contribute data
5. **Export Data**: Download price data for analysis

## 🏗️ Architecture

```
Frontend (HTML/CSS/JS)
├── Firebase Auth (User management)
├── Firestore (Data storage)
└── Chart.js + Leaflet (Visualization)

Backend (Node.js/Express) - Optional
├── API integrations
├── Web scraping
└── Data processing
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add your data source integration
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 📞 Support

- **Issues**: GitHub Issues
- **Discussions**: GitHub Discussions
- **Documentation**: `DATA_SOURCES_GUIDE.md`

## 🎯 Roadmap

- [ ] Real-time price alerts
- [ ] Advanced analytics
- [ ] Mobile app
- [ ] Multi-language support
- [ ] Integration with more Nigerian data sources
- [ ] Machine learning price predictions

---

**Built with ❤️ for Nigerian markets**