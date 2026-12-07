// BlurPad subject focus v1.3.0
// On-device saliency segmentation (MIT model: onnx-community/BiRefNet_lite-ONNX).
// The module is fetched only after the user selects Subject Focus and a photo is available.
(() => {
  const MODEL_ID = "onnx-community/BiRefNet_lite-ONNX";
  const RUNTIME = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/+esm";
  let enginePromise = null;
  let maskCache = new WeakMap();
  let generation = 0;

  function report(message) {
    const el = document.getElementById("focusStatus");
    if (el) el.textContent = message;
  }

  async function loadEngine() {
    if (enginePromise) return enginePromise;
    report("正在載入主體辨識模型（首次使用需下載較大的模型檔）…");
    enginePromise = (async () => {
      const { AutoModel, AutoProcessor, RawImage } = await import(RUNTIME);
      const model = await AutoModel.from_pretrained(MODEL_ID, {
        dtype: "fp32",
        device: "wasm",
        progress_callback: (event) => {
          if (event?.status === "progress" && Number.isFinite(event.progress)) {
            report("正在下載主體辨識模型：" + Math.round(event.progress) + "%");
          }
        },
      });
      const processor = await AutoProcessor.from_pretrained(MODEL_ID);
      return { model, processor, RawImage };
    })().catch((error) => {
      enginePromise = null;
      throw new Error("模型載入失敗：" + (error?.message || error));
    });
    return enginePromise;
  }

  async function maskForFile(file, source) {
    if (!file) throw new Error("沒有可辨識的圖片");
    if (maskCache.has(file)) return maskCache.get(file);

    const task = (async () => {
      const { model, processor, RawImage } = await loadEngine();
      report("正在辨識主體輪廓…");
      // Use a small source image to bound inference and memory, without altering
      // the original pixels used by the final composite.
      const maxSide = 1024;
      const sw = Number(source.naturalWidth || source.width);
      const sh = Number(source.naturalHeight || source.height);
      if (!sw || !sh) throw new Error("來源圖片無效");
      const sc = Math.min(1, maxSide / Math.max(sw, sh));
      const iw = Math.max(1, Math.round(sw * sc));
      const ih = Math.max(1, Math.round(sh * sc));
      const sample = document.createElement("canvas");
      sample.width = iw;
      sample.height = ih;
      sample.getContext("2d").drawImage(source, 0, 0, iw, ih);

      const png = await new Promise((resolve) => sample.toBlob(resolve, "image/png"));
      if (!png) throw new Error("無法準備辨識圖片");
      const url = URL.createObjectURL(png);
      try {
        const img = await RawImage.fromURL(url);
        const { pixel_values } = await processor(img);
        const result = await model({ input_image: pixel_values });
        const tensor = result.output_image?.[0];
        if (!tensor) throw new Error("模型未傳回主體遮罩");
        const mask = await RawImage.fromTensor(tensor.sigmoid().mul(255).to("uint8")).resize(iw, ih);
        const mw = mask.width, mh = mask.height;
        const src = mask.data;
        const channels = mask.channels || Math.max(1, Math.round(src.length / (mw * mh)));
        if (src.length < mw * mh || mw <= 0 || mh <= 0) throw new Error("遮罩資料不完整");

        const pixels = new Uint8ClampedArray(mw * mh * 4);
        let sum = 0;
        for (let i = 0; i < mw * mh; i++) {
          const v = src[i * channels];
          pixels[i * 4] = pixels[i * 4 + 1] = pixels[i * 4 + 2] = 255;
          pixels[i * 4 + 3] = v;
          sum += v;
        }
        const coverage = sum / (mw * mh * 255);
        if (coverage < .005 || coverage > .995) throw new Error("無法可靠辨識主體（遮罩範圍異常）");

        const canvas = document.createElement("canvas");
        canvas.width = mw;
        canvas.height = mh;
        canvas.getContext("2d").putImageData(new ImageData(pixels, mw, mh), 0, 0);
        report("主體辨識完成，可調整背景模糊強度");
        return canvas;
      } finally {
        URL.revokeObjectURL(url);
      }
    })();

    maskCache.set(file, task);
    try { return await task; }
    catch (error) {
      maskCache.delete(file);
      report("主體辨識失敗：" + (error?.message || error));
      throw error;
    }
  }

  // Returns same-scale mask canvas; source contours are preserved with a soft alpha edge.
  function draw(ctx, source, mask, width, height, options, watermarkFn) {
    const sw = Number(source.naturalWidth || source.width);
    const sh = Number(source.naturalHeight || source.height);
    // A straightened source has an expanded canvas. Contain it to avoid
    // cropping corners; unchanged photos keep the prior full-bleed behavior.
    const hasStraightening = Math.abs(Number(options.straightenAngle) || 0) > 0.0001;
    const scale = hasStraightening
      ? Math.min(width / sw, height / sh)
      : Math.max(width / sw, height / sh);
    const dx = (width - sw * scale) / 2;
    const dy = (height - sh * scale) / 2;
    const dw = sw * scale, dh = sh * scale;
    const flipped = !!options.mirror;
    const radius = Math.max(0, Number(options.blur) || 0) * (width / Math.max(1, Number(options.width) || width));
    const useBlur = options.backgroundBlurEnabled !== false && radius > 0;

    function cover(drawCtx, thing) {
      drawCtx.save();
      if (flipped) { drawCtx.translate(width, 0); drawCtx.scale(-1, 1); }
      drawCtx.drawImage(thing, dx, dy, dw, dh);
      drawCtx.restore();
    }

    // First layer: original image or blurred original image.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
    if (useBlur) {
      const blurred = document.createElement("canvas");
      blurred.width = width;
      blurred.height = height;
      const bc = blurred.getContext("2d");
      if (typeof window.detectCanvasFilterWorks === "function" && !window.detectCanvasFilterWorks()) {
        // Older Safari builds ignore CanvasRenderingContext2D.filter.
        const base = document.createElement("canvas");
        base.width = width; base.height = height;
        cover(base.getContext("2d"), source);
        const samples = 20, spread = Math.min(80, radius) / 1.5;
        bc.globalAlpha = 1 / samples;
        for (let n = 0; n < samples; n++) {
          const angle = n * Math.PI * 2 / samples;
          bc.drawImage(base, Math.cos(angle) * spread, Math.sin(angle) * spread);
        }
        bc.globalAlpha = 1;
      } else {
        bc.save();
        bc.filter = "blur(" + Math.max(.1, radius).toFixed(2) + "px)";
        cover(bc, source);
        bc.restore();
      }
      ctx.drawImage(blurred, 0, 0);
    } else {
      cover(ctx, source);
    }

    // Second layer: unmodified original subject pixels through the predicted alpha.
    if (useBlur) {
      const sharp = document.createElement("canvas");
      sharp.width = width;
      sharp.height = height;
      const sharpCtx = sharp.getContext("2d");
      cover(sharpCtx, source);
      sharpCtx.globalCompositeOperation = "destination-in";
      cover(sharpCtx, mask);
      sharpCtx.globalCompositeOperation = "source-over";
      ctx.drawImage(sharp, 0, 0);
    }

    if (typeof watermarkFn === "function") watermarkFn(ctx, width, height, options);
  }

  window.BlurPadSubjectFocus = {
    maskForFile,
    draw,
    report,
    clear() { maskCache = new WeakMap(); generation++; report(""); },
  };
})();
