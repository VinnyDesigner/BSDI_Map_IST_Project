import { layersConfig } from './index';

export const getLayersConfig = async () => {
  try {
    const response = await fetch("http://localhost:3000/api/services");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result = await response.json();

    if (result && result.data && Array.isArray(result.data)) {
      return result.data.map(service => {
        const id = service.servicename.replace(/\s+/g, "-");
        const url = service.serviceurl;
        const isSecured = service.secured !== undefined 
          ? !!service.secured 
          : (url && url.includes("gis15.smartgeoapps.com"));
        return {
          id,
          title: service.servicename,
          url,
          visible: service.status,
          type: service.servicetype,
          secured: isSecured
        };
      });
    }
    throw new Error("Invalid API response format");
  } catch (error) {
    console.warn("[getLayersConfig] Failed to fetch from backend API. Falling back to static layers configuration:", error);
    return layersConfig;
  }
};