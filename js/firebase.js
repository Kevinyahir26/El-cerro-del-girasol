// IMPORTAR FIREBASE
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// CONFIG (te la da Firebase)
const firebaseConfig = {
    apiKey: "AIzaSyDakE49xfx7HGU8mkNl0JzdjHfdgAf8dcE",
    authDomain: "cerro-girasol.firebaseapp.com",
    projectId: "cerro-girasol",
  };

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);


