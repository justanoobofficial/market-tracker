const firebase = require('firebase/app');
require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyBH6Vj9ntsOqu2tXFhw2PBKyjR-zu_V7b0",
  authDomain: "justanoobcommunity.firebaseapp.com",
  projectId: "justanoobcommunity",
  storageBucket: "justanoobcommunity.appspot.com",
  messagingSenderId: "973033453399",
  appId: "1:973033453399:web:3ae1ee2f36c3ea1d76f012",
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

async function checkData() {
  try {
    console.log('Checking Firebase data...');
    const snapshot = await db.collection('prices').limit(10).get();

    console.log(`Found ${snapshot.size} documents:`);

    if (snapshot.empty) {
      console.log('No documents found!');
      return;
    }

    snapshot.forEach(doc => {
      const data = doc.data();
      console.log(`- ${data.item}: ₦${data.price} (${data.market}, ${data.state})`);
    });

  } catch (error) {
    console.error('Error checking data:', error);
  }
}

checkData();