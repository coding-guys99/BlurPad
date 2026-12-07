const I18N = {
  "zh-TW": {
    app_title: "BlurPad",
    app_subtitle: "同圖雙層：背景 Blur、前景置中",

    lang_zhTW: "繁體中文",
    lang_en: "English",

    batch_title: "批次處理",
    optional: "選用",
    batch_desc: "用於一次處理整個資料夾\n一般情況請使用右側「即時預覽」",
    batch_drop: "拖曳資料夾到這裡",
    batch_hint: "或使用右上角按鈕",
    batch_pick: "選擇資料夾",
    run_batch: "批次輸出 ZIP",
    batch_folder: "資料夾",
    no_select: "（尚未選擇）",
    batch_count: "數量",
    batch_output: "輸出",
    batch_output_desc: "打包成 ZIP 下載",

    params_title: "參數",
    bg_option: "背景圖（可選）",
    clear: "清除",
    select_bg: "選擇背景圖",
    use_ori: "使用原圖",
    custom: "自訂",
    horizontal: "Mirror（左右鏡像）",
    reset: "重置",
    size: "尺寸",
    straighten_title: "照片扶正",
    straighten_reset: "歸零",
    straighten_hint: "正數逆時針、負數順時針；擴展畫布保留四角，不自動裁切。每次都從原圖重新校正。",
    image_mode_label: "圖片處理模式",
    image_mode_extended: "延伸背景（原本模式）",
    image_mode_subject: "主體對焦（AI 辨識）",
    image_mode_cutout: "AI 去背／摳圖（透明 PNG）",
    cutout_mode_hint: "真正透明背景，固定輸出 PNG；不套用背景、水印。可批次匯出。",
    image_mode_hint: "主體對焦只模糊人物／產品以外的區域。第一次使用需下載模型，照片留在本機處理；辨識不準的照片請改用延伸背景。",
    focus_start_hint: "首次使用需要下載模型（約數百 MB），處理速度依裝置而定。",
    background_blur_enabled: "啟用背景模糊",
    background_blur_hint: "延伸背景模式：保留完整前景；主體對焦模式：保留辨識到的主體。關閉後均不模糊。",
    blur_strength: "背景模糊強度",
    bg_dim: "背景亮度（壓暗）",
    bg_sat: "背景飽和度（降飽和）",
    output: "輸出",
    quality: "品質（JPG）",

    tab_image: "圖片",
    tab_watermark: "水印",
    tab_qr: "QR Code",

    watermark_title: "水印",
    watermark_subtitle: "上下線 + 中間文字，可拖曳、縮放與旋轉整組",
    watermark_enable: "啟用",
    watermark_text: "文字",
    watermark_top_line: "上線條",
    watermark_bottom_line: "下線條",
    watermark_color: "顏色",
    watermark_opacity: "透明度",
    watermark_scale: "整組大小",
    watermark_rotation: "旋轉",
    watermark_x: "水平位置",
    watermark_y: "垂直位置",
    watermark_drag_hint: "啟用後可直接拖曳預覽中的水印整組，並可調整大小與旋轉角度。",
    watermark_drag: "拖曳水印",

    qr_intro: "貼上網址即可自動產生 QR Code；也可切換為 Wi‑Fi QR。",
    qr_mode_url: "網址",
    qr_mode_wifi: "Wi‑Fi",
    qr_url_label: "網址",
    qr_url_hint: "可直接貼上網址；沒有 http/https 時會自動補上 https://。",
    qr_wifi_ssid: "Wi‑Fi 名稱（SSID）",
    qr_wifi_password: "密碼",
    qr_wifi_security: "安全類型",
    qr_wifi_wpa: "WPA / WPA2",
    qr_wifi_open: "無密碼",
    qr_wifi_hidden: "隱藏網路",
    qr_wifi_hint: "掃描後可由支援的手機直接加入 Wi‑Fi。",
    qr_wifi_need_ssid: "請輸入 Wi‑Fi 名稱（SSID）。",
    qr_wifi_ready: "Wi‑Fi QR 已產生",
    qr_empty: "貼上網址後，QR Code 會顯示在這裡。",
    qr_download: "下載 PNG",
    qr_clear: "清除",
    qr_library_error: "QR Code 元件載入失敗，請重新整理頁面後再試。",
    qr_download_error: "QR PNG 下載失敗，請再試一次。",
    qr_logo_title: "中間圖片 / Logo",
    qr_logo_subtitle: "預設置中，可調整大小與位置。",
    qr_logo_upload: "上傳圖片",
    qr_logo_clear: "移除圖片",
    qr_logo_none: "尚未上傳圖片",
    qr_logo_size: "圖片大小",
    qr_logo_x: "水平位置",
    qr_logo_y: "垂直位置",
    qr_logo_center: "回到中間",
    qr_logo_hint: "圖片後方會自動加入白底以提高掃描成功率；圖片過大或移到定位角附近仍可能影響掃描。",
    qr_logo_error: "圖片讀取失敗，請換一張圖片。",

    preview_title: "即時預覽",
    preview_empty: "拖一張圖片到這裡預覽（也可以點一下選檔）",
    preview_hint: "拖一張圖片到上方預覽框",
    rendering_preview: "正在產生預覽…",
    export_one: "輸出這張",
    export_video: "輸出影片",

    progress_title: "進度",
    current: "目前",
    done: "完成",
    success: "成功",
    fail: "失敗",

    reset_done: "已重置為預設值",
    exporting: "輸出中…",
    export_done: "完成。"
  },

  "en": {
    app_title: "BlurPad",
    app_subtitle: "Dual-layer: blurred background, centered subject",

    lang_zhTW: "Traditional Chinese",
    lang_en: "English",

    batch_title: "Batch",
    optional: "Optional",
    batch_desc: "Process a whole folder at once\nFor normal use, use Live Preview",
    batch_drop: "Drop a folder here",
    batch_hint: "or use the top-right button",
    batch_pick: "Select Folder",
    run_batch: "Export ZIP",
    batch_folder: "Folder",
    no_select: "(none)",
    batch_count: "Count",
    batch_output: "Output",
    batch_output_desc: "Download as ZIP",

    params_title: "Parameters",
    bg_option: "Background Image (Optional)",
    clear: "Clear",
    select_bg: "Select Background",
    use_ori: "Use Original",
    custom: "Custom",
    horizontal: "Mirror (Horizontal)",
    reset: "Reset",
    size: "Size",
    straighten_title: "Photo Straightening",
    straighten_reset: "Reset",
    straighten_hint: "Positive angles rotate counterclockwise; negative angles clockwise. Expand to retain all corners without auto-cropping; always reprocess from the original.",
    image_mode_label: "Image Processing Mode",
    image_mode_extended: "Extended Background (Classic)",
    image_mode_subject: "Subject Focus (AI Mask)",
    image_mode_cutout: "AI Cutout (Transparent PNG)",
    cutout_mode_hint: "True transparent background, PNG output only. No background or watermark. Batch supported.",
    image_mode_hint: "Subject Focus blurs only the area outside the detected person/product. The model downloads on first use and photos are processed locally. Switch back if detection is inaccurate.",
    focus_start_hint: "First use downloads a large model (hundreds of MB). Speed depends on your device.",
    background_blur_enabled: "Enable Background Blur",
    background_blur_hint: "Extended Background keeps the centered photo sharp; Subject Focus keeps the detected subject sharp. Disable to keep both backgrounds unblurred.",
    blur_strength: "Background Blur Strength",
    bg_dim: "Background brightness (dim)",
    bg_sat: "Background saturation",
    output: "Output",
    quality: "Quality (JPG)",

    tab_image: "Image",
    tab_watermark: "Watermark",
    tab_qr: "QR Code",

    watermark_title: "Watermark",
    watermark_subtitle: "Top/bottom lines with centered text; move, scale and rotate as one group",
    watermark_enable: "Enable",
    watermark_text: "Text",
    watermark_top_line: "Top line",
    watermark_bottom_line: "Bottom line",
    watermark_color: "Color",
    watermark_opacity: "Opacity",
    watermark_scale: "Group size",
    watermark_rotation: "Rotation",
    watermark_x: "Horizontal position",
    watermark_y: "Vertical position",
    watermark_drag_hint: "When enabled, drag the watermark group in the preview and adjust its size or rotation angle.",
    watermark_drag: "Drag watermark",

    qr_intro: "Paste a URL to generate a QR Code automatically, or switch to Wi‑Fi QR.",
    qr_mode_url: "URL",
    qr_mode_wifi: "Wi‑Fi",
    qr_url_label: "URL",
    qr_url_hint: "Paste a URL directly. If http/https is missing, https:// is added automatically.",
    qr_wifi_ssid: "Wi‑Fi name (SSID)",
    qr_wifi_password: "Password",
    qr_wifi_security: "Security",
    qr_wifi_wpa: "WPA / WPA2",
    qr_wifi_open: "No password",
    qr_wifi_hidden: "Hidden network",
    qr_wifi_hint: "Supported phones can scan this QR Code to join the Wi‑Fi network.",
    qr_wifi_need_ssid: "Enter the Wi‑Fi name (SSID).",
    qr_wifi_ready: "Wi‑Fi QR ready",
    qr_empty: "Paste a URL and the QR Code will appear here.",
    qr_download: "Download PNG",
    qr_clear: "Clear",
    qr_library_error: "The QR Code component could not load. Refresh the page and try again.",
    qr_download_error: "QR PNG download failed. Please try again.",
    qr_logo_title: "Center Image / Logo",
    qr_logo_subtitle: "Centered by default, with adjustable size and position.",
    qr_logo_upload: "Upload Image",
    qr_logo_clear: "Remove Image",
    qr_logo_none: "No image uploaded",
    qr_logo_size: "Image Size",
    qr_logo_x: "Horizontal Position",
    qr_logo_y: "Vertical Position",
    qr_logo_center: "Center Image",
    qr_logo_hint: "A white backing is added automatically for scan reliability. Very large images or positions near QR finder patterns may still affect scanning.",
    qr_logo_error: "The image could not be read. Please choose another image.",

    preview_title: "Live Preview",
    preview_empty: "Drop an image here (or click to choose)",
    preview_hint: "Drop an image into the preview area",
    rendering_preview: "Rendering preview...",
    export_one: "Export This Image",
    export_video: "Export Video",

    progress_title: "Progress",
    current: "Current",
    done: "Done",
    success: "OK",
    fail: "Fail",

    reset_done: "Reset to default.",
    exporting: "Exporting...",
    export_done: "Done."
  }
};

let currentLang = localStorage.getItem("lang") || "zh-TW";

function t(key, vars, fallback) {
  const s = I18N[currentLang]?.[key];
  return (s ?? fallback ?? key);
}

function applyI18n() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (!key) return;
    el.textContent = t(key, null, el.textContent);
  });
  applyLangSelectLabels();
}

function applyLangSelectLabels() {
  const sel = document.getElementById("langSelect");
  if (!sel) return;

  [...sel.options].forEach(opt => {
    const k = opt.getAttribute("data-i18n");
    if (k) {
      opt.textContent = t(k, null, opt.textContent);
      return;
    }

    if (opt.value === "zh-TW") opt.textContent = t("lang_zhTW", null, opt.textContent);
    else if (opt.value === "en") opt.textContent = t("lang_en", null, opt.textContent);
  });
}

function setLang(lang) {
  if (!I18N[lang]) return;
  currentLang = lang;
  localStorage.setItem("lang", lang);
  applyI18n();
}

window.i18n = { t, setLang, applyI18n };

(() => {
  const rotation = document.createElement("script");
  rotation.src = "./watermark-rotation.js?v=1.1.1";
  document.body.appendChild(rotation);

  const tools = document.createElement("script");
  tools.src = "./tool-tabs-qr.js?v=1.2.1";
  document.body.appendChild(tools);
})();