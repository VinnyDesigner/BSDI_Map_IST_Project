export const layersConfig = [
  {
    id: 'Marine',
    title: 'Marine',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/Marine/MapServer',
    visible: false,
    type: 'map-image',
    secured: true
  },
  {
    id: 'Health-Facilities',
    title: 'Health Facilities',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/HealthFacilities/MapServer',
    visible: false,
    type: 'map-image',
    secured: true
  },
  {
    id: 'BACA-Reserved',
    title: 'BACA Reserved',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/BACA_Reserved/MapServer',
    visible: false,
    type: 'map-image',
    secured: true
  },
  {
    id: 'IGA-Soil-Classification-2019',
    title: 'IGA Soil Classification 2019',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/IGA_Soil_Classification_2019/MapServer',
    visible: false,
    type: 'map-image',
    secured: true
  },
  {
    id: 'IGA-Pavement',
    title: 'IGA Pavement',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/IGA_Pavement/MapServer',
    visible: false,
    type: 'map-image',
    secured: true
  },
  {
    id: 'MOW-PlanningDesignConstruction',
    title: 'MOW Planning Design Construction',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/MOW_PlanningDesignConstruction/MapServer',
    visible: false,
    type: 'map-image',
    secured: true
  },
  {
    id: 'MOW-REHABILITATION',
    title: 'MOW Rehabilitation',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/MOW_REHABILITATION/MapServer',
    visible: false,
    type: 'map-image',
    secured: true
  },
  {
    id: 'SCE-SeaLevelRise',
    title: 'SCE Sea Level Rise',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/SCE_SeaLevelRise/MapServer',
    visible: false,
    type: 'map-image',
    secured: true
  },
  {
    id: 'TWA-Redlining-MapServer',
    title: 'TWA Redlining MapServer',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/TWA_Redlining/MapServer',
    visible: false,
    type: 'map-image',
    secured: true
  },
  {
    id: 'TRA-Mobile-Towers-WFS',
    title: 'TRA Mobile Towers WFS',
    url: 'https://gis15.smartgeoapps.com/server/services/BSDI/TRA_MobileTowers/MapServer/WFSServer',
    visible: false,
    type: 'wfs',
    wfsName: 'BSDI_TRA_MobileTowers:MOBILE_TOWERS',
    secured: true
  },
  {
    id: 'MSTP-Muharraq-Sewer-Buffer-Zone-WMS',
    title: 'MSTP Muharraq Sewer Buffer Zone WMS',
    url: 'https://gis15.smartgeoapps.com/server/services/BSDI/MSTP_MuharraqSewerBufferZone/MapServer/WMSServer',
    visible: false,
    type: 'wms',
    secured: true
  },
  {
    id: 'MOT-Placemarks-VectorTile',
    title: 'MOT Placemarks VectorTile',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/Hosted/MOT_Placemarks/VectorTileServer',
    visible: false,
    type: 'vector-tile',
    secured: true
  },
  {
    id: 'TWA-Redlining-FeatureServer',
    title: 'TWA Redlining FeatureServer',
    url: 'https://gis15.smartgeoapps.com/server/rest/services/BSDI/TWA_Redlining/FeatureServer/1',
    visible: false,
    type: 'feature',
    secured: true
  }
];
