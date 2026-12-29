import { isAdminLocale } from "@/lib/locale-selection";
import type { Locale, VisitorOnlyLocale } from "@/lib/types";

// Match complete values so custom specifications, names and codes stay intact.
const terms = new Map<string, Record<VisitorOnlyLocale, string>>([
  ["Hong Kong", { vi: "Hồng Kông", th: "ฮ่องกง", ms: "Hong Kong", id: "Hong Kong" }],
  ["Tour Only", { vi: "Dành riêng cho đấu thủ Tour", th: "สำหรับใช้ในทัวร์เท่านั้น", ms: "Khas untuk pemain Tour", id: "Khusus pemain Tour" }],
  ["Limited Release", { vi: "Phiên bản giới hạn", th: "รุ่นผลิตจำนวนจำกัด", ms: "Edisi terhad", id: "Edisi terbatas" }],
  ["U.S. Open Limited Release", { vi: "Phiên bản giới hạn U.S. Open", th: "รุ่นลิมิเต็ด U.S. Open", ms: "Edisi terhad U.S. Open", id: "Edisi terbatas U.S. Open" }],
  ["Gallery Exclusive", { vi: "Độc quyền tại Gallery", th: "รุ่นพิเศษเฉพาะ Gallery", ms: "Eksklusif di Gallery", id: "Eksklusif di Gallery" }],
  ["Circle T Gallery Exclusive", { vi: "Circle T độc quyền tại Gallery", th: "Circle T รุ่นพิเศษเฉพาะ Gallery", ms: "Circle T eksklusif di Gallery", id: "Circle T eksklusif di Gallery" }],
  ["Private Selection", { vi: "Tuyển chọn cá nhân", th: "คัดสรรจากคอลเลกชันส่วนตัว", ms: "Pilihan peribadi", id: "Pilihan pribadi" }],
  ["Archive Studies", { vi: "Các mẫu lưu trữ", th: "ผลงานจากคลังสะสม", ms: "Model dari arkib", id: "Model dari arsip" }],

  // Materials and finishes
  ["GSS (German Stainless Steel)", { vi: "GSS (thép không gỉ Đức)", th: "GSS (สเตนเลสเยอรมัน)", ms: "GSS (keluli tahan karat Jerman)", id: "GSS (baja tahan karat Jerman)" }],
  ["SSS (stainless steel)", { vi: "SSS (thép không gỉ)", th: "SSS (สเตนเลส)", ms: "SSS (keluli tahan karat)", id: "SSS (baja tahan karat)" }],
  ["German Stainless Steel", { vi: "Thép không gỉ Đức", th: "สเตนเลสเยอรมัน", ms: "Keluli tahan karat Jerman", id: "Baja tahan karat Jerman" }],
  ["Stainless Steel", { vi: "Thép không gỉ", th: "สเตนเลส", ms: "Keluli tahan karat", id: "Baja tahan karat" }],
  ["303 Stainless Steel", { vi: "Thép không gỉ 303", th: "สเตนเลสเกรด 303", ms: "Keluli tahan karat gred 303", id: "Baja tahan karat 303" }],
  ["303 Stainless / Tungsten", { vi: "Thép không gỉ 303 / vonfram", th: "สเตนเลสเกรด 303 / ทังสเตน", ms: "Keluli tahan karat gred 303 / tungsten", id: "Baja tahan karat 303 / tungsten" }],
  ["Carbon Steel", { vi: "Thép carbon", th: "เหล็กกล้าคาร์บอน", ms: "Keluli karbon", id: "Baja karbon" }],
  ["Manganese Bronze", { vi: "Hợp kim đồng mangan", th: "บรอนซ์แมงกานีส", ms: "Gangsa mangan", id: "Perunggu mangan" }],
  ["Soft Satin", { vi: "Satin mờ nhẹ", th: "ผิวซาตินกึ่งด้าน", ms: "Kemasan satin lembut", id: "Sentuhan satin lembut" }],
  ["Satin", { vi: "Bề mặt satin", th: "ผิวซาติน", ms: "Kemasan satin", id: "Lapisan satin" }],
  ["Satin / Polished", { vi: "Satin / đánh bóng", th: "ผิวซาติน / ขัดเงา", ms: "Satin / digilap", id: "Satin / poles mengilap" }],
  ["Black Oxide", { vi: "Phủ oxit đen", th: "ผิวแบล็กออกไซด์", ms: "Kemasan oksida hitam", id: "Lapisan oksida hitam" }],
  ["Aged Copper", { vi: "Màu đồng đỏ cổ", th: "ผิวทองแดงเก่า", ms: "Kemasan tembaga antik", id: "Lapisan tembaga bergaya antik" }],
  ["Bead Blast", { vi: "Phun bi tạo mờ", th: "ผิวด้านจากการพ่นเม็ดขัด", ms: "Kemasan semburan manik", id: "Permukaan dof hasil semburan butiran abrasif" }],
  ["Raw Carbon", { vi: "Thép carbon để mộc", th: "เหล็กกล้าคาร์บอนผิวดิบ", ms: "Keluli karbon tanpa salutan", id: "Baja karbon tanpa pelapis" }],
  ["Natural Patina", { vi: "Lớp patina tự nhiên", th: "ผิวพาทินาตามธรรมชาติ", ms: "Patina semula jadi", id: "Patina alami" }],
  ["Warm ivory", { vi: "Trắng ngà tông ấm", th: "สีงาช้างโทนอุ่น", ms: "Warna gading tona hangat", id: "Putih gading bernuansa hangat" }],
  ["Deep green / ivory", { vi: "Xanh lá đậm / trắng ngà", th: "เขียวเข้ม / งาช้าง", ms: "Hijau tua / putih gading", id: "Hijau tua / putih gading" }],
  ["Black / Pink", { vi: "Đen / hồng", th: "ดำ / ชมพู", ms: "Hitam / merah jambu", id: "Hitam / merah muda" }],
  ["Multicolor", { vi: "Nhiều màu", th: "หลากสี", ms: "Pelbagai warna", id: "Aneka warna" }],
  ["Liberty Blue", { vi: "Màu Liberty Blue", th: "สี Liberty Blue", ms: "Warna Liberty Blue", id: "Warna Liberty Blue" }],

  // Putter setup
  ["Blade — Timeless TourType", { vi: "Dạng blade — Timeless TourType", th: "ทรงเบลด — Timeless TourType", ms: "Jenis blade — Timeless TourType", id: "Tipe blade — Timeless TourType" }],
  ["Anser Blade", { vi: "Blade dáng Anser", th: "เบลดทรง Anser", ms: "Blade gaya Anser", id: "Blade bergaya Anser" }],
  ["Compact Mallet", { vi: "Mallet nhỏ gọn", th: "มัลเล็ตขนาดกะทัดรัด", ms: "Mallet kompak", id: "Mallet ringkas" }],
  ["Heel-shafted Blade", { vi: "Blade gắn thân gậy ở gót", th: "เบลดต่อก้านที่ส้นหัวไม้", ms: "Blade dengan batang pada tumit kepala", id: "Blade dengan batang di tumit kepala" }],
  ["Long-neck Blade", { vi: "Blade cổ dài", th: "เบลดคอยาว", ms: "Blade berleher panjang", id: "Blade berleher panjang" }],
  ["Mid-slant Blade", { vi: "Blade cổ nghiêng vừa", th: "เบลดคอเอียงปานกลาง", ms: "Blade berleher condong sederhana", id: "Blade berleher agak miring" }],
  ["Wide-body Blade", { vi: "Blade bản rộng", th: "เบลดทรงกว้าง", ms: "Blade berkepala lebar", id: "Blade berkepala lebar" }],
  ["Center-shafted Mallet", { vi: "Mallet gắn thân gậy ở giữa", th: "มัลเล็ตแบบก้านกลาง", ms: "Mallet dengan batang di tengah", id: "Mallet dengan batang di tengah" }],
  ["Flow-neck Blade", { vi: "Blade cổ cong", th: "เบลดคอแบบโฟลว์เน็ก", ms: "Blade berleher lengkung", id: "Blade berleher melengkung" }],
  ["Center shaft", { vi: "Thân gậy gắn chính giữa", th: "ก้านกลาง", ms: "Batang di tengah", id: "Batang di tengah" }],
  ["Plumbing neck", { vi: "Cổ gậy kiểu plumber", th: "คอแบบพลัมเบอร์เน็ก", ms: "Leher jenis plumber", id: "Leher tipe plumber" }],
  ["Long plumbing neck", { vi: "Cổ dài kiểu plumber", th: "คอยาวแบบพลัมเบอร์เน็ก", ms: "Leher panjang jenis plumber", id: "Leher panjang tipe plumber" }],
  ["Top line", { vi: "Vạch căn hướng ở mép trên", th: "เส้นเล็งบนสันหัวพัตเตอร์", ms: "Tanda penjajaran di bahagian atas", id: "Garis bidik di tepi atas" }],
  ["Single hand-painted sight line", { vi: "Một vạch ngắm sơn bằng tay", th: "เส้นเล็งเดี่ยววาดด้วยมือ", ms: "Satu garis bidikan dicat dengan tangan", id: "Satu garis bidik yang dicat dengan tangan" }],
  ["Stepless steel", { vi: "Thân gậy thép không bậc", th: "ก้านเหล็กไร้สเต็ป", ms: "Batang keluli tanpa takuk", id: "Batang baja tanpa undakan" }],
  ["Stitched leather pistol", { vi: "Tay cầm bọc da khâu kiểu pistol", th: "กริปหนังเย็บทรงพิสทอล", ms: "Pemegang kulit berjahit jenis pistol", id: "Pegangan kulit berjahit tipe pistol" }],
  ["Matching workshop cover", { vi: "Bọc đầu gậy đồng bộ từ xưởng", th: "ที่ครอบหัวไม้เข้าชุดจากสตูดิโอ", ms: "Sarung sedondon dari bengkel pembuat", id: "Penutup serasi dari bengkel pembuat" }],
  ["Tiffany For Tour Use Only Circle T grip", { vi: "Tay cầm Tiffany For Tour Use Only Circle T", th: "กริป Tiffany For Tour Use Only Circle T", ms: "Pemegang Tiffany For Tour Use Only Circle T", id: "Pegangan Tiffany For Tour Use Only Circle T" }],
  ["Camo Bulldog Tiffany Circle T headcover", { vi: "Bọc đầu gậy Camo Bulldog Tiffany Circle T", th: "ที่ครอบหัวพัตเตอร์ Camo Bulldog Tiffany Circle T", ms: "Sarung kepala Camo Bulldog Tiffany Circle T", id: "Penutup kepala stik Camo Bulldog Tiffany Circle T" }],
  ["Included — A-074011", { vi: "Kèm theo — A-074011", th: "มีให้พร้อมกัน — A-074011", ms: "Disertakan — A-074011", id: "Disertakan — A-074011" }],
  ["COA included", { vi: "Kèm giấy chứng nhận chính hãng", th: "พร้อมใบรับรองของแท้", ms: "Sijil ketulenan disertakan", id: "Sertifikat keaslian disertakan" }],
  ["Collector-assessed", { vi: "Do nhà sưu tầm đánh giá", th: "ประเมินโดยนักสะสม", ms: "Dinilai oleh pengumpul", id: "Dinilai oleh kolektor" }],

  // Headcovers, bags and accessories
  ["Blade putters", { vi: "Putter dạng blade", th: "พัตเตอร์ทรงเบลด", ms: "Putter jenis blade", id: "Putter tipe blade" }],
  ["Universal", { vi: "Cả tay trái và tay phải", th: "ใช้ได้ทั้งผู้ถนัดซ้ายและขวา", ms: "Untuk tangan kiri dan kanan", id: "Untuk tangan kanan dan kiri" }],
  ["Embroidered exterior", { vi: "Mặt ngoài thêu họa tiết", th: "ลายปักด้านนอก", ms: "Bahagian luar bersulam", id: "Bagian luar berbordir" }],
  ["Hook-and-loop", { vi: "Khóa dán", th: "แถบตีนตุ๊กแก", ms: "Pengancing cangkuk dan gelung", id: "Perekat kait dan bulu" }],
  ["Stand bag", { vi: "Túi gậy có chân chống", th: "ถุงกอล์ฟแบบมีขาตั้ง", ms: "Beg golf berkaki", id: "Tas golf berkaki penyangga" }],
  ["Padded club dividers", { vi: "Ngăn chia gậy có đệm", th: "ช่องแบ่งไม้บุฟองน้ำ", ms: "Pembahagi kayu golf berlapik", id: "Sekat stik berlapis bantalan" }],
  ["Dual padded shoulder straps", { vi: "Hai quai đeo vai có đệm", th: "สายสะพายไหล่คู่พร้อมแผ่นรอง", ms: "Dua tali galas berlapik", id: "Dua tali bahu berbantalan" }],
  ["Ball marker / coin", { vi: "Vật đánh dấu bóng / đồng xu", th: "มาร์กเกอร์ลูกกอล์ฟ / เหรียญ", ms: "Penanda bola / syiling", id: "Penanda bola / koin" }],
  ["Circle T and 7 Point Crown appliqués, glove patch, tee holder, custom zipper pulls, spacious pockets, rain hood, and Scotty Dog towel holder.", {
    vi: "Miếng đắp hình Circle T và 7 Point Crown, miếng dán giữ găng tay, chỗ cài tee, tay kéo khóa thiết kế riêng, ngăn đựng rộng rãi, áo mưa trùm đầu túi và móc treo khăn hình Scotty Dog.",
    th: "ตราเย็บติดลาย Circle T และ 7 Point Crown แถบติดถุงมือ ที่เสียบที หัวรูดซิปสั่งทำพิเศษ ช่องเก็บของกว้างขวาง ผ้าคลุมกันฝน และที่แขวนผ้าขนหนูลาย Scotty Dog",
    ms: "Tampalan hiasan Circle T dan 7 Point Crown, pelekat sarung tangan, tempat menyimpan tee, penarik zip tempahan khas, poket yang luas, penutup hujan dan penyangkut tuala bermotif Scotty Dog.",
    id: "Aplikasi kain bermotif Circle T dan 7 Point Crown, perekat sarung tangan, tempat tee, kepala ritsleting rancangan khusus, saku yang luas, tudung hujan, dan gantungan handuk bermotif Scotty Dog.",
  }],
]);

export function specificationCopy(value: string | number | undefined, locale: Locale): string | number | undefined {
  if (typeof value !== "string" || isAdminLocale(locale)) return value;
  return terms.get(value)?.[locale] ?? value;
}
