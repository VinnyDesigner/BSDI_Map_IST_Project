import Extent from '@arcgis/core/geometry/Extent';

/**
 * Defensively unions two Extent objects, ensuring the result is always a native Extent instance.
 * Handles cases where inputs might be null, undefined, plain JS objects, or lack the .union method.
 * 
 * @param {Object} extent1 - First extent (can be null/undefined, plain object, or Extent instance)
 * @param {Object} extent2 - Second extent (can be null/undefined, plain object, or Extent instance)
 * @returns {Extent|null} The combined extent as a native Extent instance, or null.
 */
export const safeUnion = (extent1, extent2) => {
  if (!extent1) {
    if (!extent2) return null;
    return extent2 instanceof Extent ? extent2.clone() : new Extent(extent2);
  }
  if (!extent2) {
    return extent1 instanceof Extent ? extent1.clone() : new Extent(extent1);
  }

  try {
    // Normalize both inputs to Extent objects if they aren't already
    const ext1 = extent1 instanceof Extent ? extent1 : new Extent(extent1);
    const ext2 = extent2 instanceof Extent ? extent2 : new Extent(extent2);

    if (typeof ext1.union === 'function') {
      const result = ext1.union(ext2);
      if (result) return result;
    }
  } catch (e) {
    console.warn('[geometryUtils] Native union failed, falling back to manual calculation:', e);
  }

  // Extract coordinates manually (supporting both Extent instances and plain objects)
  const xmin1 = extent1.xmin !== undefined ? extent1.xmin : extent1.xmin;
  const ymin1 = extent1.ymin !== undefined ? extent1.ymin : extent1.ymin;
  const xmax1 = extent1.xmax !== undefined ? extent1.xmax : extent1.xmax;
  const ymax1 = extent1.ymax !== undefined ? extent1.ymax : extent1.ymax;

  const xmin2 = extent2.xmin !== undefined ? extent2.xmin : extent2.xmin;
  const ymin2 = extent2.ymin !== undefined ? extent2.ymin : extent2.ymin;
  const xmax2 = extent2.xmax !== undefined ? extent2.xmax : extent2.xmax;
  const ymax2 = extent2.ymax !== undefined ? extent2.ymax : extent2.ymax;

  // Ensure coordinates are valid numbers before creating Extent
  const xmin = Math.min(xmin1, xmin2);
  const ymin = Math.min(ymin1, ymin2);
  const xmax = Math.max(xmax1, xmax2);
  const ymax = Math.max(ymax1, ymax2);

  if (isNaN(xmin) || isNaN(ymin) || isNaN(xmax) || isNaN(ymax)) {
    return null;
  }

  return new Extent({
    xmin,
    ymin,
    xmax,
    ymax,
    spatialReference: extent1.spatialReference || extent2.spatialReference
  });
};
