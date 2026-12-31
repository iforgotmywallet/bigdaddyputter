import { isAdminLocale } from "@/lib/locale-selection";
import type { AdminLocale, PutterStatus } from "@/lib/types";
import { BRAND_NAME, BRAND_SHORT_NAME } from "@/lib/constants";

export interface AdminPutterEditorMessages {
  newTitle: string;
  preview: string;
  identity: string;
  identityIntro: string;
  optionalDetails: string;
  playingSpecifications: string;
  playingSpecificationsIntro: string;
  categoryFields: {
    sections: Record<"headcovers" | "golfBags" | "accessories" | "additional", { title: string; intro: string }>;
    productCode: string;
    releaseDate: string;
    releaseEvent: string;
    edition: string;
    colorway: string;
    material: string;
    bagType: string;
    dividerTop: string;
    strapSystem: string;
    pocketCount: string;
    weightPounds: string;
    featureSummary: string;
    headcoverFit: string;
    handedness: string;
    closureType: string;
    accessoryType: string;
    dimensions: string;
    weightGrams: string;
    galleryOrigin: string;
    examples: Record<"releaseEvent" | "edition" | "colorway" | "material" | "bagType" | "headcoverFit" | "accessoryType" | "galleryOrigin", string>;
  };
  collectorDetails: string;
  collectorDetailsIntro: string;
  localizedContent: string;
  localizedContentIntro: string;
  catalogueState: string;
  catalogueStateIntro: string;
  brand: string;
  brandOther: string;
  brandOtherName: string;
  model: string;
  modelFamily: string;
  modelFamilyHelp: string;
  catalogCategory: string;
  category: string;
  releaseYear: string;
  title: string;
  subtitle: string;
  overview: string;
  collectorNotes: string;
  conditionNotes: string;
  provenanceText: string;
  includedItems: string;
  status: string;
  headMaterial: string;
  headStyle: string;
  finish: string;
  neckType: string;
  alignmentAid: string;
  lengthInches: string;
  headWeightGrams: string;
  shaft: string;
  grip: string;
  headcover: string;
  paintFill: string;
  coaStatus: string;
  coaHelp: string;
  serialNumber: string;
  conditionScore: string;
  location: string;
  provenanceSummary: string;
  priceMode: string;
  priceAmount: string;
  priceAmountHelp: string;
  currency: string;
  currencyHelp: string;
  newArrival: string;
  newArrivalHelp: string;
  featured: string;
  featuredHelp: string;
  published: string;
  publishedHelp: string;
  saving: string;
  save: string;
  titleHelp: string;
  internal: Record<"title" | "onlyYou" | "visitors" | "intro" | "visitorsSee" | "onRecord" | "nothing", string>;
  importText: {
    label: string;
    placeholder: string;
    import: string;
    importing: string;
    help: string;
    done: string;
    undo: string;
    failed: string;
  };
  toolbar: Record<"more" | "unsaved" | "saved" | "copyTitle" | "copyNotice" | "leaveTitle" | "leaveIntro" | "stay" | "leave", string>;
  languages: {
    tabs: string;
    original: string;
    translate: string;
    translateShort: string;
    translated: string;
    stop: string;
    waiting: string;
    translating: string;
    start: string;
    unfinished: string;
    ready: string;
    outdated: string;
    removed: string;
    keep: string;
    states: {
      empty: string;
      missing: string;
      outdated: string;
      running: string;
      ready: string;
      failed: string;
    };
    problems: {
      not_configured: string;
      busy: string;
      unauthorized: string;
      failed: string;
    };
  };
  priceModes: Record<"hidden" | "amount" | "on_request", string>;
  examples: {
    headStyle: string;
    headMaterial: string;
    finish: string;
    neckType: string;
    alignmentAid: string;
  };
  photography: {
    video: string;
    legend: string;
    intro: string;
    uploadingProgress: string;
    uploading: string;
    drop: string;
    formats: string;
    chooseFiles: string;
    primary: string;
    storedImage: string;
    makePrimary: string;
    moveLeft: string;
    moveRight: string;
    remove: string;
    orderLabel: string;
    empty: string;
    limitError: string;
    fileError: string;
    prepareError: string;
    uploadError: string;
    fileUploadError: string;
    unreadableError: string;
  };
  actions: {
    duplicateShort: string;
    deleteTitle: string;
    deleteIntro: string;
    confirmationLabel: string;
    delete: string;
  };
  errors: {
    invalidTranslations: string;
    databaseRequired: string;
    reviewFields: string;
    invalidField: string;
    invalidImages: string;
    saveFailed: string;
  };
}

const messages = {
  en: {
    common: {
      ownerMark: `${BRAND_SHORT_NAME} / OWNER`, metadataTitle: "Owner Archive", published: "Published", draft: "Draft",
      languages: { "zh-hant": "Traditional Chinese", "zh-hans": "Simplified Chinese", en: "English" },
      environments: { production: "Production", development: "Development", test: "Test" },
    },
    login: { privateAccess: "Private access", eyebrow: `${BRAND_NAME} / Owner`, title: "Enter the private catalogue.", intro: "Single-owner access. Sessions expire after twelve hours.", password: "Password", verifying: "Verifying…", enter: "Enter archive", invalid: "Invalid credentials.", notConfigured: "Owner access is not configured." },
    nav: { overview: "Overview", putters: "Items", categories: "Categories", inquiries: "Inquiries", testimonials: "Testimonials", settings: "Settings", signOut: "Sign out", viewSite: "View site" },
    dashboard: { title: "Overview", newPutter: "New item", published: "On the site", available: "Available", reserved: "Reserved", sold: "Sold", private: "Draft / private", inquiries: "New inquiries", recent: "Recently edited", viewCatalogue: "View catalogue", empty: "No catalogue activity yet. Add the first item to begin the collection." },
    settings: { title: "Settings", legend: "Identity and language", contactLegend: "Contact channels", brand: "Brand name", logo: "Logo text", defaultLocale: "Site and admin language", localeHelp: "Sets the owner console language and the visitor default when no saved preference or location is available.", email: "Contact email", location: "Location", whatsappUrl: "WhatsApp URL", wechatId: "WeChat ID", instagramUrl: "Instagram URL", xiaohongshuUrl: "Xiaohongshu URL", optionalHelp: "Leave optional channels empty to hide them from the contact page.", save: "Save settings", saved: "Settings saved. The site and owner console now use the selected default language.", invalid: "Review the settings. Email must be valid, and channel links must begin with http:// or https://.", databaseRequired: "Connect DATABASE_URL to save global settings. Until then, built-in defaults are read-only." },
    statuses: { available: "Available", reserved: "Reserved", sold: "Sold", display_only: "Private collection · Not for sale", private: "Private" },
    putters: { all: "All", item: "Item", status: "Status", visibility: "Visibility", updated: "Updated", category: "Category", search: "Search", searchPlaceholder: "Search by name or brand", clear: "Clear", count: "{count} items", noMatch: "No items match. Try another search or clear the filters.", title: "Collection items", newPutter: "New item", empty: "No items have been added yet. Create the first catalogue record to begin." },
    categories: { title: "Categories", hidden: "Hidden", intro: "Visitors browse by these categories. New items start in the default one.", addTitle: "Add a category", slug: "URL name", nameZhHant: "Traditional Chinese name", nameZhHans: "Simplified Chinese name", nameEn: "English name", descriptionZhHant: "Traditional Chinese description", descriptionZhHans: "Simplified Chinese description", descriptionEn: "English description", displayOrder: "Display order", default: "Default category", defaultHelp: "New items start in this category. The default category always remains active.", active: "Show on the public site", saveNew: "Add category", save: "Save category", saved: "Category saved.", invalid: "Review the category fields. The URL name must use lowercase letters, numbers, and hyphens.", databaseRequired: "Connect DATABASE_URL to manage categories." },
    inquiries: {
      sendEmail: "Write email", call: "Call", openWhatsApp: "Open WhatsApp", copy: "Copy", copied: "Copied",
      all: "All", region: "Country / region", about: "About", noneInView: "Nothing here right now.", updated: "Saved.", updateFailed: "Could not save. Please try again.", title: "Inquiries", export: "Export CSV",
      databaseRequired: "Configure DATABASE_URL to view stored inquiries.", empty: "No inquiries yet. New collector messages will appear here.",
      statuses: { new: "New", contacted: "Contacted", closed: "Closed" },
      contactMethods: { email: "Email", phone: "Phone", whatsapp: "WhatsApp", wechat: "WeChat" },
      status: "Status", internalNote: "Private note (only you see this)", update: "Update",
    },
    testimonials: {
      title: "Testimonials", caution: "Add only real quotes from collectors. They are stored here and are not shown on the public site yet.",
      add: "Add testimonial", name: "Name / initials", location: "Location", locale: "Language", quote: "Quote",
      publishImmediately: "Publish immediately", addStatement: "Add statement", empty: "No testimonials have been added yet.",
    },
    putterEditor: {
      newTitle: "New collection item", preview: "View public page",
      identity: "Item identity", identityIntro: "Required fields. You can save the item with just these details.",
      optionalDetails: "Specifications and collector details (optional)",
      playingSpecifications: "Head and playing specifications", playingSpecificationsIntro: "Record the measurements and build details a player or serious collector will look for first.",
      categoryFields: {
        sections: {
          headcovers: { title: "Headcover details", intro: "Record fit, handedness, construction, colourway, closure, and the release that identifies this cover." },
          golfBags: { title: "Golf bag details", intro: "Record the bag format, construction, carrying setup, storage, and limited-release features a collector will compare." },
          accessories: { title: "Accessory details", intro: "Record what the object is, its material, dimensions, finish, and Gallery or release origin." },
          additional: { title: "Category details", intro: "Record the release, material, colourway, and dimensions that distinguish this item." },
        },
        productCode: "Product / reference code", releaseDate: "Release date", releaseEvent: "Release / event", edition: "Edition / series", colorway: "Colourway", material: "Material",
        bagType: "Bag type", dividerTop: "Top / dividers", strapSystem: "Strap system", pocketCount: "Pocket count", weightPounds: "Weight (lb)", featureSummary: "Construction and features",
        headcoverFit: "Putter fit / shape", handedness: "Handedness", closureType: "Closure", accessoryType: "Accessory type", dimensions: "Dimensions", weightGrams: "Weight (grams)", galleryOrigin: "Gallery / release origin",
        examples: { releaseEvent: "2026 U.S. Open / Open Championship", edition: "Limited Release / Gallery Exclusive", colorway: "Liberty Blue / Black–Pink", material: "SSS / leather / technical fabric", bagType: "Pathfinder stand bag", headcoverFit: "Blade / Mid-Round / Mallet", accessoryType: "Ball marker / pivot tool", galleryOrigin: "Gallery Encinitas / Club Cameron" },
      },
      collectorDetails: "Condition and location", collectorDetailsIntro: "Visitors see these on the item page.",
      localizedContent: "Visitor-facing copy", localizedContentIntro: "Write once, in Chinese or English. The Translate button above fills in every other language.",
      catalogueState: "Availability, price, and visibility", catalogueStateIntro: "Status describes the item. Publishing controls whether the record appears on the public site.",
      brand: "Brand", brandOther: "Other brand…", brandOtherName: "Enter the brand name", model: "Item name / model", modelFamily: "Series / product family", modelFamilyHelp: "Group related designs, such as Timeless, Pathfinder, Gentleman Jackpot, or Gallery markers.", catalogCategory: "Main category", category: "Optional subcategory", releaseYear: "Release year",

      title: "Listing title", subtitle: "One-line specification summary", overview: "Overview", collectorNotes: "Collector notes", conditionNotes: "Condition notes", provenanceText: "Provenance", includedItems: "Included items",
      status: "Availability", headMaterial: "Head material", headStyle: "Head shape", finish: "Finish", neckType: "Neck / hosel", alignmentAid: "Alignment aid", lengthInches: "Length (inches)", headWeightGrams: "Head weight (grams)", shaft: "Shaft", grip: "Grip", headcover: "Headcover", paintFill: "Paint fill", coaStatus: "Certificate of authenticity", coaHelp: "Enter the certificate number, for example A-074011. Leave blank if there is none.", serialNumber: "Serial / registry number", conditionScore: "Condition score (0–10)", location: "Current location", provenanceSummary: "Source link / checking notes",
      priceMode: "Price display", priceAmount: "Price amount", priceAmountHelp: "Enter the normal amount, for example 35000—not cents.", currency: "Currency code", currencyHelp: "Three-letter code such as USD, HKD, CAD, or GBP.",
      newArrival: "New arrival", newArrivalHelp: "Shows a New arrival tag on the item and lists it on the New Arrivals page.",
      featured: "Feature in the catalogue", featuredHelp: "Raises this item in curated collection views after it is published.", published: "Publish to the website", publishedHelp: "Makes the record visible to visitors unless its availability is Private.", saving: "Saving…", save: "Save item",
      titleHelp: "Leave blank to use the maker and model.",
      internal: { title: "Internal record", onlyYou: "Only you see this", visitors: "Visitors see this", intro: "For your own records. Notes here never appear on the site. For the certificate and serial number, visitors only see a blurred placeholder with a lock icon, never the number.", visitorsSee: "Visitors see:", onRecord: "On record", nothing: "Nothing" },
      importText: { label: "Import text from an existing listing", placeholder: "Choose a listing", import: "Import text", importing: "Importing…", help: "Fills in the text, specifications and translations. Photos, price and the internal record are not copied.", done: "Imported text from “{name}”. Check that it matches this item.", undo: "Undo", failed: "The text could not be imported. Please try again." },
      toolbar: { more: "More actions", unsaved: "Not saved yet", saved: "Saved", copyTitle: "Duplicate item", copyNotice: "This is a copy of “{name}”. It is created only when you save. Check the serial number, certificate and photos.", leaveTitle: "Leave without saving?", leaveIntro: "Your changes on this page have not been saved.", stay: "Keep editing", leave: "Leave without saving" },
      languages: {
        tabs: "Language to view and edit",
        original: "Original",
        translate: "Translate to all languages",
        translateShort: "Translate",
        translated: "All translated",
        stop: "Stop",
        waiting: "Translating…",
        translating: "Translating: {names}",
        start: "Enter the maker and model, then translate everything at once.",
        unfinished: "Languages to finish: {count}. Until then visitors see the original text there.",
        ready: "All languages are ready. Review them above, then save.",
        outdated: "The original has changed since this was translated.",
        removed: "The original text was removed, so this will be removed when you save.",
        keep: "Keep this translation",
        states: { empty: "nothing to translate", missing: "not translated", outdated: "needs updating", running: "translating", ready: "ready", failed: "failed" },
        problems: { not_configured: "Translation is not set up yet. Add ANTHROPIC_API_KEY to the website’s settings.", busy: "The translation service is busy. Wait a minute and press Translate again.", unauthorized: "You have been signed out. Sign in from another tab, then press Translate again.", failed: "Some languages could not be translated. Press Translate again to retry them." },
      },
      priceModes: { hidden: "Hidden", amount: "Show amount", on_request: "On request" },
      examples: { headStyle: "Blade / Newport 2", headMaterial: "GSS / SSS / carbon steel", finish: "Tour satin / black oxide", neckType: "Plumber neck / flow neck", alignmentAid: "Top line / sight dot / naked" },
      photography: {
        video: "Video",
        legend: "Photography",
        intro: "Upload up to {max} photos and videos. The first photo becomes the catalogue cover.",
        uploadingProgress: "Uploading {current} of {total}…", uploading: "Uploading…", drop: "Drop photos and videos here",
        formats: "JPEG, PNG or WebP up to 12 MB · MP4, MOV or WebM up to 100 MB", chooseFiles: "Choose files", primary: "Primary", storedImage: "Stored image",
        makePrimary: "Make primary", moveLeft: "Move image left", moveRight: "Move image right", remove: "Remove", orderLabel: "Product image order",
        empty: "No photos or videos yet. The website shows a blank image for this item until you add one.",
        limitError: "A listing can have up to {max} photos and videos.", fileError: "{name} must be a JPEG, PNG or WebP photo under 12 MB, or an MP4, MOV or WebM video under 100 MB.",
        prepareError: "Could not prepare the upload.", uploadError: "The upload failed. Please try again.", fileUploadError: "Could not upload {name}.", unreadableError: "This browser cannot open {name}. For a video, export it as an H.264 MP4 and try again.",
      },
      actions: { duplicateShort: "Duplicate", deleteTitle: "Permanently delete this item", deleteIntro: "Deletes the catalogue record and its translations. Images are removed from storage only when no other record uses them.", confirmationLabel: "I understand this published item will disappear from the website and cannot be restored.", delete: "Delete item permanently" },
      errors: { invalidTranslations: "The translations could not be read. Check them and save again.", databaseRequired: "Configure DATABASE_URL before editing catalogue records.", reviewFields: "Review the highlighted fields.", invalidField: "Enter a valid value.", invalidImages: "The image list contains an unapproved path or storage key.", saveFailed: "The record could not be saved. No catalogue changes were applied." },
    } satisfies AdminPutterEditorMessages,
  },
  "zh-hant": {
    common: {
      ownerMark: `${BRAND_SHORT_NAME} / 藏家`, metadataTitle: "藏家管理台", published: "已發布", draft: "草稿",
      languages: { "zh-hant": "繁體中文", "zh-hans": "簡體中文", en: "英文" },
      environments: { production: "正式環境", development: "開發環境", test: "測試環境" },
    },
    login: { privateAccess: "管理員登入", eyebrow: `${BRAND_NAME} / 後台管理`, title: "登入管理後台。", intro: "請輸入管理員密碼以繼續。", password: "密碼", verifying: "驗證中…", enter: "登入後台", invalid: "登入資料不正確。", notConfigured: "管理員登入尚未設定。" },
    nav: { overview: "總覽", putters: "藏品管理", categories: "分類管理", inquiries: "客戶查詢", testimonials: "藏家評語", settings: "設定", signOut: "登出", viewSite: "查看網站" },
    dashboard: { title: "總覽", newPutter: "新增藏品", published: "網站上的藏品", available: "可供洽購", reserved: "已預留", sold: "已售出", private: "草稿／未公開", inquiries: "新查詢", recent: "最近編輯", viewCatalogue: "查看目錄", empty: "目前尚無記錄。新增第一件藏品以建立收藏目錄。" },
    settings: { title: "設定", legend: "品牌與語言", contactLegend: "聯絡渠道", brand: "品牌名稱", logo: "標誌文字", defaultLocale: "網站及管理介面語言", localeHelp: "設定管理介面的語言。訪客未選擇語言且無法判斷所在地時，網站也會使用此語言。", email: "聯絡電郵", location: "所在地", whatsappUrl: "WhatsApp 網址", wechatId: "微信 ID", instagramUrl: "Instagram 網址", xiaohongshuUrl: "小紅書網址", optionalHelp: "選填渠道留空後，聯絡頁面便不會顯示。", save: "儲存設定", saved: "設定已儲存，網站及管理介面已使用所選預設語言。", invalid: "請檢查設定。電郵必須有效，而渠道網址必須以 http:// 或 https:// 開頭。", databaseRequired: "請先設定 DATABASE_URL 才能儲存全域設定；目前只會顯示內建預設值。" },
    statuses: { available: "可供洽購", reserved: "已預留", sold: "已售出", display_only: "私人珍藏・非賣品", private: "未公開" },
    putters: { all: "全部", item: "藏品", status: "狀態", visibility: "公開情況", updated: "更新日期", category: "分類", search: "搜尋", searchPlaceholder: "按名稱或品牌搜尋", clear: "清除", count: "{count} 件藏品", noMatch: "沒有符合的藏品。請更改搜尋內容或清除篩選。", title: "藏品管理", newPutter: "新增藏品", empty: "尚未加入藏品。請建立第一筆收藏記錄。" },
    categories: { title: "分類管理", hidden: "已隱藏", intro: "訪客會按這些分類瀏覽。新藏品會先使用預設分類。", addTitle: "新增分類", slug: "網址名稱", nameZhHant: "繁體中文名稱", nameZhHans: "簡體中文名稱", nameEn: "英文名稱", descriptionZhHant: "繁體中文說明", descriptionZhHans: "簡體中文說明", descriptionEn: "英文說明", displayOrder: "顯示次序", default: "預設分類", defaultHelp: "新增藏品會先使用此分類；預設分類會保持公開。", active: "在網站顯示", saveNew: "新增分類", save: "儲存分類", saved: "分類已儲存。", invalid: "請檢查分類欄位；網址名稱只可使用小寫英文字母、數字及連字號。", databaseRequired: "請先連接 DATABASE_URL 才能管理分類。" },
    inquiries: {
      sendEmail: "撰寫電郵", call: "致電", openWhatsApp: "開啟 WhatsApp", copy: "複製", copied: "已複製",
      all: "全部", region: "國家／地區", about: "查詢藏品", noneInView: "目前沒有項目。", updated: "已儲存。", updateFailed: "未能儲存，請再試一次。", title: "客戶查詢", export: "匯出 CSV",
      databaseRequired: "請先設定 DATABASE_URL 才能查看已儲存的查詢。", empty: "目前尚無查詢；新的收藏家訊息會顯示於此。",
      statuses: { new: "新查詢", contacted: "已聯絡", closed: "已結案" },
      contactMethods: { email: "電郵", phone: "電話", whatsapp: "WhatsApp", wechat: "微信" },
      status: "狀態", internalNote: "私人備註（只有您看到）", update: "更新",
    },
    testimonials: {
      title: "藏家評語", caution: "只加入藏家的真實評語。評語目前只儲存在後台，尚未在網站上顯示。",
      add: "新增藏家評語", name: "姓名／縮寫", location: "所在地", locale: "語言", quote: "評語內容",
      publishImmediately: "立即發布", addStatement: "新增評語", empty: "尚未加入藏家評語。",
    },
    putterEditor: {
      newTitle: "新增藏品", preview: "查看公開頁面",
      identity: "藏品識別資料", identityIntro: "為必填欄位。填妥以下資料即可儲存藏品。",
      optionalDetails: "規格及收藏資料（選填）",
      playingSpecifications: "桿頭與實打規格", playingSpecificationsIntro: "優先記錄球手與資深藏家最關心的尺寸、重量及組裝配置。",
      categoryFields: {
        sections: {
          headcovers: { title: "桿套資料", intro: "記錄適用桿型、左右手、材質、配色、閉合方式及所屬發售活動。" },
          golfBags: { title: "球包資料", intro: "記錄球包款式、用料、背帶配置、收納及限量版本特色。" },
          accessories: { title: "配件資料", intro: "記錄配件種類、材質、尺寸、配色，以及 Gallery 或發售來源。" },
          additional: { title: "分類專屬資料", intro: "記錄能辨識此件藏品的發售、材質、配色與尺寸。" },
        },
        productCode: "產品／參考編號", releaseDate: "發售日期", releaseEvent: "發售活動／賽事", edition: "版本／系列", colorway: "配色", material: "材質",
        bagType: "球包款式", dividerTop: "頂部／分隔", strapSystem: "背帶系統", pocketCount: "口袋數量", weightPounds: "重量（磅）", featureSummary: "結構與特色",
        headcoverFit: "適用桿型／外形", handedness: "左右手", closureType: "閉合方式", accessoryType: "配件種類", dimensions: "尺寸", weightGrams: "重量（克）", galleryOrigin: "Gallery／發售來源",
        examples: { releaseEvent: "2026 美國公開賽 / 英國公開賽", edition: "限量發售 / Gallery 限定", colorway: "Liberty Blue / 黑粉配色", material: "SSS / 皮革 / 機能布料", bagType: "Pathfinder 企袋", headcoverFit: "Blade / Mid-Round / Mallet", accessoryType: "球標 / Pivot Tool", galleryOrigin: "Gallery Encinitas / Club Cameron" },
      },
      collectorDetails: "品相與所在地", collectorDetailsIntro: "訪客會在藏品頁面看到這些資料。",
      localizedContent: "訪客頁面文案", localizedContentIntro: "只需填寫一次，中文或英文均可。按上方的「翻譯成所有語言」，系統會填好其他語言。",
      catalogueState: "供應狀態、價格與公開設定", catalogueStateIntro: "供應狀態描述藏品本身；公開設定則決定訪客能否在網站看到此記錄。",
      brand: "品牌", brandOther: "其他品牌…", brandOtherName: "輸入品牌名稱", model: "藏品名稱／型號", modelFamily: "系列／產品家族", modelFamilyHelp: "用於歸類相近設計，例如 Timeless、Pathfinder、Gentleman Jackpot 或 Gallery 球標。", catalogCategory: "主要分類", category: "選填次分類", releaseYear: "發售年份",

      title: "藏品標題", subtitle: "一行規格摘要", overview: "藏品介紹", collectorNotes: "收藏筆記", conditionNotes: "品相說明", provenanceText: "來源紀錄", includedItems: "隨附配件",
      status: "供應狀態", headMaterial: "桿頭材質", headStyle: "桿頭造型", finish: "表面處理", neckType: "桿頸形式", alignmentAid: "瞄準標記", lengthInches: "桿長（吋）", headWeightGrams: "桿頭重量（克）", shaft: "桿身", grip: "握把", headcover: "桿頭套", paintFill: "填漆", coaStatus: "原廠認證書（COA）", coaHelp: "填寫認證書編號，例如 A-074011。沒有認證書請留空。", serialNumber: "序號／登記編號", conditionScore: "品相評分（0–10）", location: "目前所在地", provenanceSummary: "來源連結／查核備註",
      priceMode: "價格顯示方式", priceAmount: "價格金額", priceAmountHelp: "直接輸入正常金額，例如 35000；毋須換算成分。", currency: "貨幣代碼", currencyHelp: "使用三位英文字母，例如 USD、HKD、CAD 或 GBP。",
      newArrival: "新上架", newArrivalHelp: "在藏品上顯示「新上架」標籤，並列入「最新收藏」頁面。",
      featured: "列為精選藏品", featuredHelp: "公開後會在精選與收藏目錄排序中優先顯示。", published: "發布至網站", publishedHelp: "發布後訪客可看到此記錄；供應狀態若為「未公開」則仍不顯示。", saving: "儲存中…", save: "儲存藏品",
      titleHelp: "留空時會使用品牌及型號。",
      internal: { title: "內部紀錄", onlyYou: "只有您看到", visitors: "訪客可見", intro: "供您自己存檔，這裡的筆記不會在網站上顯示。至於認證書和序號，訪客只會看到模糊號碼和鎖頭圖示，不會看到號碼。", visitorsSee: "訪客看到：", onRecord: "已有紀錄", nothing: "不顯示" },
      importText: { label: "從現有藏品匯入文字", placeholder: "選擇藏品", import: "匯入文字", importing: "匯入中…", help: "會填入文案、規格及翻譯；不會複製照片、價格及內部紀錄。", done: "已匯入「{name}」的文字。請核對內容是否符合這件藏品。", undo: "復原", failed: "無法匯入文字，請再試一次。" },
      toolbar: { more: "更多操作", unsaved: "尚未儲存", saved: "已儲存", copyTitle: "複製藏品", copyNotice: "這是「{name}」的副本，按儲存後才會建立。請核對序號、證書及照片。", leaveTitle: "要離開而不儲存嗎？", leaveIntro: "此頁的修改尚未儲存。", stay: "繼續編輯", leave: "不儲存並離開" },
      languages: {
        tabs: "選擇要查看及編輯的語言",
        original: "原文",
        translate: "翻譯成所有語言",
        translateShort: "翻譯",
        translated: "已全部翻譯",
        stop: "停止",
        waiting: "翻譯中…",
        translating: "正在翻譯：{names}",
        start: "填寫品牌及型號後，即可一次翻譯成所有語言。",
        unfinished: "還有 {count} 種語言未完成；完成前，訪客會看到原文。",
        ready: "所有語言已準備好。核對後請儲存。",
        outdated: "翻譯後原文已有修改。",
        removed: "原文已刪除，儲存時會一併移除此翻譯。",
        keep: "保留此翻譯",
        states: { empty: "沒有可翻譯的內容", missing: "未翻譯", outdated: "需要更新", running: "翻譯中", ready: "已完成", failed: "翻譯失敗" },
        problems: { not_configured: "翻譯功能尚未設定。請在網站設定中加入 ANTHROPIC_API_KEY。", busy: "翻譯服務繁忙，請稍等一分鐘後再按翻譯。", unauthorized: "你已登出。請在另一個分頁登入，然後再按翻譯。", failed: "部分語言未能翻譯，請再按翻譯重試。" },
      },
      priceModes: { hidden: "隱藏價格", amount: "顯示金額", on_request: "歡迎詢價" },
      examples: { headStyle: "Blade / Newport 2", headMaterial: "GSS / SSS / 碳鋼", finish: "Tour Satin / Black Oxide", neckType: "Plumber Neck / Flow Neck", alignmentAid: "頂線 / 瞄準點 / 無標記" },
      photography: {
        video: "影片",
        legend: "藏品攝影",
        intro: "最多可上傳 {max} 個照片及影片；第一張照片會作為目錄封面。",
        uploadingProgress: "正在上傳第 {current} 張，共 {total} 張…", uploading: "上傳中…", drop: "將照片及影片拖放到此處",
        formats: "JPEG、PNG 或 WebP，每張最大 12 MB · MP4、MOV 或 WebM，每段最大 100 MB", chooseFiles: "選擇檔案", primary: "主圖", storedImage: "已儲存圖片",
        makePrimary: "設為主圖", moveLeft: "將圖片向左移", moveRight: "將圖片向右移", remove: "移除", orderLabel: "藏品圖片排序",
        empty: "尚未加入照片或影片；上傳前，網站會以預設空白圖片顯示此藏品。",
        limitError: "每件藏品最多可上傳 {max} 個照片及影片。", fileError: "{name} 必須是小於 12 MB 的 JPEG、PNG 或 WebP 照片，或小於 100 MB 的 MP4、MOV 或 WebM 影片。",
        prepareError: "目前無法準備上傳。", uploadError: "上傳失敗，請再試一次。", fileUploadError: "無法上傳 {name}。", unreadableError: "此瀏覽器無法開啟 {name}。如為影片，請匯出為 H.264 MP4 後再試。",
      },
      actions: { duplicateShort: "複製", deleteTitle: "永久刪除此件藏品", deleteIntro: "刪除藏品記錄及所有語言的文案。只有在沒有其他記錄使用圖片時，系統才會從圖庫移除檔案。", confirmationLabel: "我明白這件已發布的藏品會從網站移除，而且無法復原。", delete: "永久刪除藏品" },
      errors: { invalidTranslations: "無法讀取翻譯內容，請檢查後再儲存。", databaseRequired: "請先設定 DATABASE_URL 才能編輯收藏記錄。", reviewFields: "請檢查標示的欄位。", invalidField: "請輸入有效資料。", invalidImages: "圖片清單包含未核准的路徑或儲存識別碼。", saveFailed: "無法儲存記錄，收藏資料未有任何變更。" },
    } satisfies AdminPutterEditorMessages,
  },
  "zh-hans": {
    common: {
      ownerMark: `${BRAND_SHORT_NAME} / 藏家`, metadataTitle: "藏家管理台", published: "已发布", draft: "草稿",
      languages: { "zh-hant": "繁体中文", "zh-hans": "简体中文", en: "英文" },
      environments: { production: "正式环境", development: "开发环境", test: "测试环境" },
    },
    login: { privateAccess: "管理员登录", eyebrow: `${BRAND_NAME} / 后台管理`, title: "登录管理后台。", intro: "请输入管理员密码以继续。", password: "密码", verifying: "验证中…", enter: "登录后台", invalid: "登录信息不正确。", notConfigured: "管理员登录尚未设置。" },
    nav: { overview: "总览", putters: "藏品管理", categories: "分类管理", inquiries: "客户咨询", testimonials: "藏家评价", settings: "设置", signOut: "退出登录", viewSite: "查看网站" },
    dashboard: { title: "总览", newPutter: "新增藏品", published: "网站上的藏品", available: "可供购买", reserved: "已预留", sold: "已售出", private: "草稿／未公开", inquiries: "新咨询", recent: "最近编辑", viewCatalogue: "查看目录", empty: "目前暂无记录。添加第一件藏品以建立收藏目录。" },
    settings: { title: "设置", legend: "品牌与语言", contactLegend: "联系渠道", brand: "品牌名称", logo: "标志文字", defaultLocale: "网站及管理界面语言", localeHelp: "设置管理界面的语言。访客未选择语言且无法判断所在地时，网站也会使用此语言。", email: "联系邮箱", location: "所在地", whatsappUrl: "WhatsApp 网址", wechatId: "微信 ID", instagramUrl: "Instagram 网址", xiaohongshuUrl: "小红书网址", optionalHelp: "选填渠道留空后，联系页面便不会显示。", save: "保存设置", saved: "设置已保存，网站及管理界面已使用所选默认语言。", invalid: "请检查设置。邮箱必须有效，渠道网址必须以 http:// 或 https:// 开头。", databaseRequired: "请先设置 DATABASE_URL 才能保存全局设置；目前只会显示内置默认值。" },
    statuses: { available: "可供购买", reserved: "已预留", sold: "已售出", display_only: "私人收藏・非卖品", private: "未公开" },
    putters: { all: "全部", item: "藏品", status: "状态", visibility: "公开情况", updated: "更新日期", category: "分类", search: "搜索", searchPlaceholder: "按名称或品牌搜索", clear: "清除", count: "{count} 件藏品", noMatch: "没有符合的藏品。请更改搜索内容或清除筛选。", title: "藏品管理", newPutter: "新增藏品", empty: "尚未添加藏品。请创建第一条收藏记录。" },
    categories: { title: "分类管理", hidden: "已隐藏", intro: "访客会按这些分类浏览。新藏品会先使用默认分类。", addTitle: "新增分类", slug: "网址名称", nameZhHant: "繁体中文名称", nameZhHans: "简体中文名称", nameEn: "英文名称", descriptionZhHant: "繁体中文说明", descriptionZhHans: "简体中文说明", descriptionEn: "英文说明", displayOrder: "显示顺序", default: "默认分类", defaultHelp: "新增藏品会先使用此分类；默认分类会保持公开。", active: "在网站显示", saveNew: "新增分类", save: "保存分类", saved: "分类已保存。", invalid: "请检查分类字段；网址名称只能使用小写英文字母、数字和连字符。", databaseRequired: "请先连接 DATABASE_URL 才能管理分类。" },
    inquiries: {
      sendEmail: "撰写邮件", call: "拨打电话", openWhatsApp: "打开 WhatsApp", copy: "复制", copied: "已复制",
      all: "全部", region: "国家／地区", about: "咨询藏品", noneInView: "目前没有项目。", updated: "已保存。", updateFailed: "未能保存，请重试。", title: "客户咨询", export: "导出 CSV",
      databaseRequired: "请先设置 DATABASE_URL 才能查看已保存的咨询。", empty: "目前暂无咨询；新的藏家消息会显示在这里。",
      statuses: { new: "新咨询", contacted: "已联系", closed: "已结案" },
      contactMethods: { email: "邮箱", phone: "电话", whatsapp: "WhatsApp", wechat: "微信" },
      status: "状态", internalNote: "私人备注（只有您能看到）", update: "更新",
    },
    testimonials: {
      title: "藏家评价", caution: "只添加藏家的真实评价。评价目前只保存在后台，尚未在网站上显示。",
      add: "新增藏家评价", name: "姓名／缩写", location: "所在地", locale: "语言", quote: "评价内容",
      publishImmediately: "立即发布", addStatement: "新增评价", empty: "尚未添加藏家评价。",
    },
    putterEditor: {
      newTitle: "新增藏品", preview: "查看公开页面",
      identity: "藏品识别资料", identityIntro: "为必填项。填写以下信息即可保存藏品。",
      optionalDetails: "规格和收藏资料（选填）",
      playingSpecifications: "杆头与实打规格", playingSpecificationsIntro: "优先记录球手与资深藏家最关心的尺寸、重量及组装配置。",
      categoryFields: {
        sections: {
          headcovers: { title: "杆套资料", intro: "记录适用杆型、左右手、材质、配色、闭合方式及所属发售活动。" },
          golfBags: { title: "球包资料", intro: "记录球包款式、用料、背带配置、收纳及限量版本特色。" },
          accessories: { title: "配件资料", intro: "记录配件种类、材质、尺寸、配色，以及 Gallery 或发售来源。" },
          additional: { title: "分类专属资料", intro: "记录能识别这件藏品的发售、材质、配色与尺寸。" },
        },
        productCode: "产品／参考编号", releaseDate: "发售日期", releaseEvent: "发售活动／赛事", edition: "版本／系列", colorway: "配色", material: "材质",
        bagType: "球包款式", dividerTop: "顶部／分隔", strapSystem: "背带系统", pocketCount: "口袋数量", weightPounds: "重量（磅）", featureSummary: "结构与特色",
        headcoverFit: "适用杆型／外形", handedness: "左右手", closureType: "闭合方式", accessoryType: "配件种类", dimensions: "尺寸", weightGrams: "重量（克）", galleryOrigin: "Gallery／发售来源",
        examples: { releaseEvent: "2026 美国公开赛 / 英国公开赛", edition: "限量发售 / Gallery 限定", colorway: "Liberty Blue / 黑粉配色", material: "SSS / 皮革 / 功能布料", bagType: "Pathfinder 支架包", headcoverFit: "Blade / Mid-Round / Mallet", accessoryType: "球标 / Pivot Tool", galleryOrigin: "Gallery Encinitas / Club Cameron" },
      },
      collectorDetails: "品相与所在地", collectorDetailsIntro: "访客会在藏品页面看到这些资料。",
      localizedContent: "访客页面文案", localizedContentIntro: "只需填写一次，中文或英文均可。点击上方的“翻译成所有语言”，系统会填好其他语言。",
      catalogueState: "供应状态、价格与公开设置", catalogueStateIntro: "供应状态描述藏品本身；公开设置决定访客能否在网站看到这条记录。",
      brand: "品牌", brandOther: "其他品牌…", brandOtherName: "输入品牌名称", model: "藏品名称／型号", modelFamily: "系列／产品家族", modelFamilyHelp: "用于归类相近设计，例如 Timeless、Pathfinder、Gentleman Jackpot 或 Gallery 球标。", catalogCategory: "主要分类", category: "选填次分类", releaseYear: "发售年份",

      title: "藏品标题", subtitle: "一行规格摘要", overview: "藏品介绍", collectorNotes: "收藏笔记", conditionNotes: "品相说明", provenanceText: "来源记录", includedItems: "随附配件",
      status: "供应状态", headMaterial: "杆头材质", headStyle: "杆头造型", finish: "表面处理", neckType: "杆颈形式", alignmentAid: "瞄准标记", lengthInches: "杆长（英寸）", headWeightGrams: "杆头重量（克）", shaft: "杆身", grip: "握把", headcover: "杆头套", paintFill: "填漆", coaStatus: "原厂认证书（COA）", coaHelp: "填写认证书编号，例如 A-074011。没有认证书请留空。", serialNumber: "序号／登记编号", conditionScore: "品相评分（0–10）", location: "目前所在地", provenanceSummary: "来源链接／核对备注",
      priceMode: "价格显示方式", priceAmount: "价格金额", priceAmountHelp: "直接输入正常金额，例如 35000；无需换算成分。", currency: "货币代码", currencyHelp: "使用三位英文字母，例如 USD、HKD、CAD 或 GBP。",
      newArrival: "新上架", newArrivalHelp: "在藏品上显示“新上架”标签，并列入“最新收藏”页面。",
      featured: "列为精选藏品", featuredHelp: "公开后会在精选与收藏目录排序中优先显示。", published: "发布到网站", publishedHelp: "发布后访客可以看到这条记录；供应状态若为“未公开”则仍不显示。", saving: "保存中…", save: "保存藏品",
      titleHelp: "留空时会使用品牌和型号。",
      internal: { title: "内部记录", onlyYou: "仅您可见", visitors: "访客可见", intro: "供您自己存档，这里的笔记不会在网站上显示。至于认证书和序号，访客只会看到模糊号码和锁形图标，不会看到号码。", visitorsSee: "访客看到：", onRecord: "已有记录", nothing: "不显示" },
      importText: { label: "从现有藏品导入文字", placeholder: "选择藏品", import: "导入文字", importing: "导入中…", help: "会填入文案、规格和翻译；不会复制照片、价格和内部记录。", done: "已导入“{name}”的文字。请核对内容是否符合这件藏品。", undo: "撤销", failed: "无法导入文字，请重试。" },
      toolbar: { more: "更多操作", unsaved: "尚未保存", saved: "已保存", copyTitle: "复制藏品", copyNotice: "这是“{name}”的副本，点击保存后才会创建。请核对序列号、证书和照片。", leaveTitle: "要离开而不保存吗？", leaveIntro: "此页面的修改尚未保存。", stay: "继续编辑", leave: "不保存并离开" },
      languages: {
        tabs: "选择要查看和编辑的语言",
        original: "原文",
        translate: "翻译成所有语言",
        translateShort: "翻译",
        translated: "已全部翻译",
        stop: "停止",
        waiting: "翻译中…",
        translating: "正在翻译：{names}",
        start: "填写品牌和型号后，即可一次翻译成所有语言。",
        unfinished: "还有 {count} 种语言未完成；完成前，访客会看到原文。",
        ready: "所有语言已准备好。核对后请保存。",
        outdated: "翻译后原文已有修改。",
        removed: "原文已删除，保存时会一并移除此翻译。",
        keep: "保留此翻译",
        states: { empty: "没有可翻译的内容", missing: "未翻译", outdated: "需要更新", running: "翻译中", ready: "已完成", failed: "翻译失败" },
        problems: { not_configured: "翻译功能尚未设置。请在网站设置中加入 ANTHROPIC_API_KEY。", busy: "翻译服务繁忙，请稍等一分钟后再点击翻译。", unauthorized: "你已退出登录。请在另一个标签页登录，然后再点击翻译。", failed: "部分语言未能翻译，请再点击翻译重试。" },
      },
      priceModes: { hidden: "隐藏价格", amount: "显示金额", on_request: "欢迎询价" },
      examples: { headStyle: "Blade / Newport 2", headMaterial: "GSS / SSS / 碳钢", finish: "Tour Satin / Black Oxide", neckType: "Plumber Neck / Flow Neck", alignmentAid: "顶线 / 瞄准点 / 无标记" },
      photography: {
        video: "视频",
        legend: "藏品摄影",
        intro: "最多可上传 {max} 个照片和视频；第一张照片会作为目录封面。",
        uploadingProgress: "正在上传第 {current} 张，共 {total} 张…", uploading: "上传中…", drop: "将照片和视频拖放到此处",
        formats: "JPEG、PNG 或 WebP，每张最大 12 MB · MP4、MOV 或 WebM，每段最大 100 MB", chooseFiles: "选择文件", primary: "主图", storedImage: "已保存图片",
        makePrimary: "设为主图", moveLeft: "将图片向左移动", moveRight: "将图片向右移动", remove: "移除", orderLabel: "藏品图片排序",
        empty: "尚未添加照片或视频；上传前，网站会以默认空白图片显示此藏品。",
        limitError: "每件藏品最多可上传 {max} 个照片和视频。", fileError: "{name} 必须是小于 12 MB 的 JPEG、PNG 或 WebP 照片，或小于 100 MB 的 MP4、MOV 或 WebM 视频。",
        prepareError: "目前无法准备上传。", uploadError: "上传失败，请重试。", fileUploadError: "无法上传 {name}。", unreadableError: "此浏览器无法打开 {name}。如为视频，请导出为 H.264 MP4 后再试。",
      },
      actions: { duplicateShort: "复制", deleteTitle: "永久删除这件藏品", deleteIntro: "删除藏品记录及所有语言的文案。只有在没有其他记录使用图片时，系统才会从图库移除文件。", confirmationLabel: "我明白这件已发布的藏品会从网站移除，而且无法恢复。", delete: "永久删除藏品" },
      errors: { invalidTranslations: "无法读取翻译内容，请检查后再保存。", databaseRequired: "请先设置 DATABASE_URL 才能编辑收藏记录。", reviewFields: "请检查标记的字段。", invalidField: "请输入有效内容。", invalidImages: "图片列表包含未获准的路径或存储标识。", saveFailed: "无法保存记录，收藏数据未发生任何更改。" },
    } satisfies AdminPutterEditorMessages,
  },
} as const;

export function getAdminMessages(locale: AdminLocale) {
  return messages[locale];
}

export function adminStatusLabel(locale: AdminLocale, status: string) {
  const normalized = (["available", "reserved", "sold", "display_only", "private"].includes(status) ? status : "private") as PutterStatus;
  return messages[locale].statuses[normalized];
}

export function adminInquiryStatusLabel(locale: AdminLocale, status: string) {
  const normalized = (["new", "contacted", "closed"].includes(status) ? status : "new") as "new" | "contacted" | "closed";
  return messages[locale].inquiries.statuses[normalized];
}

export function adminContactMethodLabel(locale: AdminLocale, method: string) {
  const normalized = (["email", "phone", "whatsapp", "wechat"].includes(method) ? method : "email") as "email" | "phone" | "whatsapp" | "wechat";
  return messages[locale].inquiries.contactMethods[normalized];
}

export function adminLocaleLabel(locale: AdminLocale, value: string) {
  const normalized = isAdminLocale(value) ? value : "en";
  return messages[locale].common.languages[normalized];
}

export function adminEnvironmentLabel(locale: AdminLocale, value: string | undefined) {
  const normalized = (["production", "development", "test"].includes(value ?? "") ? value : "development") as "production" | "development" | "test";
  return messages[locale].common.environments[normalized];
}

export function adminDateLocale(locale: AdminLocale) {
  return locale === "zh-hans" ? "zh-CN" : locale === "zh-hant" ? "zh-HK" : "en-HK";
}

export function formatAdminMessage(template: string, values: Record<string, string | number>) {
  return Object.entries(values).reduce((message, [key, value]) => message.replace(`{${key}}`, String(value)), template);
}
