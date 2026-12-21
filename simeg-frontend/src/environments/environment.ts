import { secrets } from './secrets';

export const environment = {
  production: false,
  apiUrl: 'http://localhost:8082/api', // Pointing to local backend
  geminiApiKey: secrets.geminiApiKey,
  firebaseConfig: {
    apiKey: secrets.firebaseApiKey,
    authDomain: "caht-c571c.firebaseapp.com",
    projectId: "caht-c571c",
    storageBucket: "caht-c571c.appspot.com",
    messagingSenderId: "230022755066",
    appId: "1:230022755066:web:80fb355efe115f59b34f43",
    measurementId: "G-BQE6FJSN5M"
  }
};
