import { BRAND_NAME } from "@/lib/constants";
import type { PutterTranslation, VisitorOnlyLocale } from "@/lib/types";

type SampleCopy = Record<VisitorOnlyLocale, [subtitle: string, overview: string]>;

const samples: Record<string, SampleCopy> = {
  "atelier-01-gss-blade": {
    vi: ["Putter dạng blade hoàn thiện thủ công", "Dáng đầu gậy thanh thoát làm nổi bật những đường phay cực mịn trên mặt gậy."],
    th: ["พัตเตอร์ทรงเบลดเก็บงานด้วยมือ", "หัวพัตเตอร์ได้สัดส่วนเรียบง่าย โดดเด่นด้วยลายกัดที่ละเอียดเป็นพิเศษบนหน้าพัตเตอร์"],
    ms: ["Putter jenis blade dengan kemasan tangan", "Bentuk kepala yang ringkas menyerlahkan alur kisaran yang sangat halus pada permukaan pukulan."],
    id: ["Putter tipe blade dengan sentuhan akhir manual", "Proporsi kepala yang sederhana menonjolkan alur hasil frais yang sangat halus pada muka putter."],
  },
  "northstar-tour-mallet": {
    vi: ["Mallet phiên bản Tour nhỏ gọn · phủ oxit đen", "Lớp oxit đen sâu màu tôn lên đường nét của đầu mallet nhỏ gọn khác thường."],
    th: ["มัลเล็ตขนาดกะทัดรัดรุ่นทัวร์ · ผิวแบล็กออกไซด์", "ผิวสีดำเข้มขับเน้นรูปทรงของหัวมัลเล็ตที่เล็กกว่าปกติอย่างเห็นได้ชัด"],
    ms: ["Mallet kompak versi Tour · kemasan oksida hitam", "Tona hitam pekat menyerlahkan bentuk kepala mallet yang luar biasa kompak."],
    id: ["Mallet Tour berukuran ringkas · lapisan oksida hitam", "Warna hitam pekat menegaskan bentuk kepala mallet yang lebih ringkas dari biasanya."],
  },
  "foundry-heritage-copper": {
    vi: ["Bề mặt hoàn thiện màu đồng đỏ cổ", "Lớp patina tự nhiên kết hợp với độ cân bằng cổ điển của thiết kế gắn thân gậy ở gót đầu gậy."],
    th: ["ผิวทองแดงเก่า", "ผิวทองแดงที่เปลี่ยนสีตามธรรมชาติและจุดต่อก้านบริเวณส้นหัวไม้ให้เอกลักษณ์และสมดุลแบบคลาสสิก"],
    ms: ["Kemasan tembaga antik", "Patina semula jadi melengkapi imbangan klasik putter dengan batang yang dipasang pada tumit kepala."],
    id: ["Lapisan tembaga bergaya antik", "Patina alami berpadu dengan keseimbangan klasik yang dihasilkan oleh pemasangan batang di tumit kepala putter."],
  },
  "studio-long-neck-prototype": {
    vi: ["Mẫu thử cổ dài độc bản", "Cổ gậy có hình dáng thử nghiệm riêng. Những dấu khắc tay lưu lại nét đặc trưng của xưởng chế tác."],
    th: ["ต้นแบบคอยาวที่ทำขึ้นเพียงชิ้นเดียว", "รูปทรงคอไม้แบบทดลองและรอยสลักด้วยมือสะท้อนเอกลักษณ์ของช่างผู้ทำ"],
    ms: ["Prototaip berleher panjang, satu-satunya yang dihasilkan", "Bentuk leher percubaan dan tanda buatan tangan memperlihatkan gaya tersendiri bengkel ini."],
    id: ["Prototipe berleher panjang satu-satunya", "Bentuk leher eksperimental dan tanda yang dibuat dengan tangan memperlihatkan ciri khas bengkel pembuatnya."],
  },
  "atelier-mid-slant-raw": {
    vi: ["Thép carbon để mộc · cổ gậy nghiêng vừa", "Bề mặt thép carbon mộc và đầu gậy gọn tạo cảm giác trực diện khi vào tư thế gạt bóng."],
    th: ["เหล็กกล้าคาร์บอนผิวดิบ · คอเอียงปานกลาง", "ผิวเหล็กกล้าคาร์บอนเผยเนื้อวัสดุเดิม หัวขนาดกะทัดรัดดูเรียบง่ายเมื่อตั้งไม้จรดลูก"],
    ms: ["Keluli karbon tanpa salutan · leher condong sederhana", "Permukaan asal keluli karbon jelas kelihatan. Bentuknya yang kompak memberikan pandangan yang ringkas ketika bersedia untuk memukul."],
    id: ["Baja karbon tanpa pelapis · leher agak miring", "Permukaan baja karbon dibiarkan apa adanya. Kepala yang ringkas tampak sederhana saat putter diposisikan di belakang bola."],
  },
  "northstar-tungsten-widebody": {
    vi: ["Đầu gậy bản rộng gắn tạ vonfram", "Các khối tạ vonfram được bố trí chính xác trên đầu gậy bản rộng, đi cùng vạch ngắm rõ nét."],
    th: ["หัวไม้ทรงกว้างถ่วงน้ำหนักด้วยทังสเตน", "จุดเด่นอยู่ที่การจัดวางตุ้มน้ำหนักทังสเตนอย่างแม่นยำและเส้นเล็งที่ดูเรียบสะอาดตา"],
    ms: ["Kepala lebar dengan pemberat tungsten", "Pemberat tungsten ditempatkan dengan tepat pada kepala yang lebar, dengan garis bidikan yang kemas dan jelas."],
    id: ["Kepala lebar dengan pemberat tungsten", "Pemberat tungsten ditata secara presisi pada kepala yang lebar, dilengkapi garis bidik yang tegas dan rapi."],
  },
  "heritage-center-shaft": {
    vi: ["Đầu gậy bằng đồng thanh, thân gắn chính giữa", "Tỷ lệ đầu gậy mang dấu ấn của thời kỳ ra mắt. Bề mặt đồng thanh vẫn được giữ nguyên."],
    th: ["หัวบรอนซ์แบบก้านกลาง", "สัดส่วนหัวไม้สะท้อนรูปแบบของยุคที่ผลิต ผิวบรอนซ์ยังคงสภาพเดิมโดยไม่ผ่านการแต่งผิวใหม่"],
    ms: ["Kepala gangsa dengan batang di tengah", "Nisbah bentuk kepala mencerminkan gaya zamannya. Permukaan gangsa masih dalam keadaan asal."],
    id: ["Kepala perunggu dengan batang di tengah", "Proporsi kepala mencerminkan gaya pada masanya. Permukaan perunggu tetap dibiarkan dalam kondisi aslinya."],
  },
  "studio-flow-neck-satin": {
    vi: ["Mẫu tham chiếu với cổ gậy uốn cong", "Cổ gậy nối liền với đầu gậy theo một đường cong mềm mại, hài hòa với hai bên vai đầu gậy."],
    th: ["รุ่นอ้างอิงจากสตูดิโอ · คอแบบโฟลว์เน็ก", "แนวโค้งของคอไม้เชื่อมต่อกับหัวพัตเตอร์อย่างนุ่มนวล รับกับเส้นไหล่ทั้งสองข้างที่ได้สมดุล"],
    ms: ["Model rujukan berleher lengkung", "Lengkungan leher bersambung dengan lancar ke kepala putter, seimbang dengan garis bahu di kedua-dua sisi."],
    id: ["Model acuan dengan leher melengkung", "Lekukan leher menyatu mulus dengan kepala putter dan selaras dengan garis bahu yang seimbang di kedua sisi."],
  },
};

const notes = {
  vi: {
    collectorNotes: "Nhìn từ mọi góc độ, các tỷ lệ đều được cân nhắc kỹ lưỡng. Càng quan sát gần, càng thấy rõ những chi tiết tinh tế của người thợ.",
    conditionNotes: "Gậy được nhà sưu tầm giữ gìn cẩn thận. Ảnh cho thấy vài dấu vết nhẹ khi cầm nắm. Không có thông tin xác nhận việc phục chế.",
    provenanceText: "Gậy được mua qua một nhà cung cấp chuyên về putter mà nhà sưu tầm quen biết. Người thực sự quan tâm có thể liên hệ để biết thêm chi tiết. Đây là dữ liệu mẫu, cần xác minh trước khi đăng chính thức.",
    includedItems: "Gậy putter, tay cầm đã lắp và bọc đầu gậy đồng bộ như trong ảnh.",
  },
  th: {
    collectorNotes: "สัดส่วนของพัตเตอร์ผ่านการออกแบบอย่างพิถีพิถันทุกมุม เมื่อพิจารณาใกล้ ๆ จะเห็นรายละเอียดเล็ก ๆ ที่แสดงถึงฝีมือช่าง",
    conditionNotes: "นักสะสมเก็บรักษาไว้อย่างดี มีรอยเล็กน้อยจากการหยิบจับตามที่เห็นในภาพ ไม่มีข้อมูลยืนยันว่าเคยผ่านการบูรณะ",
    provenanceText: "ได้มาจากผู้เชี่ยวชาญด้านพัตเตอร์ที่นักสะสมรู้จัก ผู้สนใจจริงสามารถสอบถามรายละเอียดเพิ่มเติมได้ ข้อมูลนี้เป็นตัวอย่างสำหรับการพัฒนาเว็บไซต์และต้องตรวจสอบก่อนเผยแพร่จริง",
    includedItems: "พัตเตอร์พร้อมกริปที่ติดตั้งแล้วและที่ครอบหัวพัตเตอร์เข้าชุดกันตามภาพ",
  },
  ms: {
    collectorNotes: "Dari setiap sudut, bentuknya tampak seimbang. Apabila dilihat dari dekat, terserlah kehalusan kerja tangan pembuatnya.",
    conditionNotes: "Dijaga rapi oleh pengumpul. Foto menunjukkan sedikit kesan pengendalian. Tiada maklumat yang mengesahkan kerja pemulihan pernah dilakukan.",
    provenanceText: "Diperoleh daripada pembekal khusus yang dikenali oleh pengumpul. Mereka yang benar-benar berminat boleh meminta butiran lanjut. Maklumat contoh ini perlu disahkan sebelum diterbitkan.",
    includedItems: "Putter dengan pemegang yang sudah dipasang dan sarung kepala sedondon seperti dalam foto.",
  },
  id: {
    collectorNotes: "Dari setiap sudut, proporsinya tampak dipertimbangkan dengan saksama. Detail kecil hasil keterampilan perajin semakin terlihat dari dekat.",
    conditionNotes: "Dirawat dengan baik oleh kolektor. Foto memperlihatkan sedikit bekas sentuhan. Tidak ada keterangan yang memastikan putter pernah direstorasi.",
    provenanceText: "Diperoleh melalui pemasok spesialis yang dikenal oleh kolektor. Peminat serius dapat meminta keterangan lebih lanjut. Data contoh ini perlu diverifikasi sebelum diterbitkan.",
    includedItems: "Putter dengan grip yang sudah terpasang dan penutup kepala yang serasi seperti pada foto.",
  },
} satisfies Record<VisitorOnlyLocale, Pick<PutterTranslation, "collectorNotes" | "conditionNotes" | "provenanceText" | "includedItems">>;

export function sampleTranslation(slug: string, title: string, locale: VisitorOnlyLocale): PutterTranslation | undefined {
  if (!Object.hasOwn(samples, slug)) return undefined;
  const [subtitle, overview] = samples[slug][locale];
  return {
    title, subtitle, overview, ...notes[locale],
    seoTitle: `${title} | ${BRAND_NAME}`,
    seoDescription: overview,
  };
}
