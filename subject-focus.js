// BlurPad subject focus v1.3.0
// On-device saliency segmentation (MIT model: onnx-community/BiRefNet_lite-ONNX).
// The module is fetched only after the user selects Subject Focus and a photo is available.
(() => {
  // This 512px ONNX export is explicitly tested in browser WebGPU and WASM.
  // The previous 1024px BiRefNet model exhausts ONNX Runtime's memory at OrtRun.
  const MODEL_ID = "studioludens/birefnet-lite-512";
  const RUNTIME = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/+esm";
  const MODEL_SIDE = 512;
  let enginePromise = null;
  let maskCache = new WeakMap();
  let failedFiles = new WeakMap();
  let inferenceQueue = Promise.resolve();

  function report(message) {
    const el = document.getElementById("focusStatus");
    if (el) el.textContent = message;
  }

  function isMemoryError(error) {
    const text = String(error?.message || error || "");
    return /bad_alloc|out.of.memory|memory allocation|OrtRun|cannot allocate/i.test(text);
  }

  async function loadEngine() {
    if (enginePromise) return enginePromise;
    report("正在載入 512px 主體辨識模型（首次使用需下載模型）…");
    enginePromise = (async () => {
      const { AutoModel, AutoProcessor } = await import(RUNTIME);
      const hasWebGPU = !!navigator.gpu;
      const device = hasWebGPU ? "webgpu" : "wasm";
      const dtype = hasWebGPU ? "fp16" : "fp32";
      const load = async (backend, precision) => AutoModel.from_pretrained(MODEL_ID, {
        dtype: precision,
        device: backend,
        progress_callback: (event) => {
          if (event?.status === "progress" && Number.isFinite(event.progress)) {
            report("正在下載主體辨識模型：" + Math.round(event.progress) + "%");
          }
        }
      });
      let model;
      let backend = device;
      try {
        model = await load(device, dtype);
      } catch (error) {
        if (!hasWebGPU || isMemoryError(error)) throw error;
        report("WebGPU 不可用，改用 CPU 模型…");
        backend = "wasm";
        model = await load("wasm", "fp32");
      }
      const processor = await AutoProcessor.from_pretrained(MODEL_ID);
      report("模型已就緒（" + backend.toUpperCase() + "）");
      return { model, processor };
    })().catch((error) => {
      enginePromise = null;
      const note = isMemoryError(error)
        ? "模型記憶體不足。請關閉其他分頁，或切換回「延伸背景」模式。"
        : "模型載入失敗：" + (error?.message || error);
      report(note);
      throw new Error(note);
    });
    return enginePromise;
  }

  function maskCanvasFromLogits(logits, width, height) {
    const dims = logits?.dims || [];
    const data = logits?.data;
    const area = MODEL_SIDE * MODEL_SIDE;
    if (!data || !Number.isFinite(data.length) || data.length !== area || !Array.isArray(dims) && !dims?.length) {
      throw new Error("主體辨識模型回傳不正確的遮罩資料");
    }
    const canvas = document.createElement("canvas");
    canvas.width = MODEL_SIDE;
    canvas.height = MODEL_SIDE;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("無法建立主體遮罩");

    const pixels = new Uint8ClampedArray(area * 4);
    let coverage = 0;
    // The model produces raw logits, NOT output_image. Use sigmoid to recover
    // probability alpha, then scale back to source aspect via Canvas.
    for (let i = 0; i < area; i++) {
      const x = Number(data[i]);
      if (!Number.isFinite(x)) throw new Error("遮罩包含無效值");
      const alpha = 1 / (1 + Math.exp(-x));
      const v = Math.round(alpha * 255);
      pixels[i * 4] = pixels[i * 4 + 1] = pixels[i * 4 + 2] = 255;
      pixels[i * 4 + 3] = v;
      coverage += alpha;
    }
    coverage /= area;
    if (coverage <= 0.005 || coverage >= 0.995) {
      throw new Error("主體辨識結果異常，請換一張照片或使用延伸背景模式");
    }
    ctx.putImageData(new ImageData(pixels, MODEL_SIDE, MODEL_SIDE), 0, 0);
    const sourceMask = document.createElement("canvas");
    sourceMask.width = width;
    sourceMask.height = height;
    const sc = sourceMask.getContext("2d");
    if (!sc) throw new Error("無法縮放主體遮罩");
    sc.imageSmoothingEnabled = true;
    sc.imageSmoothingQuality = "high";
    sc.drawImage(canvas, 0, 0, width, height);
    return sourceMask;
  }

  async function computeMask(file, source) {
    const { model, processor } = await loadEngine();
    const sw = Number(source.naturalWidth || source.width);
    const sh = Number(source.naturalHeight || source.height);
    if (!sw || !sh) throw new Error("照片讀取失敗，無法辨識主體");

    report("正在辨識主體輪廓…");
    // Constrain both preprocessing and postprocessing to a fixed, small canvas.
    // The processor will normalize/resize it to the model's 512x512 input.
    const imageCanvas = document.createElement("canvas");
    const scale = Math.min(1, MODEL_SIDE / Math.max(sw, sh));
    imageCanvas.width = Math.max(1, Math.round(sw * scale));
    imageCanvas.height = Math.max(1, Math.round(sh * scale));
    const ic = imageCanvas.getContext("2d");
    if (!ic) throw new Error("無法產生辨識預覽");
    ic.drawImage(source, 0, 0, imageCanvas.width, imageCanvas.height);
    const png = await new Promise(resolve => imageCanvas.toBlob(resolve, "image/png"));
    if (!png) throw new Error("無法準備主體辨識圖片");
    const url = URL.createObjectURL(png);

    try {
      const { RawImage } = await import(RUNTIME);
      const img = await RawImage.fromURL(url);
      const { pixel_values } = await processor(img);
      const result = await model({ input_image: pixel_values });
      // The 512 export returns { logits }, unlike the old 1024 export.
      const logits = result?.logits || result?.output_image;
      if (!logits) throw new Error("模型沒有傳回主體遮罩");
      const mask = maskCanvasFromLogits(logits, imageCanvas.width, imageCanvas.height);
      report("主體辨識完成（512px 模型）");
      return mask;
    } catch (error) {
      if (isMemoryError(error)) {
        throw new Error("AI 主體辨識記憶體不足，請關閉其他分頁或切換「延伸背景」模式。");
      }
      throw error;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function maskForFile(file, source) {
    if (!file) throw new Error("沒有可辨識的圖片");
    if (failedFiles.has(file)) throw failedFiles.get(file);
    if (maskCache.has(file)) return maskCache.get(file);

    // All files are serialized: slider updates reuse the same promise, and
    // separate batch images cannot create simultaneous ONNX inference peaks.
    const task = inferenceQueue.catch(() => {}).then(() => computeMask(file, source));
    inferenceQueue = task.then(() => undefined, () => undefined);
    maskCache.set(file, task);
    try { return await task; }
    catch (error) {
      maskCache.delete(file);
      failedFiles.set(file, error);
      report("主體辨識失敗：" + (error?.message || error));
      throw error;
    }
  }

  // Preserve the entire source image regardless of output aspect ratio.
  // A separately blurred cover layer fills the unused canvas area. The
  // foreground uses contain, and the SAME contain transform is applied to
  // source and mask so every original corner and the sharp subject survive.
  function draw(ctx, source, mask, width, height, options, watermarkFn) {
    const sw = Number(source.naturalWidth || source.width);
    const sh = Number(source.naturalHeight || source.height);
    if (!sw || !sh || !width || !height) throw new Error("Invalid focus canvas or source dimensions.");

    const containScale = Math.min(width / sw, height / sh);
    const coverScale = Math.max(width / sw, height / sh);
    const fgW = sw * containScale, fgH = sh * containScale;
    const fgX = (width - fgW) / 2, fgY = (height - fgH) / 2;
    const bgW = sw * coverScale, bgH = sh * coverScale;
    const bgX = (width - bgW) / 2, bgY = (height - bgH) / 2;

    const mirror = !!options.mirror;
    const blur = options.backgroundBlurEnabled !== false && Number(options.blur) > 0;
    const radius = Math.max(0, Number(options.blur) || 0) *
      (width / Math.max(1, Number(options.width) || width));

    function place(target, image, x, y, w, h) {
      target.save();
      if (mirror) {
        target.translate(width, 0);
        target.scale(-1, 1);
      }
      target.drawImage(image, x, y, w, h);
      target.restore();
    }

    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);

    // Background fills 100% of the requested output size, but is only a
    // duplicated extension. Cropping is allowed here, never in foreground.
    if (blur) {
      ctx.save();
      ctx.filter = "blur(" + Math.max(0.1, radius).toFixed(2) + "px)";
      place(ctx, source, bgX, bgY, bgW, bgH);
      ctx.restore();
    } else {
      place(ctx, source, bgX, bgY, bgW, bgH);
    }

    // Main photo ALWAYS contains all four corners and keeps its aspect ratio.
    // The mask governs sharpness, NOT positioning or cropping.
    if (blur) {
      const softForeground = document.createElement("canvas");
      softForeground.width = width;
      softForeground.height = height;
      const softCtx = softForeground.getContext("2d");
      if (!softCtx) throw new Error("Unable to create focus layer.");
      softCtx.save();
      softCtx.filter = "blur(" + Math.max(0.1, radius).toFixed(2) + "px)";
      place(softCtx, source, fgX, fgY, fgW, fgH);
      softCtx.restore();
      ctx.drawImage(softForeground, 0, 0);

      if (!mask) throw new Error("Subject mask missing; refusing an unprotected blur.");
      const sharpSubject = document.createElement("canvas");
      sharpSubject.width = width;
      sharpSubject.height = height;
      const sharpCtx = sharpSubject.getContext("2d");
      if (!sharpCtx) throw new Error("Unable to create sharp subject layer.");
      place(sharpCtx, source, fgX, fgY, fgW, fgH);
      sharpCtx.globalCompositeOperation = "destination-in";
      place(sharpCtx, mask, fgX, fgY, fgW, fgH);
      sharpCtx.globalCompositeOperation = "source-over";
      ctx.drawImage(sharpSubject, 0, 0);
    } else {
      place(ctx, source, fgX, fgY, fgW, fgH);
    }

    if (typeof watermarkFn === "function") watermarkFn(ctx, width, height, options);
  }

  // True alpha cutout: retain original decoded subject pixels and apply the
  // existing segmentation matte. Never synthesize a replacement subject.
  // The output canvas MUST be created with alpha:true and encoded as PNG.
  function cutout(ctx, source, mask, width, height, options = {}) {
    if (!mask) throw new Error("沒有主體遮罩，無法輸出透明 PNG");
    const sw = Number(source.naturalWidth || source.width);
    const sh = Number(source.naturalHeight || source.height);
    if (!sw || !sh || !width || !height) throw new Error("摳圖尺寸無效");
    const scale = Math.min(width / sw, height / sh);
    const dw = sw * scale, dh = sh * scale;
    const dx = (width - dw) / 2, dy = (height - dh) / 2;

    function place(image) {
      ctx.save();
      if (options.mirror) {
        ctx.translate(width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(image, dx, dy, dw, dh);
      ctx.restore();
    }

    ctx.clearRect(0, 0, width, height);
    place(source);
    ctx.save();
    ctx.globalCompositeOperation = "destination-in";
    place(mask);
    ctx.restore();
  }

  window.BlurPadSubjectFocus = {
    maskForFile,
    draw,
    cutout,
    report,
    clear() { maskCache = new WeakMap(); failedFiles = new WeakMap(); report(""); },
  };
})();
