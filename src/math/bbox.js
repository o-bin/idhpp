export function computeContourBBox(points) {
  if (!points || points.length === 0) {
    return { xMin: 0, yMin: 0, xMax: 0, yMax: 0, width: 0, height: 0 };
  }

  let xMin = Infinity;
  let yMin = Infinity;
  let xMax = -Infinity;
  let yMax = -Infinity;

  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    if (pt.x < xMin) xMin = pt.x;
    if (pt.x > xMax) xMax = pt.x;
    if (pt.y < yMin) yMin = pt.y;
    if (pt.y > yMax) yMax = pt.y;
  }

  return {
    xMin,
    yMin,
    xMax,
    yMax,
    width: xMax - xMin,
    height: yMax - yMin
  };
}

export function computeGlyphBBox(contours) {
  if (!contours || contours.length === 0) {
    return { xMin: 0, yMin: 0, xMax: 0, yMax: 0, width: 0, height: 0 };
  }

  let xMin = Infinity;
  let yMin = Infinity;
  let xMax = -Infinity;
  let yMax = -Infinity;

  for (let i = 0; i < contours.length; i++) {
    const box = computeContourBBox(contours[i]);
    if (box.xMin < xMin) xMin = box.xMin;
    if (box.xMax > xMax) xMax = box.xMax;
    if (box.yMin < yMin) yMin = box.yMin;
    if (box.yMax > yMax) yMax = box.yMax;
  }

  if (xMin === Infinity) {
    return { xMin: 0, yMin: 0, xMax: 0, yMax: 0, width: 0, height: 0 };
  }

  return {
    xMin,
    yMin,
    xMax,
    yMax,
    width: xMax - xMin,
    height: yMax - yMin
  };
}

export function computeSubsetBBox(contours, indices) {
  if (!contours || !indices || indices.length === 0) {
    return { xMin: 0, yMin: 0, xMax: 0, yMax: 0, width: 0, height: 0 };
  }
  const subset = indices.map(i => contours[i]).filter(Boolean);
  return computeGlyphBBox(subset);
}

export default {
  computeContourBBox,
  computeGlyphBBox,
  computeSubsetBBox
};
