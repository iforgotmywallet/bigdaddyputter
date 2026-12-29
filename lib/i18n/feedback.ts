import type { Locale } from "@/lib/types";

interface VisitorFeedback {
  skip: string;
  notFound: string;
  back: string;
  signIn: string;
  checkFields: string;
  profileSaved: string;
  interestError: string;
  unavailable: string;
  invalidCredentials: string;
  emailTaken: string;
}

export const feedback = {
  "zh-hant": {
    skip: "跳至主要內容",
    notFound: "找不到此頁面",
    back: "返回收藏",
    signIn: "請重新登入。",
    checkFields: "請檢查標示的欄位。",
    profileSaved: "已儲存個人檔案設定。",
    interestError: "無法儲存這件藏品。",
    unavailable: "這件藏品已下架。",
    invalidCredentials: "電郵地址或密碼不正確。",
    emailTaken: "此電郵地址已註冊帳戶。",
  },
  "zh-hans": {
    skip: "跳至主要内容",
    notFound: "找不到此页面",
    back: "返回收藏",
    signIn: "请重新登录。",
    checkFields: "请检查标记的字段。",
    profileSaved: "个人资料设置已保存。",
    interestError: "无法保存这件藏品。",
    unavailable: "这件藏品已下架。",
    invalidCredentials: "邮箱地址或密码不正确。",
    emailTaken: "该邮箱地址已注册账号。",
  },
  en: {
    skip: "Skip to content",
    notFound: "Page not found",
    back: "Return to collection",
    signIn: "Please sign in again.",
    checkFields: "Please review the highlighted fields.",
    profileSaved: "Profile settings saved.",
    interestError: "This item could not be saved.",
    unavailable: "This item is no longer available.",
    invalidCredentials: "The email address or password is incorrect.",
    emailTaken: "An account already exists for this email address.",
  },
  vi: {
    skip: "Chuyển đến nội dung chính",
    notFound: "Không tìm thấy trang",
    back: "Quay lại bộ sưu tập",
    signIn: "Vui lòng đăng nhập lại.",
    checkFields: "Vui lòng kiểm tra lại các mục được đánh dấu.",
    profileSaved: "Đã lưu cài đặt hồ sơ.",
    interestError: "Không thể lưu món đồ này.",
    unavailable: "Món đồ này không còn trong bộ sưu tập.",
    invalidCredentials: "Địa chỉ email hoặc mật khẩu không đúng.",
    emailTaken: "Địa chỉ email này đã được dùng để đăng ký tài khoản.",
  },
  th: {
    skip: "ข้ามไปยังเนื้อหาหลัก",
    notFound: "ไม่พบหน้าที่ต้องการ",
    back: "กลับไปยังคอลเลกชัน",
    signIn: "โปรดเข้าสู่ระบบอีกครั้ง",
    checkFields: "โปรดตรวจสอบช่องที่ทำเครื่องหมายไว้",
    profileSaved: "บันทึกการตั้งค่าโปรไฟล์แล้ว",
    interestError: "ไม่สามารถบันทึกของสะสมชิ้นนี้ได้",
    unavailable: "ของสะสมชิ้นนี้ไม่เปิดให้ชมแล้ว",
    invalidCredentials: "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
    emailTaken: "มีบัญชีที่ใช้อีเมลนี้อยู่แล้ว",
  },
  ms: {
    skip: "Langkau ke kandungan utama",
    notFound: "Halaman tidak ditemui",
    back: "Kembali ke koleksi",
    signIn: "Sila log masuk semula.",
    checkFields: "Sila semak ruangan yang ditandakan.",
    profileSaved: "Tetapan profil telah disimpan.",
    interestError: "Item ini tidak dapat disimpan.",
    unavailable: "Item ini tidak lagi tersedia.",
    invalidCredentials: "Alamat e-mel atau kata laluan tidak betul.",
    emailTaken: "Alamat e-mel ini telah digunakan untuk mendaftar akaun.",
  },
  id: {
    skip: "Langsung ke konten utama",
    notFound: "Halaman tidak ditemukan",
    back: "Kembali ke koleksi",
    signIn: "Silakan masuk kembali.",
    checkFields: "Periksa kembali kolom yang ditandai.",
    profileSaved: "Pengaturan profil berhasil disimpan.",
    interestError: "Item ini tidak dapat disimpan.",
    unavailable: "Item ini sudah tidak tersedia.",
    invalidCredentials: "Alamat email atau kata sandi salah.",
    emailTaken: "Alamat email ini sudah terdaftar.",
  },
} as const satisfies Record<Locale, VisitorFeedback>;
