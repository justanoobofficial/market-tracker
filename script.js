// Firebase config - REPLACE WITH YOUR OWN FIREBASE PROJECT CONFIG
// IMPORTANT: Make sure to enable Authentication in Firebase Console
// Go to Firebase Console > Authentication > Sign-in method > Enable Google
const firebaseConfig = {
  apiKey: "AIzaSyDRwOAyaJxsjmLs0-fMe9RdhWWYJhGKNmA",
  authDomain: "nigeria-market-tracker.firebaseapp.com",
  projectId: "nigeria-market-tracker",
  storageBucket: "nigeria-market-tracker.firebasestorage.app",
  messagingSenderId: "301278131454",
  appId: "1:301278131454:web:d9bbf718dbc500e44a61af",
  measurementId: "G-0VV7CX6EF8"
};
const app = firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

// Enable anonymous authentication for price submissions (optional)
// Uncomment if you want users to submit prices
/*
auth.signInAnonymously().catch((error) => {
  console.error('Anonymous auth error:', error);
});

// Listen for auth state changes
auth.onAuthStateChanged((user) => {
  if (user) {
    console.log('✅ User signed in:', user.uid);
  } else {
    console.log('❌ User signed out');
  }
});
*/

// API Keys (you'll need to get these from the services)
// const ALPHA_VANTAGE_API_KEY = 'YOUR_API_KEY_HERE';
// const YAHOO_FINANCE_API_KEY = 'YOUR_API_KEY_HERE';

// Stock price fetching functions
async function fetchStockPrice(symbol) {
  try {
    // Try backend API first
    const response = await fetch(`http://localhost:3001/api/stocks/${symbol}`);
    if (response.ok) {
      const data = await response.json();
      return {
        symbol: data.symbol,
        price: data.price,
        change: data.change,
        changePercent: data.changePercent,
        timestamp: new Date(data.timestamp),
        source: 'Backend API'
      };
    }
  } catch (error) {
    console.log('Backend API not available for stocks, using direct API');
  }

  // Fallback to direct API call (requires API key)
  try {
    const response = await fetch(`https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${ALPHA_VANTAGE_API_KEY || 'demo'}`);
    const data = await response.json();

    if (data['Global Quote']) {
      const price = parseFloat(data['Global Quote']['05. price']);
      const change = parseFloat(data['Global Quote']['09. change']);
      const changePercent = parseFloat(data['Global Quote']['10. change percent'].replace('%', ''));

      return {
        symbol: symbol.toUpperCase(),
        price: price,
        change: change,
        changePercent: changePercent,
        timestamp: new Date(),
        source: 'Alpha Vantage (Direct)'
      };
    }
  } catch (error) {
    console.error('Error fetching stock price:', error);
  }
  return null;
}

// Nigerian market data sources (you can integrate these)
async function fetchNigerianMarketData() {
  try {
    // Try to fetch from backend API first
    const response = await fetch('http://localhost:3001/api/nigerian-markets');
    if (response.ok) {
      const data = await response.json();
      console.log('Fetched data from backend API');
      return data;
    }
  } catch (error) {
    console.log('Backend API not available, using sample data');
  }

  // Fallback to sample data
  const sampleData = [
    { item: 'Rice (1 bag)', price: 45000, market: 'Mile 12 Market', state: 'Lagos', category: 'Grains & Cereals' },
    { item: 'Tomatoes (1 basket)', price: 2500, market: 'Oyingbo Market', state: 'Lagos', category: 'Vegetables' },
    { item: 'Yam (1 tuber)', price: 1200, market: 'Bodija Market', state: 'Oyo', category: 'Vegetables' },
    { item: 'Palm Oil (1 litre)', price: 800, market: 'Ariaria International Market', state: 'Abia', category: 'Oils & Fats' },
    { item: 'Garri (1 bag)', price: 15000, market: 'Onitsha Main Market', state: 'Anambra', category: 'Grains & Cereals' },
    { item: 'Chicken (1 kg)', price: 3500, market: 'Kasuwar Kwari Market', state: 'Kano', category: 'Proteins' },
    { item: 'Plantain (1 bunch)', price: 800, market: 'Zaki Biam Yam Market', state: 'Benue', category: 'Fruits' },
    { item: 'Groundnut Oil (1 litre)', price: 1200, market: 'Watt Market', state: 'Cross River', category: 'Oils & Fats' },
    { item: 'Cow Meat (1 kg)', price: 4200, market: 'Wuse Market', state: 'FCT', category: 'Proteins' },
    { item: 'Fresh Fish (1 kg)', price: 3800, market: 'Oil Mill Market', state: 'Rivers', category: 'Proteins' }
  ];

  // Add some price variation to simulate real market fluctuations
  return sampleData.map(item => ({
    ...item,
    price: item.price + Math.floor(Math.random() * 1000 - 500) // ±₦500 variation
  }));
}

// Alternative: Web scraping approach (requires backend/server)
async function scrapeMarketPrices() {
  // This would require a backend service to avoid CORS issues
  // Example structure for scraping:

  /*
  const markets = [
    {
      name: 'Lagos Central Market',
      url: 'https://example-market-site.com/lagos',
      selector: '.price-item'
    }
  ];

  for (const market of markets) {
    try {
      const response = await fetch(`/api/scrape?url=${encodeURIComponent(market.url)}`);
      const data = await response.json();
      // Process scraped data...
    } catch (error) {
      console.error('Scraping error:', error);
    }
  }
  */
}

// Integration with Nigerian government data
async function fetchGovernmentMarketData() {
  try {
    // Try backend API first
    const response = await fetch('http://localhost:3001/api/government-data');
    if (response.ok) {
      const data = await response.json();
      console.log('Fetched government data from backend API');
      return data;
    }
  } catch (error) {
    console.log('Backend API not available for government data');
  }

  // Fallback: return empty array or sample data
  // In production, you would implement direct API calls here
  return [];
}

// Function to update prices from external sources
async function updatePricesFromAPIs() {
  // Skip if no internet connection or if we're in offline mode
  if (!navigator.onLine) {
    console.log('Skipping API updates - offline');
    return;
  }

  console.log('Fetching latest prices from APIs...');

  try {
    // Fetch Nigerian market data
    const marketData = await fetchNigerianMarketData();
    console.log(`Fetched ${marketData.length} market prices`);

    // Fetch government data (if available)
    const governmentData = await fetchGovernmentMarketData();
    console.log(`Fetched ${governmentData.length} government prices`);

    // Combine all data sources
    const allData = [...marketData, ...governmentData];

    // Add market data to Firebase
    let addedCount = 0;
    for (const item of allData) {
      await db.collection('prices').add({
        ...item,
        timestamp: new Date(),
        source: 'API',
        submittedBy: 'system',
        submittedByName: 'Automated System'
      });
      addedCount++;
    }

    console.log(`Added ${addedCount} prices to database`);

    // Example: Fetch some stock prices (uncomment when you have API keys)
    /*
    const stocks = ['AAPL', 'GOOGL', 'MSFT', 'TSLA'];
    for (const symbol of stocks) {
      const stockData = await fetchStockPrice(symbol);
      if (stockData) {
        await db.collection('prices').add({
          item: `${symbol} Stock`,
          category: 'Stocks',
          price: stockData.price,
          state: 'Global',
          market: 'Stock Exchange',
          timestamp: new Date(),
          source: stockData.source,
          change: stockData.change,
          changePercent: stockData.changePercent,
          submittedBy: 'system',
          submittedByName: 'Automated System'
        });
        addedCount++;
      }
    }
    */

    if (addedCount > 0) {
      alert(`Successfully updated ${addedCount} prices from APIs!`);
      loadPrices(); // Refresh the display
    }

  } catch (error) {
    console.error('Error updating prices from APIs:', error);
    // Don't show alert for automatic updates, just log the error
    // alert('Error updating prices from APIs. Check console for details.');
  }
}

// Auto-update prices every hour
function startAutoUpdate() {
  // Update immediately
  updatePricesFromAPIs();

  // Then update every hour
  setInterval(updatePricesFromAPIs, 60 * 60 * 1000); // 1 hour
}

// States & markets
const nigeriaStates = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
  "FCT",
];

// Food categories
const foodCategories = [
  "Grains & Cereals",
  "Vegetables",
  "Fruits",
  "Proteins",
  "Dairy",
  "Oils & Fats",
  "Spices & Seasonings",
  "Beverages",
  "Snacks",
  "Other"
];

const stateToMarkets = {
  Lagos: [
    "Mile 12 Market",
    "Oyingbo Market",
    "Balogun Market",
    "Computer Village",
    "Ladipo Market",
    "Idumota Market",
    "Alaba International Market",
    "Mushin Market",
    "Daleko Market",
    "Oshodi Market",
    "Lekki Market",
    "Isale Eko Market",
    "Ketu Market",
    "Agege Market",
    "Ikeja Market"
  ],
  Anambra: ["Onitsha Main Market", "Nkpor Market", "Nnewi Market"],
  Abia: ["Ariaria International Market", "Ekeoha Shopping Centre Market", "Aba Main Market"],
  Oyo: ["Bodija Market", "Sango Market", "Oja Oba Market"],
  Kano: ["Kasuwar Kwari Market", "Kurmi Market", "Sabon Gari Market"],
  Benue: ["Zaki Biam Yam Market", "Wurukum Market"],
  "Cross River": ["Watt Market", "Ekpo Abasi Market"],
  FCT: ["Wuse Market", "Garki Market", "Utako Market", "Karu Market", "Jabi Market", "Maitama Market"],
  Rivers: ["Oil Mill Market", "Mile 1 Market", "Rumuokoro Market"],
  Kwara: ["Offa Market", "Ilorin Central Market"],
  Bauchi: ["Muda Lawal Market", "Yandoka Market"],
  Ebonyi: ["Abakpa Market", "Ezzamgbo Market"],
  Kebbi: ["Birnin Kebbi Market", "Gwandu Market"],
  Kaduna: ["Kafanchan Market", "Zaria Market", "Kaduna Central Market"],
  Edo: ["Oka Market", "Ring Road Market"],
  Delta: ["Warri Market", "Sapele Market"],
  Imo: ["Eke Ukwu Market", "Owerri Market"],
  Ondo: ["Okitipupa Market", "Akure Market"],
  Osun: ["Oja Tuntun Market", "Ife Market"],
  Ogun: ["Abeokuta Market", "Sango Ota Market"],
  Plateau: ["Jos Main Market", "Bukuru Market"],
  Sokoto: ["Sokoto Central Market", "Tambuwal Market"],
  Katsina: ["Katsina Central Market", "Daura Market"],
  Jigawa: ["Dutse Market", "Hadejia Market"],
  Gombe: ["Gombe Central Market", "Bajoga Market"],
  Taraba: ["Jalingo Market", "Wukari Market"],
  Yobe: ["Damaturu Market", "Potiskum Market"],
  Borno: ["Maiduguri Market", "Bama Market"],
  Adamawa: ["Yola Market", "Mubi Market"],
  Bayelsa: ["Yenagoa Market", "Brass Market"],
  Nasarawa: ["Lafia Market", "Keffi Market"],
  Niger: ["Minna Market", "Suleja Market"],
  Ekiti: ["Ado Ekiti Market", "Ikere Market"],
  Kogi: ["Lokoja Market", "Okene Market"],
  Zamfara: ["Gusau Market", "Kaura Namoda Market"]
};

// Populate state dropdowns
const stateSelect = document.getElementById("stateSelect");
const itemState = document.getElementById("itemState");
const categorySelect = document.getElementById("categorySelect");
const itemCategory = document.getElementById("itemCategory");

nigeriaStates.forEach((s) => {
  stateSelect.innerHTML += `<option value="${s}">${s}</option>`;
  itemState.innerHTML += `<option value="${s}">${s}</option>`;
});

foodCategories.forEach((c) => {
  categorySelect.innerHTML += `<option value="${c}">${c}</option>`;
  itemCategory.innerHTML += `<option value="${c}">${c}</option>`;
});

const marketSelect = document.getElementById("marketSelect");
const itemMarket = document.getElementById("itemMarket");

stateSelect.addEventListener("change", updateMarkets);
itemState.addEventListener("change", updateMarketsForm);

function updateMarkets() {
  const markets = stateToMarkets[stateSelect.value] || [];
  marketSelect.innerHTML = `<option value="">All Markets</option>`;
  markets.forEach(
    (m) => (marketSelect.innerHTML += `<option value="${m}">${m}</option>`)
  );
  loadPrices();
}
function updateMarketsForm() {
  const markets = stateToMarkets[itemState.value] || [];
  itemMarket.innerHTML = `<option value="">Select Market</option>`;
  markets.forEach(
    (m) => (itemMarket.innerHTML += `<option value="${m}">${m}</option>`)
  );
}

// Load prices from Firebase
const priceCards = document.getElementById("priceCards");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

// Firebase-only implementation for production

// Global variables for pagination
let allPrices = [];
let currentView = 'preview'; // 'preview' or 'full'
let currentPage = 1;
let itemsPerPage = 20;

// Modified loadPrices to support pagination
async function loadPrices(view = 'preview') {
  currentView = view;

  // Show loading state
  const originalText = searchBtn.textContent;
  searchBtn.disabled = true;

  priceCards.innerHTML = '<div class="loading-card">Loading prices...</div>';
  priceCards.classList.add('loading');

  try {
    if (allPrices.length === 0) {
      // Load all prices from Firebase once
      console.log('🔄 Loading all prices from Firebase...');

      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Firebase timeout')), 10000)
      );

      const firebasePromise = db
        .collection("prices")
        .orderBy("timestamp", "desc")
        .get();

      const snapshot = await Promise.race([firebasePromise, timeoutPromise]);

      console.log(`📈 Retrieved ${snapshot.size} documents from Firebase`);
      allPrices = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }));
    }

    let prices = [...allPrices];

    // Apply filters
    const state = stateSelect.value;
    const market = marketSelect.value;
    const category = categorySelect.value;
    const search = searchInput.value.toLowerCase();

    console.log(`🔍 Filtering with: state="${state}", market="${market}", category="${category}", search="${search}"`);

    prices = prices.filter(
      (p) =>
        (!state || p.state === state) &&
        (!market || p.market === market) &&
        (!category || p.category === category) &&
        (!search || p.item.toLowerCase().includes(search))
    );

    console.log(`✅ Filtered results: ${prices.length} items`);

    // Pagination logic
    let displayPrices = prices;
    let showPagination = false;

    if (currentView === 'preview') {
      displayPrices = prices.slice(0, 5); // Show only first 5
    } else {
      // Full view with pagination
      const startIndex = (currentPage - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      displayPrices = prices.slice(startIndex, endIndex);
      showPagination = prices.length > itemsPerPage;
    }

    // Display prices
    priceCards.innerHTML = "";
    if (displayPrices.length === 0) {
      priceCards.innerHTML = '<div class="no-data">No prices found for the selected filters.</div>';
    } else {
      displayPrices.forEach((p) => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `<h3>${p.item}</h3><p>₦${p.price.toLocaleString()}</p><p class="category">${p.category || 'Other'}</p><p>${p.market}, ${p.state}</p><p class="timestamp">${new Date(p.timestamp.seconds ? p.timestamp.seconds * 1000 : p.timestamp).toLocaleDateString()}</p>`;

        // Add watchlist button
        const watchBtn = document.createElement('button');
        watchBtn.className = 'watchlist-btn';
        watchBtn.textContent = watchlist.includes(p.item) ? '⭐' : '☆';
        watchBtn.onclick = () => {
          toggleWatchlist(p.item);
          watchBtn.textContent = watchlist.includes(p.item) ? '⭐' : '☆';
        };
        card.appendChild(watchBtn);

        // Add comparison button
        const compareBtn = document.createElement('button');
        compareBtn.className = 'compare-btn';
        compareBtn.textContent = 'Compare';
        compareBtn.onclick = () => addToComparison(p);
        card.appendChild(compareBtn);

        priceCards.appendChild(card);
      });

      // Add "See More" button for preview
      if (currentView === 'preview' && prices.length > 5) {
        const seeMoreContainer = document.createElement('div');
        seeMoreContainer.className = 'see-more-container';
        seeMoreContainer.innerHTML = `
          <button id="seeMoreBtn" class="see-more-btn">
            See All ${prices.length} Items →
          </button>
        `;
        priceCards.appendChild(seeMoreContainer);

        // Add event listener
        document.getElementById('seeMoreBtn').addEventListener('click', () => {
          switchToFullView();
        });
      }

      // Add pagination for full view
      if (showPagination) {
        addPaginationControls(prices.length);
      }
    }

    updateMap(displayPrices);
    updateChart(displayPrices);
    updateAnalytics(displayPrices);

    // Update search status
    updateSearchStatus(search);
  } catch (error) {
    console.error("Error loading prices:", error);

    // Provide specific error messages for different types of errors
    let errorMessage = 'Error loading prices. Please try again.';

    if (error.code === 'unavailable' || error.message.includes('network')) {
      errorMessage = 'Network connection issue. Please check your internet connection and try again.';
    } else if (error.code === 'permission-denied') {
      errorMessage = 'Access denied. Please check your permissions.';
    } else if (error.message.includes('QUIC')) {
      errorMessage = 'Connection issue with database. Please refresh the page or try again later.';
    }

    priceCards.innerHTML = `<div class="error">${errorMessage}</div>`;
  } finally {
    priceCards.classList.remove('loading');
    searchBtn.textContent = originalText;
    searchBtn.disabled = false;
  }
}

stateSelect.addEventListener("change", loadPrices);
marketSelect.addEventListener("change", loadPrices);
categorySelect.addEventListener("change", loadPrices);
// Removed: searchInput.addEventListener("input", loadPrices);
document.getElementById("searchBtn").addEventListener("click", loadPrices);
// Allow search on Enter key press
searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    loadPrices();
  }
});

// Clear search functionality
document.getElementById("clearBtn").addEventListener("click", clearSearch);

function clearSearch() {
  searchInput.value = "";
  stateSelect.value = "";
  marketSelect.value = "";
  categorySelect.value = "";
  loadPrices();
}

// Debug function to check database contents
async function debugDatabase() {
  try {
    console.log('=== DATABASE DEBUG ===');

    // Check auth state
    const user = auth.currentUser;
    console.log('Current user:', user ? user.email : 'Not logged in');

    let prices = [];
    let source = '';

    // Firebase-only implementation
    const snapshot = await db.collection("prices").get();
    prices = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
    source = 'Firebase';

    console.log(`Total documents in ${source}: ${prices.length}`);

    if (prices.length > 0) {
      console.log('First 10 items:');
      prices.slice(0, 10).forEach((price, index) => {
        console.log(`${index + 1}. ${price.item} - ₦${price.price} (${price.category})`);
      });

      // Check for meat items specifically
      const meatItems = prices.filter(price => {
        const item = price.item.toLowerCase();
        return item.includes('meat') || item.includes('chicken') || item.includes('fish') || item.includes('egg');
      });

      console.log(`\nMeat/Protein items found: ${meatItems.length}`);
      meatItems.forEach((price, index) => {
        console.log(`  ${index + 1}. ${price.item} - ₦${price.price}`);
      });

      // Check for egg specifically
      const eggItems = prices.filter(price => {
        const item = price.item.toLowerCase();
        return item.includes('egg');
      });
      console.log(`\nEgg items found: ${eggItems.length}`);
      eggItems.forEach((price, index) => {
        console.log(`  ${index + 1}. ${price.item} - ₦${price.price}`);
      });


      console.log('No documents found - database is empty!');
      console.log('Data will be seeded automatically on page load for public access');
      // Removed manual test data addition for public website
    }
    console.log('=== END DEBUG ===');
  } catch (error) {
    console.error('Debug error:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
  }
}

// Force seed data on every page load for public access
async function forceSeedData() {
  console.log('🚀 Checking if data needs seeding...');

  try {
    // Check if we already have data
    const snapshot = await db.collection("prices").limit(1).get();

    if (snapshot.empty) {
      console.log('📊 No data found, seeding sample data...');
      await seedSampleData();
      console.log('✅ Public data seeded successfully');
    } else {
      console.log('✅ Data already exists, skipping seeding');
    }
  } catch (error) {
    console.error('❌ Force seed error:', error);
  }
}

// Call force seed after a delay
setTimeout(forceSeedData, 2000);

// Export functions
document.getElementById("exportCSV").addEventListener("click", exportToCSV);
document.getElementById("exportJSON").addEventListener("click", exportToJSON);
document.getElementById("updateFromAPI").addEventListener("click", updatePricesFromAPIs);

async function exportToCSV() {
  try {
    const snapshot = await db.collection("prices").orderBy("timestamp", "desc").get();
    const prices = snapshot.docs.map(doc => doc.data());

    const csvContent = [
      ["Item", "Category", "Price (₦)", "State", "Market", "Date"],
      ...prices.map(p => [
        p.item,
        p.category || "Other",
        p.price,
        p.state,
        p.market,
        new Date(p.timestamp.seconds * 1000).toLocaleDateString()
      ])
    ].map(row => row.map(field => `"${field}"`).join(",")).join("\n");

    downloadFile(csvContent, "market_prices.csv", "text/csv");
  } catch (error) {
    console.error("Error exporting CSV:", error);
    alert("Error exporting data. Please try again.");
  }
}

async function exportToJSON() {
  try {
    const snapshot = await db.collection("prices").orderBy("timestamp", "desc").get();
    const prices = snapshot.docs.map(doc => ({
      ...doc.data(),
      timestamp: new Date(doc.data().timestamp.seconds * 1000).toISOString()
    }));

    const jsonContent = JSON.stringify(prices, null, 2);
    downloadFile(jsonContent, "market_prices.json", "application/json");
  } catch (error) {
    console.error("Error exporting JSON:", error);
    alert("Error exporting data. Please try again.");
  }
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function updateSearchStatus(searchTerm) {
  const statusDiv = document.getElementById("searchStatus");
  const state = stateSelect.value;
  const market = marketSelect.value;
  const category = categorySelect.value;

  let statusText = "Showing all prices";

  if (searchTerm) {
    statusText = `Searching for "${searchTerm}"`;
  }

  const filters = [];
  if (category) filters.push(`Category: ${category}`);
  if (state) filters.push(`State: ${state}`);
  if (market) filters.push(`Market: ${market}`);

  if (filters.length > 0) {
    statusText += ` • Filtered by: ${filters.join(", ")}`;
  }

  statusDiv.textContent = statusText;
}

// Notifications
async function requestNotificationPermission() {
  if ('Notification' in window) {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  return false;
}

function showNotification(title, body) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, {
      body: body,
      icon: '/favicon.ico' // You can add a favicon
    });
  }
}

// Show error message to user
function showError(message) {
  console.error('❌ Error:', message);
  // You can enhance this to show a user-friendly error message on the page
  alert('Error: ' + message);
}

// Watchlist functionality
let watchlist = JSON.parse(localStorage.getItem('marketWatchlist') || '[]');

function toggleWatchlist(itemName) {
  const index = watchlist.indexOf(itemName);
  if (index > -1) {
    watchlist.splice(index, 1);
  } else {
    watchlist.push(itemName);
  }

  // Save to localStorage (since Firebase auth is disabled)
  localStorage.setItem('marketWatchlist', JSON.stringify(watchlist));

  updateWatchlistDisplay();
}

function updateWatchlistDisplay() {
  const watchlistContainer = document.getElementById('watchlistItems');
  if (!watchlistContainer) return;

  watchlistContainer.innerHTML = '';
  watchlist.forEach(item => {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'watchlist-item';
    itemDiv.innerHTML = `
      <span>${item}</span>
      <button onclick="toggleWatchlist('${item}')">❌</button>
    `;
    watchlistContainer.appendChild(itemDiv);
  });
}

// Price comparison feature
let comparisonItems = [];

function addToComparison(itemData) {
  if (comparisonItems.length >= 4) {
    alert('Maximum 4 items for comparison');
    return;
  }

  if (!comparisonItems.find(item => item.item === itemData.item && item.market === itemData.market)) {
    comparisonItems.push(itemData);
    updateComparisonDisplay();

    // Save to localStorage (since Firebase auth is disabled)
    localStorage.setItem('marketComparison', JSON.stringify(comparisonItems));
  }
}

function removeFromComparison(index) {
  comparisonItems.splice(index, 1);
  updateComparisonDisplay();

  // Save to localStorage (since Firebase auth is disabled)
  localStorage.setItem('marketComparison', JSON.stringify(comparisonItems));
}

function updateComparisonDisplay() {
  const comparisonContainer = document.getElementById('comparisonContainer');
  if (!comparisonContainer) return;

  comparisonContainer.innerHTML = '';

  if (comparisonItems.length === 0) {
    comparisonContainer.innerHTML = '<p>No items selected for comparison</p>';
    return;
  }

  const table = document.createElement('table');
  table.className = 'comparison-table';

  // Header
  const header = table.createTHead();
  const headerRow = header.insertRow();
  ['Item', 'Market', 'State', 'Price', 'Category', 'Action'].forEach(text => {
    const th = document.createElement('th');
    th.textContent = text;
    headerRow.appendChild(th);
  });

  // Data
  const tbody = table.createTBody();
  comparisonItems.forEach((item, index) => {
    const row = tbody.insertRow();
    [item.item, item.market, item.state, `₦${item.price.toLocaleString()}`, item.category || 'Other'].forEach(text => {
      const cell = row.insertCell();
      cell.textContent = text;
    });

    const actionCell = row.insertCell();
    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Remove';
    removeBtn.onclick = () => removeFromComparison(index);
    actionCell.appendChild(removeBtn);
  });

  comparisonContainer.appendChild(table);
}

// Switch to full view
function switchToFullView() {
  currentView = 'full';
  currentPage = 1;

  // Update UI for full view
  document.querySelector('h1').textContent = 'All Market Prices';
  document.getElementById('prices').querySelector('h2').textContent = 'All Market Prices';

  // Show search and filters prominently
  document.querySelector('.filters').style.display = 'block';
  document.getElementById('searchInput').focus();

  // Hide other sections temporarily
  document.getElementById('watchlist').style.display = 'none';
  document.getElementById('comparison').style.display = 'none';
  document.getElementById('map').style.display = 'none';
  document.getElementById('trends').style.display = 'none';
  document.getElementById('analytics').style.display = 'none';

  // Add back button
  const backBtn = document.createElement('button');
  backBtn.id = 'backBtn';
  backBtn.className = 'back-btn';
  backBtn.textContent = '← Back to Preview';
  backBtn.onclick = switchToPreview;

  const pricesSection = document.getElementById('prices');
  pricesSection.insertBefore(backBtn, pricesSection.querySelector('h2').nextSibling);

  loadPrices('full');
}

// Switch back to preview
function switchToPreview() {
  currentView = 'preview';

  // Update UI for preview
  document.querySelector('h1').textContent = 'Real-Time Prices & Stock Info Across Nigeria';
  document.getElementById('prices').querySelector('h2').textContent = 'Current Prices';

  // Show all sections
  document.getElementById('watchlist').style.display = 'block';
  document.getElementById('comparison').style.display = 'block';
  document.getElementById('map').style.display = 'block';
  document.getElementById('trends').style.display = 'block';
  document.getElementById('analytics').style.display = 'block';

  // Remove back button
  const backBtn = document.getElementById('backBtn');
  if (backBtn) backBtn.remove();

  loadPrices('preview');
}

// Add pagination controls
function addPaginationControls(totalItems) {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  if (totalPages <= 1) return;

  const paginationContainer = document.createElement('div');
  paginationContainer.className = 'pagination-container';

  // Previous button
  if (currentPage > 1) {
    const prevBtn = document.createElement('button');
    prevBtn.textContent = '← Previous';
    prevBtn.onclick = () => changePage(currentPage - 1);
    paginationContainer.appendChild(prevBtn);
  }

  // Page numbers
  const startPage = Math.max(1, currentPage - 2);
  const endPage = Math.min(totalPages, currentPage + 2);

  for (let i = startPage; i <= endPage; i++) {
    const pageBtn = document.createElement('button');
    pageBtn.textContent = i;
    pageBtn.className = i === currentPage ? 'active' : '';
    pageBtn.onclick = () => changePage(i);
    paginationContainer.appendChild(pageBtn);
  }

  // Next button
  if (currentPage < totalPages) {
    const nextBtn = document.createElement('button');
    nextBtn.textContent = 'Next →';
    nextBtn.onclick = () => changePage(currentPage + 1);
    paginationContainer.appendChild(nextBtn);
  }

  priceCards.appendChild(paginationContainer);
}

// Change page
function changePage(page) {
  currentPage = page;
  loadPrices('full');
}

let lastPrices = {};

async function checkPriceAlerts() {
  if (!auth.currentUser) return;

  try {
    const snapshot = await db.collection("prices")
      .where("submittedBy", "!=", auth.currentUser.uid)
      .orderBy("submittedBy")
      .orderBy("timestamp", "desc")
      .limit(50)
      .get();

    const currentPrices = {};
    snapshot.docs.forEach(doc => {
      const data = doc.data();
      const key = `${data.item}-${data.market}-${data.state}`;
      if (!currentPrices[key] || data.timestamp > currentPrices[key].timestamp) {
        currentPrices[key] = data;
      }
    });

    // Check for significant changes
    Object.keys(currentPrices).forEach(key => {
      const current = currentPrices[key];
      const last = lastPrices[key];

      if (last && Math.abs(current.price - last.price) / last.price > 0.1) { // 10% change
        const change = ((current.price - last.price) / last.price * 100).toFixed(1);
        showNotification(
          `Price Alert: ${current.item}`,
          `${current.item} price ${change > 0 ? 'increased' : 'decreased'} by ${Math.abs(change)}% in ${current.market}, ${current.state}`
        );
      }
    });

    lastPrices = currentPrices;
  } catch (error) {
    console.error("Error checking price alerts:", error);
  }
}

// Initialize notifications and periodic checks
document.addEventListener('DOMContentLoaded', async () => {
  await requestNotificationPermission();
  // Only check alerts once per session, not every 30 seconds
  checkPriceAlerts();

  // Initialize watchlist display
  updateWatchlistDisplay();

  // Start auto-updating prices from APIs (disabled - no backend available)
  // startAutoUpdate();
});

// Crowdsourced form
document.getElementById("updateForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = document.getElementById("updateForm");
  const submitBtn = form.querySelector('button[type="submit"]');

  const item = document.getElementById("itemName").value;
  const category = document.getElementById("itemCategory").value;
  const price = Number(document.getElementById("itemPrice").value);
  const state = document.getElementById("itemState").value;
  const market = document.getElementById("itemMarket").value;

  if (!item || !category || !price || !state || !market) {
    alert("Please fill all fields!");
    return;
  }

  // Show loading state
  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";

  try {
    const user = auth.currentUser;
    if (!user) {
      alert("Please login to submit prices.");
      return;
    }

    await db.collection("prices").add({
      item,
      category,
      price,
      state,
      market,
      timestamp: new Date(),
      submittedBy: user.uid,
      submittedByName: user.displayName || user.email
    });
    alert("Price submitted successfully!");
    form.reset();
    loadPrices();
  } catch (error) {
    console.error("Error submitting price:", error);
    alert("Error submitting price. Please try again.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit";
  }
});

// Seed sample data button
document.getElementById("seedDataBtn").addEventListener("click", async () => {
  const btn = document.getElementById("seedDataBtn");
  const originalText = btn.textContent;

  btn.disabled = true;
  btn.textContent = "🌱 Seeding...";

  try {
    await seedSampleData();
  } catch (error) {
    console.error("Error seeding data:", error);
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
});

// Debug database button
document.getElementById("debugBtn").addEventListener("click", async () => {
  const btn = document.getElementById("debugBtn");
  const originalText = btn.textContent;

  btn.disabled = true;
  btn.textContent = "🔍 Checking...";

  try {
    await debugDatabase();
    alert("Check the browser console (F12) for database debug information!");
  } catch (error) {
    console.error("Error debugging:", error);
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
});

// Map
let map = L.map("mapContainer").setView([9.082, 8.6753], 6); // Nigeria center
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 18,
}).addTo(map);

let markers = [];
function updateMap(prices) {
  markers.forEach((m) => map.removeLayer(m));
  markers = [];
  prices.forEach((p) => {
    const coords = getMarketCoords(p.market) || [9.082, 8.6753]; // fallback
    const marker = L.circleMarker(coords, {
      radius: 8,
      color: "green",
      fillOpacity: 0.7,
    }).addTo(map);
    marker.bindPopup(
      `<b>${p.item}</b><br>₦${p.price.toLocaleString()}<br>${p.market}, ${
        p.state
      }`
    );
    markers.push(marker);
  });
}

// Market coordinates (lat, lng)
function getMarketCoords(market) {
  const coordMap = {
    // Lagos markets
    "Mile 12 Market": [6.616, 3.385],
    "Oyingbo Market": [6.45, 3.4],
    "Balogun Market": [6.45, 3.39],
    "Ladipo Market": [6.61, 3.35],
    "Idumota Market": [6.455, 3.385],
    "Alaba International Market": [6.47, 3.33],
    "Mushin Market": [6.53, 3.35],
    "Daleko Market": [6.47, 3.2],
    "Oshodi Market": [6.52, 3.31],
    "Lekki Market": [6.45, 3.47],
    "Isale Eko Market": [6.455, 3.39],
    "Ketu Market": [6.6, 3.25],
    "Agege Market": [6.62, 3.33],
    "Ikeja Market": [6.6, 3.35],

    // Other states
    "Onitsha Main Market": [6.147, 6.786],
    "Nkpor Market": [6.15, 6.83],
    "Nnewi Market": [6.02, 6.92],
    "Ariaria International Market": [5.033, 7.617],
    "Ekeoha Shopping Centre Market": [5.12, 7.37],
    "Aba Main Market": [5.11, 7.37],
    "Bodija Market": [7.405, 3.923],
    "Sango Market": [7.4, 3.9],
    "Oja Oba Market": [7.38, 3.87],
    "Kasuwar Kwari Market": [12.0, 8.52],
    "Kurmi Market": [11.97, 8.48],
    "Sabon Gari Market": [11.98, 8.5],
    "Zaki Biam Yam Market": [7.85, 8.55],
    "Watt Market": [4.97, 8.33],
    "Wuse Market": [9.08, 7.48],
    "Garki Market": [9.03, 7.49],
    "Utako Market": [9.06, 7.44],
    "Karu Market": [9.0, 7.55],
    "Jabi Market": [9.07, 7.42],
    "Maitama Market": [9.08, 7.49],
    "Oil Mill Market": [4.81, 7.03],
    "Mile 1 Market": [4.82, 7.02],
    "Rumuokoro Market": [4.86, 6.98],
    "Offa Market": [8.15, 4.72],
    "Ilorin Central Market": [8.5, 4.55],
    "Muda Lawal Market": [10.32, 9.83],
    "Abakpa Market": [6.33, 8.12],
    "Birnin Kebbi Market": [12.45, 4.2],
    "Kafanchan Market": [9.58, 8.3],
    "Zaria Market": [11.07, 7.72],
    "Kaduna Central Market": [10.52, 7.44],
    "Oka Market": [6.17, 5.62],
    "Ring Road Market": [6.35, 5.62],
    "Warri Market": [5.52, 5.75],
    "Sapele Market": [5.87, 5.68],
    "Eke Ukwu Market": [5.78, 7.02],
    "Owerri Market": [5.48, 7.03],
    "Okitipupa Market": [6.5, 4.78],
    "Akure Market": [7.25, 5.2],
    "Oja Tuntun Market": [7.47, 4.55],
    "Ife Market": [7.48, 4.56],
    "Abeokuta Market": [7.15, 3.35],
    "Sango Ota Market": [6.72, 3.23],
    "Jos Main Market": [9.92, 8.89],
    "Bukuru Market": [9.8, 8.87],
    "Sokoto Central Market": [13.06, 5.24],
    "Katsina Central Market": [12.98, 7.6],
    "Dutse Market": [11.76, 9.34],
    "Gombe Central Market": [10.29, 11.17],
    "Jalingo Market": [8.89, 11.37],
    "Damaturu Market": [11.75, 11.96],
    "Maiduguri Market": [11.85, 13.08],
    "Yola Market": [9.2, 12.48],
    "Yenagoa Market": [4.92, 6.26],
    "Lafia Market": [8.49, 8.52],
    "Minna Market": [9.62, 6.55],
    "Ado Ekiti Market": [7.62, 5.22],
    "Lokoja Market": [7.8, 6.74],
    "Gusau Market": [12.17, 6.66]
  };
  return coordMap[market];
}

// Chart
let trendChart;
function updateChart(prices) {
  // Group by item and get price statistics
  const grouped = {};
  prices.forEach((p) => {
    if (!grouped[p.item]) {
      grouped[p.item] = {
        prices: [],
        min: Infinity,
        max: -Infinity,
        latest: p.price,
        category: p.category
      };
    }
    grouped[p.item].prices.push(p.price);
    grouped[p.item].min = Math.min(grouped[p.item].min, p.price);
    grouped[p.item].max = Math.max(grouped[p.item].max, p.price);
    if (p.timestamp > (grouped[p.item].latestTimestamp || 0)) {
      grouped[p.item].latest = p.price;
      grouped[p.item].latestTimestamp = p.timestamp;
    }
  });

  const labels = Object.keys(grouped);
  const latestPrices = labels.map(item => grouped[item].latest);
  const avgPrices = labels.map(item => {
    const prices = grouped[item].prices;
    return prices.reduce((a, b) => a + b, 0) / prices.length;
  });

  if (trendChart) trendChart.destroy();
  const ctx = document.getElementById("trendChart").getContext("2d");
  trendChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Latest Price (₦)",
          data: latestPrices,
          backgroundColor: "rgba(70,168,70,0.7)",
          borderColor: "rgba(70,168,70,1)",
          borderWidth: 1
        },
        {
          label: "Average Price (₦)",
          data: avgPrices,
          backgroundColor: "rgba(255,165,0,0.7)",
          borderColor: "rgba(255,165,0,1)",
          borderWidth: 1
        }
      ],
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return '₦' + value.toLocaleString();
            }
          }
        }
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: function(context) {
              const item = labels[context.dataIndex];
              const stats = grouped[item];
              return [
                `${context.dataset.label}: ₦${context.parsed.y.toLocaleString()}`,
                `Range: ₦${stats.min.toLocaleString()} - ₦${stats.max.toLocaleString()}`,
                `Category: ${stats.category || 'Other'}`
              ];
            }
          }
        }
      }
    },
  });
}

function updateAnalytics(prices) {
  if (prices.length === 0) {
    document.getElementById("totalItems").textContent = "0";
    document.getElementById("avgPrice").textContent = "₦0";
    document.getElementById("priceRange").textContent = "₦0 - ₦0";
    document.getElementById("mostActiveState").textContent = "-";
    return;
  }

  // Total unique items
  const uniqueItems = new Set(prices.map(p => p.item)).size;
  document.getElementById("totalItems").textContent = uniqueItems;

  // Average price
  const avgPrice = prices.reduce((sum, p) => sum + p.price, 0) / prices.length;
  document.getElementById("avgPrice").textContent = `₦${avgPrice.toLocaleString(undefined, {maximumFractionDigits: 0})}`;

  // Price range
  const pricesArray = prices.map(p => p.price);
  const minPrice = Math.min(...pricesArray);
  const maxPrice = Math.max(...pricesArray);
  document.getElementById("priceRange").textContent = `₦${minPrice.toLocaleString()} - ₦${maxPrice.toLocaleString()}`;

  // Most active state
  const stateCount = {};
  prices.forEach(p => {
    stateCount[p.state] = (stateCount[p.state] || 0) + 1;
  });
  const mostActiveState = Object.entries(stateCount).reduce((a, b) => stateCount[a[0]] > stateCount[b[0]] ? a : b, ["-", 0])[0];
  document.getElementById("mostActiveState").textContent = mostActiveState;

  // Update last update time
  updateLastUpdateTime(prices);
}

function updateLastUpdateTime(prices) {
  if (prices.length === 0) {
    document.getElementById("lastUpdate").textContent = "No data available";
    return;
  }

  // Find the most recent timestamp
  const latestTimestamp = prices.reduce((latest, price) => {
    const priceTime = price.timestamp.seconds ? new Date(price.timestamp.seconds * 1000) : new Date(price.timestamp);
    return priceTime > latest ? priceTime : latest;
  }, new Date(0));

  const now = new Date();
  const diffMs = now - latestTimestamp;
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  let timeString;
  if (diffMins < 1) {
    timeString = "Just now";
  } else if (diffMins < 60) {
    timeString = `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  } else if (diffHours < 24) {
    timeString = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  } else {
    timeString = `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  }

  document.getElementById("lastUpdate").textContent = timeString;
}

// Seed database with sample Nigerian market data
async function seedSampleData() {
  try {
    console.log('🌱 Starting to seed sample data...');

    // Get current user
    const user = auth.currentUser;
    console.log('Current user for seeding:', user ? user.uid : 'Anonymous');

    const samplePrices = [
      // Grains & Cereals
      { item: 'Rice (1 bag)', price: 45000, market: 'Mile 12 Market', state: 'Lagos', category: 'Grains & Cereals' },
      { item: 'Garri (1 bag)', price: 15000, market: 'Onitsha Main Market', state: 'Anambra', category: 'Grains & Cereals' },
      { item: 'Beans (1 bag)', price: 28000, market: 'Ogbete Main Market', state: 'Enugu', category: 'Grains & Cereals' },
      { item: 'Maize (1 bag)', price: 22000, market: 'Sokoto Central Market', state: 'Sokoto', category: 'Grains & Cereals' },
      { item: 'Millet (1 bag)', price: 18000, market: 'Kano Central Market', state: 'Kano', category: 'Grains & Cereals' },

      // Proteins
      { item: 'Chicken (1 kg)', price: 3500, market: 'Kasuwar Kwari Market', state: 'Kano', category: 'Proteins' },
      { item: 'Cow Meat (1 kg)', price: 4200, market: 'Wuse Market', state: 'FCT', category: 'Proteins' },
      { item: 'Fresh Fish (1 kg)', price: 3800, market: 'Oil Mill Market', state: 'Rivers', category: 'Proteins' },
      { item: 'Eggs (1 crate)', price: 1800, market: 'Ogbete Main Market', state: 'Enugu', category: 'Proteins' },
      { item: 'Goat Meat (1 kg)', price: 4500, market: 'Mile 12 Market', state: 'Lagos', category: 'Proteins' },

      // Vegetables
      { item: 'Tomatoes (1 basket)', price: 2500, market: 'Oyingbo Market', state: 'Lagos', category: 'Vegetables' },
      { item: 'Onions (1 bag)', price: 1200, market: 'Ariaria International Market', state: 'Abia', category: 'Vegetables' },
      { item: 'Pepper (1 basket)', price: 1800, market: 'Onitsha Main Market', state: 'Anambra', category: 'Vegetables' },
      { item: 'Yam (1 tuber)', price: 1200, market: 'Bodija Market', state: 'Oyo', category: 'Vegetables' },
      { item: 'Potatoes (1 bag)', price: 1500, market: 'Watt Market', state: 'Cross River', category: 'Vegetables' },

      // Fruits
      { item: 'Plantain (1 bunch)', price: 800, market: 'Zaki Biam Yam Market', state: 'Benue', category: 'Fruits' },
      { item: 'Banana (1 bunch)', price: 600, market: 'Ogbete Main Market', state: 'Enugu', category: 'Fruits' },
      { item: 'Orange (1 basket)', price: 2200, market: 'Mile 12 Market', state: 'Lagos', category: 'Fruits' },
      { item: 'Pineapple (1 piece)', price: 400, market: 'Ariaria International Market', state: 'Abia', category: 'Fruits' },

      // Oils & Fats
      { item: 'Palm Oil (1 litre)', price: 800, market: 'Ariaria International Market', state: 'Abia', category: 'Oils & Fats' },
      { item: 'Groundnut Oil (1 litre)', price: 1200, market: 'Watt Market', state: 'Cross River', category: 'Oils & Fats' },
      { item: 'Vegetable Oil (1 litre)', price: 1000, market: 'Onitsha Main Market', state: 'Anambra', category: 'Oils & Fats' },

      // Other essentials
      { item: 'Sugar (1 kg)', price: 600, market: 'Kasuwar Kwari Market', state: 'Kano', category: 'Other' },
      { item: 'Salt (1 kg)', price: 200, market: 'Oyingbo Market', state: 'Lagos', category: 'Other' },
      { item: 'Bread (1 loaf)', price: 450, market: 'Wuse Market', state: 'FCT', category: 'Other' }
    ];

    let addedCount = 0;
    for (const item of samplePrices) {
      // Add some price variation to simulate real market fluctuations
      const priceVariation = Math.floor(Math.random() * 1000 - 500); // ±₦500 variation

      const priceData = {
        ...item,
        price: item.price + priceVariation,
        timestamp: new Date(),
        source: 'Sample Data',
        submittedBy: 'system',
        submittedByName: 'Market Tracker System'
      };

      try {
        const docRef = await db.collection('prices').add(priceData);
        addedCount++;
        console.log(`✅ Added to Firebase: ${item.item} - ₦${priceData.price} (ID: ${docRef.id})`);
      } catch (itemError) {
        console.error(`❌ Failed to add ${item.item}:`, itemError.message);
      }
    }

    console.log(`🎉 Successfully added ${addedCount} sample prices to database`);
    // Removed alert for public website - visitors don't need to see this

    // Refresh the display
    loadPrices();

  } catch (error) {
    console.error("Error seeding sample data:", error);
    alert("❌ Error adding sample data. Please check the console for details.");
  }
}

// Initialize sample data on page load if database is empty
async function initializeData() {
  try {
    console.log('🔍 Checking if Firebase data exists...');

    const snapshot = await db.collection("prices").limit(1).get();
    console.log(`📊 Found ${snapshot.size} existing Firebase documents`);

    if (snapshot.empty) {
      console.log("🗃️ Firebase database is empty, seeding sample data...");
      await seedSampleData();
    } else {
      console.log("✅ Firebase data already exists");
      // Show first item as example
      const firstDoc = snapshot.docs[0].data();
      console.log("📋 Sample existing item:", firstDoc.item, "₦" + firstDoc.price);
    }
  } catch (error) {
    console.error("❌ Error checking Firebase data:", error);
    console.error("Error code:", error.code);
    console.error("Error message:", error.message);
    showError('Failed to initialize Firebase data. Please check your Firebase configuration.');
  }
}

loadPrices();
initializeData();

// Authentication Functions
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const userInfo = document.getElementById('userInfo');

// User profile data
let currentUser = null;
let userProfile = null;
let isLoggingIn = false; // Prevent multiple login popups

// Initialize authentication
function initAuth() {
  // Firebase Authentication is not configured, so disable it immediately
  console.log('🔒 Firebase Authentication is not configured - disabling auth');
  disableAuth();
  return;

  // Original auth initialization (disabled)
  /*
  // Check if authentication is available
  if (!auth) {
    console.warn('🔒 Firebase Authentication not available');
    disableAuth();
    return;
  }

  // Listen for auth state changes
  auth.onAuthStateChanged(async (user) => {
    try {
      if (user) {
        console.log('✅ User signed in:', user.uid);
        currentUser = user;

        // Load user profile from Firebase
        await loadUserProfile(user.uid);

        // Update UI
        loginBtn.style.display = 'none';
        logoutBtn.style.display = 'inline-block';
        userInfo.style.display = 'inline-block';
        userInfo.textContent = `Welcome, ${userProfile?.name || user.email || 'User'}`;

        // Load user-specific data
        loadUserWatchlist();
        loadUserComparison();

      } else {
        console.log('❌ User signed out');
        currentUser = null;
        userProfile = null;

        // Update UI
        loginBtn.style.display = 'inline-block';
        logoutBtn.style.display = 'none';
        userInfo.style.display = 'none';

        // Clear user-specific data
        watchlist = [];
        comparisonItems = [];
        updateWatchlistDisplay();
        updateComparisonDisplay();
      }
    } catch (error) {
      console.error('❌ Auth state change error:', error);
      disableAuth();
    }
  });
  */
}

// Disable authentication if not available
function disableAuth() {
  console.log('🔒 Authentication disabled - using local storage only');

  // Hide login/logout buttons completely
  if (loginBtn) loginBtn.style.display = 'none';
  if (logoutBtn) logoutBtn.style.display = 'none';

  // Show local mode indicator
  if (userInfo) {
    userInfo.style.display = 'inline-block';
    userInfo.textContent = 'Local Mode (No Login)';
    userInfo.style.fontSize = '12px';
    userInfo.style.color = '#666';
    userInfo.style.background = '#f0f0f0';
    userInfo.style.padding = '2px 8px';
    userInfo.style.borderRadius = '4px';
  }

  // Ensure we're in local storage mode
  currentUser = null;
  userProfile = null;

  // Load local data
  loadLocalData();
}

// Load local storage data
function loadLocalData() {
  try {
    // Load watchlist from localStorage
    const savedWatchlist = localStorage.getItem('marketWatchlist');
    if (savedWatchlist) {
      watchlist = JSON.parse(savedWatchlist);
      updateWatchlistDisplay();
    }

    // Load comparison from localStorage
    const savedComparison = localStorage.getItem('marketComparison');
    if (savedComparison) {
      comparisonItems = JSON.parse(savedComparison);
      updateComparisonDisplay();
    }

    console.log('📋 Loaded local data:', { watchlist: watchlist.length, comparison: comparisonItems.length });
  } catch (error) {
    console.error('❌ Error loading local data:', error);
  }
}

// Login function
async function login() {
  // Always disable auth for now since Firebase Auth is not configured
  console.log('🔒 Authentication is disabled - using local mode');
  alert('Authentication is currently disabled. Your data is saved locally.');
  disableAuth();
  return;

  // Original login code (disabled)
  /*
  if (isLoggingIn) {
    console.log('Login already in progress');
    return;
  }

  if (!auth) {
    alert('Authentication is not available. Please check your Firebase configuration.');
    return;
  }

  isLoggingIn = true;
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');

    const result = await auth.signInWithPopup(provider);
    const user = result.user;

    console.log('🔐 Login successful:', user.displayName);

    // Create or update user profile
    await createUserProfile(user);

  } catch (error) {
    console.error('❌ Login error:', error);

    // Handle specific Firebase errors
    if (error.code === 'auth/configuration-not-found' ||
        error.code === 'auth/invalid-api-key' ||
        error.message.includes('CONFIGURATION_NOT_FOUND')) {
      alert('Authentication is not properly configured. Switching to local mode.');
      disableAuth();
    } else if (error.code === 'auth/cancelled-popup-request') {
      // User cancelled, don't show error
    } else {
      alert('Login failed. Please try again.');
    }
  } finally {
    isLoggingIn = false;
  }
  */
}

// Logout function
function logout() {
  auth.signOut().then(() => {
    console.log('👋 Logout successful');
  }).catch((error) => {
    console.error('❌ Logout error:', error);
  });
}

// Create user profile in Firebase
async function createUserProfile(user) {
  if (!db) {
    console.log('🔒 Database not available, skipping profile creation');
    return;
  }

  try {
    const userRef = db.collection('users').doc(user.uid);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      // Create new profile
      const profileData = {
        uid: user.uid,
        email: user.email,
        name: user.displayName || user.email.split('@')[0],
        photoURL: user.photoURL || null,
        createdAt: new Date(),
        lastLogin: new Date(),
        preferences: {
          notifications: true,
          theme: 'light'
        },
        watchlist: [],
        comparisonHistory: []
      };

      await userRef.set(profileData);
      userProfile = profileData;
      console.log('👤 Created new user profile');
    } else {
      // Update last login
      await userRef.update({
        lastLogin: new Date(),
        name: user.displayName || userDoc.data().name,
        photoURL: user.photoURL || userDoc.data().photoURL
      });
      userProfile = { ...userDoc.data(), uid: user.uid };
      console.log('👤 Updated existing user profile');
    }
  } catch (error) {
    console.error('❌ Error creating user profile:', error);
  }
}

// Load user profile from Firebase
async function loadUserProfile(uid) {
  if (!db) {
    console.log('🔒 Database not available, skipping profile load');
    return;
  }

  try {
    const userDoc = await db.collection('users').doc(uid).get();
    if (userDoc.exists) {
      userProfile = { ...userDoc.data(), uid: uid };
      console.log('📋 Loaded user profile:', userProfile.name);
    }
  } catch (error) {
    console.error('❌ Error loading user profile:', error);
  }
}

// Save user watchlist to Firebase
async function saveUserWatchlist() {
  if (!currentUser || !userProfile || !db) {
    console.log('🔒 Auth not available, using local storage');
    return;
  }

  try {
    await db.collection('users').doc(currentUser.uid).update({
      watchlist: watchlist,
      lastUpdated: new Date()
    });
    console.log('💾 Saved user watchlist');
  } catch (error) {
    console.error('❌ Error saving watchlist:', error);
  }
}

// Load user watchlist from Firebase
async function loadUserWatchlist() {
  if (!currentUser || !userProfile || !db) {
    console.log('🔒 Auth not available, using local storage');
    return;
  }

  try {
    const userDoc = await db.collection('users').doc(currentUser.uid).get();
    if (userDoc.exists) {
      const data = userDoc.data();
      watchlist = data.watchlist || [];
      updateWatchlistDisplay();
      console.log('📋 Loaded user watchlist:', watchlist.length, 'items');
    }
  } catch (error) {
    console.error('❌ Error loading watchlist:', error);
  }
}

// Save user comparison to Firebase
async function saveUserComparison() {
  if (!currentUser || !userProfile || !db) {
    console.log('🔒 Auth not available, using local storage');
    return;
  }

  try {
    const comparisonData = comparisonItems.map(item => ({
      item: item.item,
      price: item.price,
      market: item.market,
      state: item.state,
      category: item.category,
      timestamp: item.timestamp
    }));

    await db.collection('users').doc(currentUser.uid).update({
      comparisonHistory: comparisonData,
      lastUpdated: new Date()
    });
    console.log('💾 Saved user comparison');
  } catch (error) {
    console.error('❌ Error saving comparison:', error);
  }
}

// Load user comparison from Firebase
async function loadUserComparison() {
  if (!currentUser || !userProfile || !db) {
    console.log('🔒 Auth not available, using local storage');
    return;
  }

  try {
    const userDoc = await db.collection('users').doc(currentUser.uid).get();
    if (userDoc.exists) {
      const data = userDoc.data();
      comparisonItems = data.comparisonHistory || [];
      updateComparisonDisplay();
      console.log('📋 Loaded user comparison:', comparisonItems.length, 'items');
    }
  } catch (error) {
    console.error('❌ Error loading comparison:', error);
  }
}

// Event listeners for auth buttons
loginBtn.addEventListener('click', login);
logoutBtn.addEventListener('click', logout);

// Initialize authentication when page loads
initAuth();
