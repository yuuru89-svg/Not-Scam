# Electronic Mail v3 - Firebase Collection

## โครงสร้าง
- `index.html` - หน้า Welcome และกรอกชื่อ
- `menu.html` - หน้าเมนูหลัก
- `preface.html` - ข้อความแนะนำ
- `collection.html` - อ่านสถานะ Collection จาก Firestore
- `mail.html` - ตัวอ่านจดหมายและบันทึกความคืบหน้า
- `style.css` - สี ขนาด ระยะห่าง และรูปแบบหน้าเว็บ
- `script.js` - ระบบ Visitor ID, บันทึกการเข้าชม และความคืบหน้า
- `firebase-config.js` - Firebase Web config ของโปรเจกต์
- `firestore.rules` - กฎความปลอดภัยของ Firestore

## ตั้งค่า Firebase ครั้งแรก
1. เปิด Firebase Console ของโปรเจกต์ `electronic-mail-3331c`
2. Authentication > Sign-in method > เปิด Anonymous
3. ตรวจสอบว่า Firestore Database สร้างแล้วใน region `asia-southeast3`
4. Firestore Database > Rules แล้วแทนที่ด้วยเนื้อหาใน `firestore.rules` จากนั้นกด Publish
5. อัปโหลดโฟลเดอร์ `Electronic-Mail` ทั้งโฟลเดอร์ขึ้น GitHub repository และเปิด GitHub Pages
6. เปิดเว็บไซต์ผ่าน URL ของ GitHub Pages (ไม่ควรทดสอบโดยเปิดไฟล์ HTML ตรง ๆ)

## ระบบทำงานอย่างไร
- Firebase Anonymous Authentication สร้าง UID ให้เบราว์เซอร์
- `visitors/{UID}` เก็บชื่อ เวลาเข้าล่าสุด และจำนวน session
- `visitors/{UID}/visits/{sessionId}` เก็บประวัติการเข้าชมหนึ่งรายการต่อหนึ่ง session ของแท็บ
- `visitors/{UID}/progress/mail-1` ถึง `mail-4` เก็บหน้าที่อ่านถึงและสถานะ Completed
- Collection อ่านได้เฉพาะข้อมูลของ UID ปัจจุบัน
- ชื่อซ้ำกันได้ เพราะระบบแยกผู้เข้าชมด้วย UID ไม่ใช่ชื่อ

## ข้อจำกัดที่ควรรู้
- Anonymous UID อยู่กับเบราว์เซอร์/ข้อมูลเว็บไซต์นั้น ๆ หากล้างข้อมูล เปลี่ยนเบราว์เซอร์ หรือเปลี่ยนอุปกรณ์ อาจได้ UID ใหม่
- ตอนนี้เจ้าของเว็บไซต์ดูข้อมูลดิบทั้งหมดได้จาก Firebase Console > Firestore Database > Data เท่านั้น หน้า Collection ของผู้เข้าชมจะเห็นเฉพาะข้อมูลของตัวเอง
- ไม่ควรเปิดสิทธิ์อ่านข้อมูลผู้เข้าชมทุกคนจากหน้าเว็บสาธารณะ
- การนับว่าอ่านจบอาศัยการเปลี่ยนหน้าด้วย JavaScript ฝั่งเว็บ จึงเป็นการติดตามความคืบหน้าแบบทั่วไป ไม่ใช่หลักฐานว่าผู้ใช้ดูภาพจริงครบถ้วน
- ตัวอ่านยังใช้ภาพ/ข้อความตัวอย่าง 3 หน้า ยังไม่ได้ผูกภาพ Comic จริง
- เพลงและเสียงยังไม่ได้เชื่อม

## หมายเหตุด้านความปลอดภัย
Firebase Web API key เป็นค่า config สำหรับระบุโปรเจกต์ ไม่ใช่รหัสผ่าน แต่ Security Rules ต้อง Publish ก่อนเปิดเว็บจริง และห้ามนำ Service Account private key หรือ credential ฝั่งเซิร์ฟเวอร์มาใส่ในไฟล์หน้าเว็บ
