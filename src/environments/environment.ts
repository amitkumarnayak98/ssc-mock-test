// src/environments/environment.ts
// export const environment = {
//   production: false,
//   firebaseConfig: {
//     apiKey: "AIzaSyCzku9wdH2evoMTLTNQtDM58vdMyfQtz7M",
//     authDomain: "ssc-mock-portal.firebaseapp.com",
//     projectId: "ssc-mock-portal",
//     storageBucket: "ssc-mock-portal.firebasestorage.app",
//     messagingSenderId: "783902498425",
//     appId: "1:783902498425:web:6efab1a71303ad2f75bea8"
//   }
// };

export const environment = {
  production: false,
  apiUrl: 'https://ssc-mock-bff.onrender.com/api',
  // apiUrl: 'http://localhost:3000/api', // We will build this BFF next!
  firebaseConfig: {
    apiKey: 'AIzaSyCZku9wdH2evoMTlTNQtDM58vdMyfQtz7M',
    authDomain: 'ssc-mock-portal.firebaseapp.com',
    databaseURL: 'https://ssc-mock-portal-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'ssc-mock-portal',
    storageBucket: 'ssc-mock-portal.firebasestorage.app',
    messagingSenderId: '783902498425',
    appId: '1:783902498425:web:6efab1a71303ad2f75bea8',

    // apiKey: "AIzaSyCZku9wdH2evoMTlTNQtDM58vdMyfQtz7M",
    // authDomain: "ssc-mock-portal.firebaseapp.com",
    // databaseURL: "https://ssc-mock-portal-default-rtdb.asia-southeast1.firebasedatabase.app",
    // projectId: "ssc-mock-portal",
    // storageBucket: "ssc-mock-portal.firebasestorage.app",
    // messagingSenderId: "783902498425",
    // appId: "1:783902498425:web:6efab1a71303ad2f75bea8"
  },
};
