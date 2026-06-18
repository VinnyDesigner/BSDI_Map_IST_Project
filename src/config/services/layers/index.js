export const layersConfig = [
  {
    id: 'IGA-Soil-Classification-2019-Viewer',
    title: 'IGA Soil Classification 2019 Map Viewer',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/IGA_Soil_Classification_2019_Map_Viewer/MapServer',
    visible: false,
    type: 'map-image',
    secured: true
  },
  {
    id: 'IGA-Crushers-Quarriers-Viewer',
    title: 'IGA Crushers Quarriers Map Viewer',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/IGA_CRUSHERS_QUARRIERS_Map_Viewer/MapServer',
    visible: false,
    type: 'map-image',
    secured: true
  },
  {
    id: 'IGA-CancerData-Viewer',
    title: 'IGA Cancer Data Map Viewer',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/IGA_CancerData_MapViewer/MapServer',
    visible: false,
    type: 'map-image',
    secured: true
  },
  {
    id: 'IGA-AdminUnits-Viewer',
    title: 'IGA Admin Units Map Viewer',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/IGA_AdminUnits_Map_viewer/MapServer',
    visible: false,
    type: 'map-image',
    secured: true
  }
];

export const basemaps = [
  {
    id: "dark-gray-vector",
    title: "Dark Gray Canvas",
    thumbnail: "/assets/basemaps/dark-gray.jpg"
  },
  {
    id: "satellite",
    title: "Imagery",
    thumbnail: "/assets/basemaps/imagery.jpg"
  },
  {
    id: "hybrid",
    title: "Imagery Hybrid",
    thumbnail: "/assets/basemaps/hybrid.jpg"
  },
  {
    id: "gray-vector",
    title: "Light Gray Canvas",
    thumbnail: "/assets/basemaps/light-gray.jpg"
  },
  {
    id: "streets-navigation-vector",
    title: "Navigation Map",
    thumbnail: "/assets/basemaps/navigation.jpg"
  },
  {
    id: "oceans",
    title: "Oceans",
    thumbnail: "/assets/basemaps/oceans.jpg"
  }
];
