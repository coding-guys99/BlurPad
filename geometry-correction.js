// BlurPad geometry correction v1.4.0
// Deterministic whole-image rotation with expanded canvas. No crop, warping,
// inferred perspective, or generative content. CCW angle is positive.
(() => {
  const DEG = Math.PI / 180;

  function rotatedDimensions(width, height, degrees) {
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
      throw new Error("Invalid image dimensions for straightening.");
    }
    if (!Number.isFinite(degrees) || Math.abs(degrees) > 45) {
      throw new Error("Straightening angle must be between -45° and +45°.");
    }
    if (Math.abs(degrees) < 0.0001) return { width, height };
    const rad = degrees * DEG;
    const cs = Math.abs(Math.cos(rad)), sn = Math.abs(Math.sin(rad));
    return { width: Math.ceil(width * cs + height * sn), height: Math.ceil(width * sn + height * cs) };
  }

  function rotateExpanded(image, degrees) {
    const width = Number(image.naturalWidth || image.width);
    const height = Number(image.naturalHeight || image.height);
    const { width: outW, height: outH } = rotatedDimensions(width, height, degrees);
    if (Math.abs(degrees) < 0.0001) return image;
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Unable to create straightening canvas.");
    ctx.translate(outW / 2, outH / 2);
    // Canvas positive rotation is clockwise in screen coordinates.
    ctx.rotate(-degrees * DEG);
    ctx.drawImage(image, -width / 2, -height / 2);
    return canvas;
  }

  window.BlurPadGeometry = { rotateExpanded, rotatedDimensions };
})();