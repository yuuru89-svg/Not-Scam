// ตั้งค่า Firebase ของเว็บไซต์ Electronic Mail
// ไฟล์นี้ใช้ Firebase Web SDK แบบ compat ผ่าน <script> tag ไม่ต้องใช้ npm
// ค่า config เป็นข้อมูลระบุโปรเจกต์ ไม่ใช่รหัสผ่าน ห้ามใส่ Service Account Key ในเว็บไซต์

const firebaseConfig = {
  apiKey: "AIzaSyDhEoHgCxIQe1nh4PTgvvPXpInokK_mEec",
  authDomain: "electronic-mail-3331c.firebaseapp.com",
  projectId: "electronic-mail-3331c",
  storageBucket: "electronic-mail-3331c.firebasestorage.app",
  messagingSenderId: "710395590756",
  appId: "1:710395590756:web:e7aadefe3dea9d0e494771"
};

// เริ่มต้น Firebase เพียงครั้งเดียว
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
