import React, { useState, useEffect, useRef } from 'react';
import { Scissors, Ruler, Square, Box, ChevronDown, Eye, MousePointer2 } from 'lucide-react';
import SidePanel from './SidePanel';
import CustomSelect from './CustomSelect';
import { useLanguage } from '../context/LanguageContext';
import './Analysis3DPanel.css';
import { removeGPResultLayer } from '../geoprocessing/gpResultRenderer';

const TRANSLATIONS = {
  EN: {
    title: "3D Analysis",
    slice: "Slice",
    distance: "Distance",
    area: "Area",
    volume: "Volume",
    viewshed: "Viewshed",
    sliceAnalysis: "Slice Analysis",
    distanceAnalysis: "Distance Analysis",
    areaAnalysis: "Area Analysis",
    volumeAnalysis: "Volume Analysis",
    viewshedAnalysis: "Viewshed Analysis",
    mode: "Mode",
    unitSystem: "Unit System",
    cutFill: "Cut & Fill",
    cutOnly: "Cut Only",
    fillOnly: "Fill Only",
    metric: "Metric",
    imperial: "Imperial",
    meters: "Meters",
    kilometers: "Kilometers",
    feet: "Feet",
    miles: "Miles",
    results: "Results",
    direct: "Direct",
    horizontal: "Horizontal",
    vertical: "Vertical",
    perimeter: "Perimeter",
    cutVolume: "Cut Volume",
    fillVolume: "Fill Volume",
    netVolume: "Net Volume",
    emptyState: "Click on the map to start drawing.",
    newMeasurement: "New Measurement",
    observerHeight: "Observer Height (m)",
    maximumDistance: "Maximum Distance (m)",
    horizontalFieldOfView: "Horizontal Viewing Angle (°)",
    verticalFieldOfView: "Vertical Viewing Angle (°)",
    heading: "Heading (°)",
    tilt: "Tilt (°)",
    placeObserver: "Place Observer",
    placingObserver: "Click on scene to place...",
    observerPlaced: "Observer placed at",
    clearViewshed: "Clear Viewshed",
    newViewshed: "New Viewshed",
    observerLocation: "Observer Location",
    visibleArea: "Visible Area",
    hiddenArea: "Hidden Area",
    executionTime: "Execution Time",
    creationMethod: "Creation Method",
    interactivePlacement: "Interactive Placement",
    observerFromCamera: "Observer From Camera",
    interactiveOrientation: "Interactive Orientation",
    alongLine: "Along a Line",
    fromLayer: "From Layer",
    cameraObserver: "Camera Position",
    drawObserverLine: "Draw Line",
    isDrawing: "Click on map to draw line...",
    generateAlongLine: "Generate Along Line",
    selectPointLayer: "Select Point Layer",
    noPointLayers: "No point layers found",
    placeAndOrient: "Place & Orient",
    orientPrompt: "Click on map to place observer, then orient viewshed..."
  },
  AR: {
    title: "أدوات التحليل ثلاثي الأبعاد",
    slice: "المقطع",
    distance: "قياس المسافة",
    area: "قياس المساحة",
    volume: "قياس الحجم",
    viewshed: "تحليل مدى الرؤية (Viewshed)",
    sliceAnalysis: "تحليل المقطع",
    distanceAnalysis: "تحليل قياس المسافة",
    areaAnalysis: "تحليل قياس المساحة",
    volumeAnalysis: "تحليل قياس الحجم",
    viewshedAnalysis: "تحليل مدى الرؤية (Viewshed)",
    mode: "الوضع",
    unitSystem: "نظام الوحدات",
    cutFill: "حفر وردم",
    cutOnly: "حفر فقط",
    fillOnly: "ردم فقط",
    metric: "متري",
    imperial: "إمبراطوري",
    meters: "أمتار",
    kilometers: "كيلومترات",
    feet: "أقدام",
    miles: "أميال",
    results: "النتائج",
    direct: "المباشر",
    horizontal: "الأفقي",
    vertical: "الرأسي",
    perimeter: "المحيط",
    cutVolume: "حجم الحفر (Cut)",
    fillVolume: "حجم الردم (Fill)",
    netVolume: "صافي الحجم (Net)",
    emptyState: "انقر على الخريطة لبدء الرسم.",
    newMeasurement: "قياس جديد",
    observerHeight: "ارتفاع المراقب (متر)",
    maximumDistance: "أقصى مسافة (متر)",
    horizontalFieldOfView: "زاوية الرؤية الأفقية (°)",
    verticalFieldOfView: "زاوية الرؤية الرأسية (°)",
    heading: "الاتجاه (°)",
    tilt: "الامالة (°)",
    placeObserver: "تحديد نقطة المراقب",
    placingObserver: "انقر على المشهد لتحديد النقطة...",
    observerPlaced: "تم تحديد المراقب عند",
    clearViewshed: "مسح تحليل مدى الرؤية",
    newViewshed: "تحليل جديد",
    observerLocation: "موقع المراقب",
    visibleArea: "المساحة المرئية",
    hiddenArea: "المساحة المخفية",
    executionTime: "وقت التنفيذ",
    creationMethod: "طريقة الإنشاء",
    interactivePlacement: "تحديد تفاعلي على الخريطة",
    observerFromCamera: "مراقب من الكاميرا",
    interactiveOrientation: "توجيه تفاعلي",
    alongLine: "على طول خط",
    fromLayer: "من طبقة",
    cameraObserver: "موقع الكاميرا",
    drawObserverLine: "رسم خط",
    isDrawing: "انقر على الخريطة لرسم خط...",
    generateAlongLine: "توليد على طول الخط",
    selectPointLayer: "اختر طبقة النقاط",
    noPointLayers: "لم يتم العثور على طبقات نقاط",
    placeAndOrient: "تحديد وتوجيه",
    orientPrompt: "انقر لتحديد المراقب، ثم حرك الماوس وانقر لتوجيه الرؤية..."
  }
};

const TOOLS = [
  { id: 'slice',    icon: <Scissors size={18} />, label: 'Slice'    },
  { id: 'distance', icon: <Ruler    size={18} />, label: 'Distance' },
  { id: 'area',     icon: <Square   size={18} />, label: 'Area'     },
  { id: 'volume',   icon: <Box      size={18} />, label: 'Volume'   },
  { id: 'viewshed', icon: <Eye      size={18} />, label: 'Viewshed' },
];

const Analysis3DPanel = ({ 
  view, 
  is3D, 
  setIs3D, 
  spatialSettings, 
  setSpatialSettings, 
  onSpatialResult, 
  layerVisibility, 
  setLayerVisibility 
}) => {
  const { lang } = useLanguage();
  const currentLang = lang === 'AR' ? 'AR' : 'EN';
  
  const [activeTool, setActiveTool] = useState(null);
  const [measureData, setMeasureData] = useState(null);
  const widgetRef      = useRef(null);
  const widgetMountRef = useRef(null);

  // Refs to track the active 3D viewshed session
  const activeViewshedRunIdRef = useRef(null);
  const activeViewshedAnalysisRef = useRef(null);

  const getOrCreateRunId = () => {
    if (!activeViewshedRunIdRef.current) {
      activeViewshedRunIdRef.current = `viewshed-${Date.now()}`;
    }
    return activeViewshedRunIdRef.current;
  };

  const updateHistory = (updatedFields) => {
    if (activeViewshedRunIdRef.current && setSpatialSettings) {
      setSpatialSettings(prev => {
        if (!prev.history) return prev;
        const nextHistory = prev.history.map(item => {
          if (item.id === activeViewshedRunIdRef.current) {
            return { ...item, ...updatedFields };
          }
          return item;
        });
        return { ...prev, history: nextHistory };
      });
    }
  };

  // Viewshed Analysis State
  const [viewshedParams, setViewshedParams] = useState({
    observerHeight: 2,
    farDistance: 1000,
    horizontalAngle: 90,
    verticalAngle: 60,
    heading: 0,
    tilt: 90
  });
  const [observerPoint, setObserverPoint] = useState(null);
  const [isPlacingObserver, setIsPlacingObserver] = useState(false);
  const [viewshedResults, setViewshedResults] = useState(null);

  // New Viewshed workflow state
  const [creationMethod, setCreationMethod] = useState('interactive');
  const [linePoints, setLinePoints] = useState([]);
  const [isDrawingLine, setIsDrawingLine] = useState(false);
  const [selectedLayerId, setSelectedLayerId] = useState('');

  const viewshedObjRef = useRef(null);
  const watchHandlesRef = useRef([]);

  // Use refs to avoid stale closures in watchers
  const viewshedParamsRef = useRef(viewshedParams);
  useEffect(() => {
    viewshedParamsRef.current = viewshedParams;
  }, [viewshedParams]);

  const observerPointRef = useRef(observerPoint);
  useEffect(() => {
    observerPointRef.current = observerPoint;
  }, [observerPoint]);

  const clearWatchHandles = () => {
    watchHandlesRef.current.forEach(h => {
      try { h.remove(); } catch (_) {}
    });
    watchHandlesRef.current = [];
  };

  /* ── Helper: Setup Watchers for Viewshed Object ── */
  const setupWatchers = async (viewshedObj) => {
    clearWatchHandles();
    if (!view) return;
    try {
      const reactiveUtils = await import('@arcgis/core/core/reactiveUtils');
      const { default: Graphic } = await import('@arcgis/core/Graphic');
      
      const obsLayer = view.map.findLayerById('viewshed-observer-layer');

      const handles = [
        reactiveUtils.watch(
          () => viewshedObj.farDistance,
          (val) => {
            const rounded = Math.round(val);
            setViewshedParams(prev => {
              if (prev.farDistance !== rounded) {
                updateHistory({
                  title: `Viewshed 3D (${rounded}m)`,
                  maxDistance: rounded
                });
                return { ...prev, farDistance: rounded };
              }
              return prev;
            });
          }
        ),
        reactiveUtils.watch(
          () => viewshedObj.horizontalFieldOfView,
          (val) => {
            const rounded = Math.round(val);
            setViewshedParams(prev => {
              if (prev.horizontalAngle !== rounded) {
                updateHistory({ horizontalAngle: rounded });
                return { ...prev, horizontalAngle: rounded };
              }
              return prev;
            });
          }
        ),
        reactiveUtils.watch(
          () => viewshedObj.verticalFieldOfView,
          (val) => {
            const rounded = Math.round(val);
            setViewshedParams(prev => {
              if (prev.verticalAngle !== rounded) {
                updateHistory({ verticalAngle: rounded });
                return { ...prev, verticalAngle: rounded };
              }
              return prev;
            });
          }
        ),
        reactiveUtils.watch(
          () => viewshedObj.heading,
          (val) => {
            const rounded = Math.round(val);
            setViewshedParams(prev => {
              if (prev.heading !== rounded) {
                return { ...prev, heading: rounded };
              }
              return prev;
            });
          }
        ),
        reactiveUtils.watch(
          () => viewshedObj.tilt,
          (val) => {
            const rounded = Math.round(val);
            setViewshedParams(prev => {
              if (prev.tilt !== rounded) {
                return { ...prev, tilt: rounded };
              }
              return prev;
            });
          }
        ),
        reactiveUtils.watch(
          () => viewshedObj.observer,
          (obsPoint) => {
            if (!obsPoint) return;

            // Update graphics marker position
            if (obsLayer) {
              obsLayer.removeAll();
              const newGraphic = new Graphic({
                geometry: obsPoint,
                symbol: {
                  type: 'point-3d',
                  symbolLayers: [{
                    type: 'icon',
                    size: 14,
                    resource: { primitive: 'cross' },
                    material: { color: [220, 38, 38] }
                  }]
                },
                attributes: {
                  runId: activeViewshedRunIdRef.current
                }
              });
              obsLayer.add(newGraphic);
            }

            // Update base and height using local delta calculations
            const currentParams = viewshedParamsRef.current;
            setObserverPoint(prev => {
              if (!prev) {
                const basePt = obsPoint.clone();
                basePt.z = obsPoint.z - currentParams.observerHeight;
                return basePt;
              }
              if (Math.abs(prev.x - obsPoint.x) > 0.1 || Math.abs(prev.y - obsPoint.y) > 0.1) {
                const basePt = obsPoint.clone();
                basePt.z = obsPoint.z - currentParams.observerHeight;
                return basePt;
              } else {
                const newHeight = Math.max(0, Math.round(obsPoint.z - prev.z));
                setViewshedParams(p => {
                  if (p.observerHeight !== newHeight) {
                    updateHistory({ observerHeight: newHeight });
                    return { ...p, observerHeight: newHeight };
                  }
                  return p;
                });
                return prev;
              }
            });
          }
        )
      ];
      watchHandlesRef.current = handles;
    } catch (e) {
      console.error("Failed to setup viewshed watchers", e);
    }
  };

  /* ── Helper: Sample points along a line ── */
  const samplePointsAlongLine = (points, count) => {
    if (points.length === 0) return [];
    if (points.length === 1) return [points[0]];
    if (count <= 1) return [points[0]];

    const segments = [];
    let totalLength = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i+1];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dz = (p2.z || 0) - (p1.z || 0);
      const len = Math.sqrt(dx*dx + dy*dy + dz*dz);
      segments.push({ p1, p2, len });
      totalLength += len;
    }

    const sampled = [];
    for (let i = 0; i < count; i++) {
      const targetDist = (i / (count - 1)) * totalLength;
      let accumulated = 0;
      let found = false;
      for (const seg of segments) {
        if (accumulated + seg.len >= targetDist) {
          const factor = seg.len > 0 ? (targetDist - accumulated) / seg.len : 0;
          const x = seg.p1.x + (seg.p2.x - seg.p1.x) * factor;
          const y = seg.p1.y + (seg.p2.y - seg.p1.y) * factor;
          const z = (seg.p1.z || 0) + ((seg.p2.z || 0) - (seg.p1.z || 0)) * factor;
          
          const pt = points[0].clone();
          pt.x = x;
          pt.y = y;
          pt.z = z;
          sampled.push(pt);
          found = true;
          break;
        }
        accumulated += seg.len;
      }
      if (!found && segments.length > 0) {
        sampled.push(points[points.length - 1].clone());
      }
    }
    return sampled;
  };

  /* ── Method: Observer From Camera ── */
  const generateViewshedFromCamera = async () => {
    if (!view) return;
    clearViewshedOnly();
    
    const cam = view.camera;
    if (!cam || !cam.position) return;
    
    const cameraPos = cam.position.clone();
    setObserverPoint(cameraPos);
    
    setViewshedParams(prev => ({
      ...prev,
      heading: Math.round(cam.heading),
      tilt: Math.round(cam.tilt)
    }));
    
    try {
      const ViewshedModule = await import('@arcgis/core/analysis/Viewshed');
      const Viewshed = ViewshedModule.default || ViewshedModule;
      const ViewshedAnalysisModule = await import('@arcgis/core/analysis/ViewshedAnalysis');
      const ViewshedAnalysis = ViewshedAnalysisModule.default || ViewshedAnalysisModule;
      
      const viewshedObj = new Viewshed({
        observer: cameraPos,
        nearDistance: 0,
        farDistance: Number(viewshedParamsRef.current.farDistance),
        horizontalFieldOfView: Number(viewshedParamsRef.current.horizontalAngle),
        verticalFieldOfView: Number(viewshedParamsRef.current.verticalAngle),
        heading: Math.round(cam.heading),
        tilt: Math.round(cam.tilt)
      });
      
      if (activeViewshedAnalysisRef.current) {
        try { view.analyses.remove(activeViewshedAnalysisRef.current); } catch (_) {}
      }

      const viewshedAnalysis = new ViewshedAnalysis({
        viewsheds: [viewshedObj]
      });
      
      const runId = getOrCreateRunId();
      viewshedAnalysis.runId = runId;
      activeViewshedAnalysisRef.current = viewshedAnalysis;

      if (!view.analyses) {
        view.analyses = [];
      }
      view.analyses.add(viewshedAnalysis);
      
      viewshedObjRef.current = viewshedObj;
      
      const analysisView = await view.whenAnalysisView(viewshedAnalysis);
      analysisView.interactive = true;
      analysisView.selectedViewshed = viewshedObj;
      
      setupWatchers(viewshedObj);

      if (typeof onSpatialResult === 'function') {
        onSpatialResult({
          id: runId,
          title: `Viewshed 3D (${viewshedParamsRef.current.farDistance}m)`,
          count: 1,
          inputFeatureCount: 1,
          outputFeatureCount: 1,
          geometryType: 'Polygon',
          color: '#16a34a',
          analysisType: 'Viewshed Analysis (3D)',
          toolType: 'gp_viewshed',
          executionTime: 0,
          observerHeight: viewshedParamsRef.current.observerHeight,
          maxDistance: viewshedParamsRef.current.farDistance,
          horizontalAngle: viewshedParamsRef.current.horizontalAngle,
          verticalAngle: viewshedParamsRef.current.verticalAngle,
        });
      }
    } catch (e) {
      console.error("Failed to generate viewshed from camera position", e);
    }
  };

  /* ── Method: Along a Line ── */
  const generateViewshedAlongLine = async () => {
    if (linePoints.length < 2) return;
    clearViewshedOnly();
    
    const sampled = samplePointsAlongLine(linePoints, 5);
    if (sampled.length === 0) return;
    
    try {
      const ViewshedModule = await import('@arcgis/core/analysis/Viewshed');
      const Viewshed = ViewshedModule.default || ViewshedModule;
      const ViewshedAnalysisModule = await import('@arcgis/core/analysis/ViewshedAnalysis');
      const ViewshedAnalysis = ViewshedAnalysisModule.default || ViewshedAnalysisModule;
      
      const viewsheds = sampled.map(pt => {
        const ptWithHeight = pt.clone();
        ptWithHeight.z += Number(viewshedParams.observerHeight);
        return new Viewshed({
          observer: ptWithHeight,
          nearDistance: 0,
          farDistance: Number(viewshedParams.farDistance),
          horizontalFieldOfView: Number(viewshedParams.horizontalAngle),
          verticalFieldOfView: Number(viewshedParams.verticalAngle),
          heading: Number(viewshedParams.heading),
          tilt: Number(viewshedParams.tilt)
        });
      });
      
      if (activeViewshedAnalysisRef.current) {
        try { view.analyses.remove(activeViewshedAnalysisRef.current); } catch (_) {}
      }

      const viewshedAnalysis = new ViewshedAnalysis({
        viewsheds: viewsheds
      });
      
      const runId = getOrCreateRunId();
      viewshedAnalysis.runId = runId;
      activeViewshedAnalysisRef.current = viewshedAnalysis;

      if (!view.analyses) {
        view.analyses = [];
      }
      view.analyses.add(viewshedAnalysis);
      
      const analysisView = await view.whenAnalysisView(viewshedAnalysis);
      analysisView.interactive = true;
      analysisView.selectedViewshed = viewsheds[0];
      viewshedObjRef.current = viewsheds[0];
      
      setupWatchers(viewsheds[0]);
      setObserverPoint(sampled[0]);

      if (typeof onSpatialResult === 'function') {
        onSpatialResult({
          id: runId,
          title: `Viewshed 3D (${viewshedParams.farDistance}m)`,
          count: viewsheds.length,
          inputFeatureCount: viewsheds.length,
          outputFeatureCount: viewsheds.length,
          geometryType: 'Polygon',
          color: '#16a34a',
          analysisType: 'Viewshed Analysis (3D)',
          toolType: 'gp_viewshed',
          executionTime: 0,
          observerHeight: viewshedParams.observerHeight,
          maxDistance: viewshedParams.farDistance,
          horizontalAngle: viewshedParams.horizontalAngle,
          verticalAngle: viewshedParams.verticalAngle,
        });
      }
    } catch (e) {
      console.error("Failed to generate viewsheds along line", e);
    }
  };

  /* ── Method: From Layer ── */
  const generateViewshedFromLayer = async () => {
    if (!view || !selectedLayerId) return;
    const layer = view.map.findLayerById(selectedLayerId);
    if (!layer) return;
    
    clearViewshedOnly();
    
    try {
      const query = layer.createQuery();
      query.returnGeometry = true;
      const result = await layer.queryFeatures(query);
      const features = result.features;
      
      if (features.length === 0) {
        alert("No features found in the selected layer.");
        return;
      }
      
      const featuresToUse = features.slice(0, 10);
      
      const ViewshedModule = await import('@arcgis/core/analysis/Viewshed');
      const Viewshed = ViewshedModule.default || ViewshedModule;
      const ViewshedAnalysisModule = await import('@arcgis/core/analysis/ViewshedAnalysis');
      const ViewshedAnalysis = ViewshedAnalysisModule.default || ViewshedAnalysisModule;
      
      const viewsheds = featuresToUse.map(f => {
        const pt = f.geometry.clone();
        const ptWithHeight = pt.clone();
        ptWithHeight.z += Number(viewshedParams.observerHeight);
        return new Viewshed({
          observer: ptWithHeight,
          nearDistance: 0,
          farDistance: Number(viewshedParams.farDistance),
          horizontalFieldOfView: Number(viewshedParams.horizontalAngle),
          verticalFieldOfView: Number(viewshedParams.verticalAngle),
          heading: Number(viewshedParams.heading),
          tilt: Number(viewshedParams.tilt)
        });
      });
      
      if (activeViewshedAnalysisRef.current) {
        try { view.analyses.remove(activeViewshedAnalysisRef.current); } catch (_) {}
      }

      const viewshedAnalysis = new ViewshedAnalysis({
        viewsheds: viewsheds
      });
      
      const runId = getOrCreateRunId();
      viewshedAnalysis.runId = runId;
      activeViewshedAnalysisRef.current = viewshedAnalysis;

      if (!view.analyses) {
        view.analyses = [];
      }
      view.analyses.add(viewshedAnalysis);
      
      const analysisView = await view.whenAnalysisView(viewshedAnalysis);
      analysisView.interactive = true;
      analysisView.selectedViewshed = viewsheds[0];
      viewshedObjRef.current = viewsheds[0];
      
      setupWatchers(viewsheds[0]);
      setObserverPoint(featuresToUse[0].geometry.clone());

      if (typeof onSpatialResult === 'function') {
        onSpatialResult({
          id: runId,
          title: `Viewshed 3D (${viewshedParams.farDistance}m)`,
          count: viewsheds.length,
          inputFeatureCount: viewsheds.length,
          outputFeatureCount: viewsheds.length,
          geometryType: 'Polygon',
          color: '#16a34a',
          analysisType: 'Viewshed Analysis (3D)',
          toolType: 'gp_viewshed',
          executionTime: 0,
          observerHeight: viewshedParams.observerHeight,
          maxDistance: viewshedParams.farDistance,
          horizontalAngle: viewshedParams.horizontalAngle,
          verticalAngle: viewshedParams.verticalAngle,
        });
      }
    } catch (e) {
      console.error("Failed to generate viewsheds from layer", e);
    }
  };

  /* ── Action: Place Observer ── */
  const handlePlaceObserver = async () => {
    if (!view) return;
    
    if (observerPoint) {
      activeViewshedRunIdRef.current = null;
    }
    
    clearViewshedOnly();
    
    if (creationMethod === 'orientation') {
      try {
        const ViewshedAnalysisModule = await import('@arcgis/core/analysis/ViewshedAnalysis');
        const ViewshedAnalysis = ViewshedAnalysisModule.default || ViewshedAnalysisModule;
        
        if (activeViewshedAnalysisRef.current) {
          try { view.analyses.remove(activeViewshedAnalysisRef.current); } catch (_) {}
        }

        const viewshedAnalysis = new ViewshedAnalysis({ viewsheds: [] });
        const runId = getOrCreateRunId();
        viewshedAnalysis.runId = runId;
        activeViewshedAnalysisRef.current = viewshedAnalysis;

        if (!view.analyses) {
          view.analyses = [];
        }
        view.analyses.add(viewshedAnalysis);
        
        const analysisView = await view.whenAnalysisView(viewshedAnalysis);
        analysisView.interactive = true;
        
        await analysisView.place();
        
        const viewshedObj = viewshedAnalysis.viewsheds.getItemAt(0);
        if (viewshedObj) {
          viewshedObjRef.current = viewshedObj;
          analysisView.selectedViewshed = viewshedObj;
          setupWatchers(viewshedObj);
          setObserverPoint(viewshedObj.observer.clone());

          if (typeof onSpatialResult === 'function') {
            onSpatialResult({
              id: runId,
              title: `Viewshed 3D (${viewshedParams.farDistance}m)`,
              count: 1,
              inputFeatureCount: 1,
              outputFeatureCount: 1,
              geometryType: 'Polygon',
              color: '#16a34a',
              analysisType: 'Viewshed Analysis (3D)',
              toolType: 'gp_viewshed',
              executionTime: 0,
              observerHeight: viewshedParams.observerHeight,
              maxDistance: viewshedParams.farDistance,
              horizontalAngle: viewshedParams.horizontalAngle,
              verticalAngle: viewshedParams.verticalAngle,
            });
          }
        }
      } catch (e) {
        console.error("Interactive orientation placement failed", e);
      }
    } else if (creationMethod === 'line') {
      setIsDrawingLine(true);
      setLinePoints([]);
    } else if (creationMethod === 'camera') {
      generateViewshedFromCamera();
    } else {
      setIsPlacingObserver(true);
    }
  };

  /* ── Action: Change Creation Method ── */
  const handleCreationMethodChange = (method) => {
    setCreationMethod(method);
    clearViewshedOnly();
    setLinePoints([]);
    setIsDrawingLine(false);
    if (method === 'camera') {
      generateViewshedFromCamera();
    }
  };

  /* ── Cleanup ─────────────────────────────────────────────────────────── */
  const clearAll = () => {
    clearWatchHandles();
    viewshedObjRef.current = null;
    if (widgetRef.current) {
      try { widgetRef.current.destroy?.(); } catch (_) {}
      widgetRef.current = null;
    }
    if (activeViewshedAnalysisRef.current) {
      try { view?.analyses?.remove(activeViewshedAnalysisRef.current); } catch (_) {}
      activeViewshedAnalysisRef.current = null;
    }
    if (widgetMountRef.current) widgetMountRef.current.innerHTML = '';
    
    // Clean up active viewshed run details (layers, history, active run ID, and observer graphics)
    if (activeViewshedRunIdRef.current) {
      if (view && view.map) {
        try { removeGPResultLayer(view, activeViewshedRunIdRef.current); } catch (_) {}
      }
      if (setSpatialSettings) {
        setSpatialSettings(prev => ({
          ...prev,
          history: (prev.history || []).filter(r => r.id !== activeViewshedRunIdRef.current)
        }));
      }
      if (setLayerVisibility) {
        setLayerVisibility(prev => {
          const next = { ...prev };
          delete next[activeViewshedRunIdRef.current];
          return next;
        });
      }
    }

    if (view?.map) {
      try {
        const obsLayer = view.map.findLayerById('viewshed-observer-layer');
        if (obsLayer && obsLayer.graphics) {
          if (activeViewshedRunIdRef.current) {
            const obsToRemove = obsLayer.graphics.filter(g => g.attributes?.runId === activeViewshedRunIdRef.current).toArray();
            if (obsToRemove.length > 0) {
              obsLayer.removeMany(obsToRemove);
            }
          } else {
            obsLayer.removeAll();
          }
        }
      } catch (_) {}
    }

    activeViewshedRunIdRef.current = null;
    setActiveTool(null);
    setObserverPoint(null);
    setIsPlacingObserver(false);
    setViewshedResults(null);
    setLinePoints([]);
    setIsDrawingLine(false);
  };

  const clearViewshedOnly = () => {
    clearWatchHandles();
    viewshedObjRef.current = null;
    if (activeViewshedAnalysisRef.current) {
      try { view?.analyses?.remove(activeViewshedAnalysisRef.current); } catch (_) {}
      activeViewshedAnalysisRef.current = null;
    }
    if (view?.map && activeViewshedRunIdRef.current) {
      try {
        const obsLayer = view.map.findLayerById('viewshed-observer-layer');
        if (obsLayer && obsLayer.graphics) {
          const obsToRemove = obsLayer.graphics.filter(g => g.attributes?.runId === activeViewshedRunIdRef.current).toArray();
          if (obsToRemove.length > 0) {
            obsLayer.removeMany(obsToRemove);
          }
        }
      } catch (_) {}
    }
    setObserverPoint(null);
    setIsPlacingObserver(false);
    setViewshedResults(null);
    setLinePoints([]);
    setIsDrawingLine(false);
  };

  const handleClearViewshed = () => {
    if (activeViewshedRunIdRef.current) {
      if (view && view.map) {
        removeGPResultLayer(view, activeViewshedRunIdRef.current);
      }
      if (setSpatialSettings) {
        setSpatialSettings(prev => ({
          ...prev,
          history: (prev.history || []).filter(r => r.id !== activeViewshedRunIdRef.current)
        }));
      }
      if (setLayerVisibility) {
        setLayerVisibility(prev => {
          const next = { ...prev };
          delete next[activeViewshedRunIdRef.current];
          return next;
        });
      }
      activeViewshedRunIdRef.current = null;
    }
    clearViewshedOnly();
  };

  const handleNewViewshed = () => {
    activeViewshedRunIdRef.current = null;
    clearViewshedOnly();
  };

  const getPointLayers = () => {
    if (!view?.map) return [];
    return view.map.layers.filter(layer => 
      (layer.type === 'feature' || layer.type === 'geojson' || layer.type === 'csv') && 
      layer.geometryType === 'point'
    ).toArray();
  };

  useEffect(() => () => clearAll(), []);
  useEffect(() => { if (!is3D) clearAll(); }, [is3D]);

  // Click handler to place observer point or draw line in 3D scene
  useEffect(() => {
    if (!view || activeTool !== 'viewshed') return;

    let clickHandle;
    if (isPlacingObserver) {
      clickHandle = view.on('click', (event) => {
        event.stopPropagation();
        const point = event.mapPoint.clone();
        setObserverPoint(point);
        setIsPlacingObserver(false);
      });
    } else if (isDrawingLine) {
      clickHandle = view.on('click', (event) => {
        event.stopPropagation();
        const point = event.mapPoint.clone();
        setLinePoints(prev => [...prev, point]);
      });
    }

    return () => {
      if (clickHandle) clickHandle.remove();
    };
  }, [view, activeTool, isPlacingObserver, isDrawingLine]);

  // 1. Create Viewshed Analysis Object & Setup Interactive Mode (only for 'interactive' creation method)
  useEffect(() => {
    if (!view || activeTool !== 'viewshed' || creationMethod !== 'interactive') return;

    // Clear previous analyses
    try { view.analyses?.removeAll(); } catch (_) {}

    // Clear previous graphics
    const obsLayer = view.map.findLayerById('viewshed-observer-layer');
    if (obsLayer) obsLayer.removeAll();

    clearWatchHandles();
    viewshedObjRef.current = null;

    if (!observerPoint) {
      setViewshedResults(null);
      return;
    }

    async function setupViewshed() {
      let layer = obsLayer;
      if (!layer) {
        const { default: GraphicsLayer } = await import('@arcgis/core/layers/GraphicsLayer');
        layer = new GraphicsLayer({ id: 'viewshed-observer-layer', listMode: 'hide' });
        view.map.add(layer);
      }

      const { default: Graphic } = await import('@arcgis/core/Graphic');
      const pointWithHeight = observerPoint.clone();
      pointWithHeight.z += Number(viewshedParams.observerHeight);

      // Add visual observer marker
      const graphic = new Graphic({
        geometry: pointWithHeight,
        symbol: {
          type: 'point-3d',
          symbolLayers: [{
            type: 'icon',
            size: 14,
            resource: { primitive: 'cross' },
            material: { color: [220, 38, 38] }
          }]
        },
        attributes: {
          runId: getOrCreateRunId()
        }
      });
      layer.add(graphic);

      try {
        const ViewshedModule = await import('@arcgis/core/analysis/Viewshed');
        const Viewshed = ViewshedModule.default || ViewshedModule;
        const ViewshedAnalysisModule = await import('@arcgis/core/analysis/ViewshedAnalysis');
        const ViewshedAnalysis = ViewshedAnalysisModule.default || ViewshedAnalysisModule;

        const viewshedObj = new Viewshed({
          observer: pointWithHeight,
          nearDistance: 0,
          farDistance: Number(viewshedParams.farDistance),
          horizontalFieldOfView: Number(viewshedParams.horizontalAngle),
          verticalFieldOfView: Number(viewshedParams.verticalAngle),
          heading: Number(viewshedParams.heading),
          tilt: Number(viewshedParams.tilt)
        });

        const viewshedAnalysis = new ViewshedAnalysis({
          viewsheds: [viewshedObj]
        });

        if (!view.analyses) {
          view.analyses = [];
        }
        view.analyses.add(viewshedAnalysis);

        viewshedObjRef.current = viewshedObj;

        // Set interactive handles
        const analysisView = await view.whenAnalysisView(viewshedAnalysis);
        analysisView.interactive = true;
        analysisView.selectedViewshed = viewshedObj;

        // Watch viewshed properties to sync back to React state in real-time
        setupWatchers(viewshedObj);

        widgetRef.current = {
          destroy: () => {
            clearWatchHandles();
            viewshedObjRef.current = null;
            try { view.analyses?.remove(viewshedAnalysis); } catch (e) {}
            try {
              const lyr = view.map.findLayerById('viewshed-observer-layer');
              if (lyr) view.map.remove(lyr);
            } catch (e) {}
          }
        };
      } catch (err) {
        console.error('Failed to create Viewshed Analysis:', err);
      }
    }

    setupViewshed();

    return () => {
      clearWatchHandles();
      viewshedObjRef.current = null;
    };
  }, [view, activeTool, observerPoint, creationMethod]);

  // 2. Synchronize Form Changes back to Viewshed Object
  useEffect(() => {
    const viewshedObj = viewshedObjRef.current;
    if (!viewshedObj) return;

    if (Math.round(viewshedObj.farDistance) !== viewshedParams.farDistance) {
      viewshedObj.farDistance = viewshedParams.farDistance;
    }
    if (Math.round(viewshedObj.horizontalFieldOfView) !== viewshedParams.horizontalAngle) {
      viewshedObj.horizontalFieldOfView = viewshedParams.horizontalAngle;
    }
    if (Math.round(viewshedObj.verticalFieldOfView) !== viewshedParams.verticalAngle) {
      viewshedObj.verticalFieldOfView = viewshedParams.verticalAngle;
    }
    if (Math.round(viewshedObj.heading) !== viewshedParams.heading) {
      viewshedObj.heading = viewshedParams.heading;
    }
    if (Math.round(viewshedObj.tilt) !== viewshedParams.tilt) {
      viewshedObj.tilt = viewshedParams.tilt;
    }

    // Update observer height
    const targetZ = (observerPoint?.z || 0) + viewshedParams.observerHeight;
    if (Math.round(viewshedObj.observer.z) !== Math.round(targetZ)) {
      const newObs = viewshedObj.observer.clone();
      newObs.z = targetZ;
      viewshedObj.observer = newObs;
    }
  }, [viewshedParams, observerPoint]);

  /* ── Activate tool ───────────────────────────────────────────────────── */
  const activateTool = async (toolId) => {
    if (!view) return;
    
    // Switch map view to 3D SceneView automatically if not in 3D
    if (toolId === 'viewshed' && !is3D && setIs3D) {
      setIs3D(true);
      await new Promise(r => setTimeout(r, 100));
    }

    if (activeTool === toolId) { clearAll(); return; }

    if (widgetRef.current) {
      try { widgetRef.current.destroy?.(); } catch (_) {}
      widgetRef.current = null;
    }
    try { view?.analyses?.removeAll(); } catch (_) {}
    if (widgetMountRef.current) widgetMountRef.current.innerHTML = '';

    setActiveTool(toolId);
    await new Promise(r => setTimeout(r, 30));

    switch (toolId) {
      case 'slice': {
        const { default: Slice } = await import('@arcgis/core/widgets/Slice');
        const w = new Slice({ view });
        w.viewModel.start();
        widgetRef.current = { destroy: () => w.destroy() };
        break;
      }
      case 'distance': {
        const { default: DLM } = await import('@arcgis/core/widgets/DirectLineMeasurement3D');
        const { watch } = await import('@arcgis/core/core/reactiveUtils');
        const w = new DLM({ view }); // No container! Headless widget.
        w.viewModel.start();
        setMeasureData({}); // Trigger re-render
        
        const handle = watch(
          () => w.viewModel.measurement,
          (measurement) => setMeasureData(measurement)
        );

        widgetRef.current = {
          viewModel: w.viewModel,
          destroy: () => { handle.remove(); w.destroy(); setMeasureData(null); }
        };
        break;
      }
      case 'area': {
        const { default: AM } = await import('@arcgis/core/widgets/AreaMeasurement3D');
        const { watch } = await import('@arcgis/core/core/reactiveUtils');
        const w = new AM({ view }); // Headless
        w.viewModel.start();
        setMeasureData({}); // Trigger re-render
        
        const handle = watch(
          () => w.viewModel.measurement,
          (measurement) => setMeasureData(measurement)
        );

        widgetRef.current = {
          viewModel: w.viewModel,
          destroy: () => { handle.remove(); w.destroy(); setMeasureData(null); }
        };
        break;
      }
      case 'volume': {
        const { default: VMA } = await import('@arcgis/core/analysis/VolumeMeasurementAnalysis');
        const { default: SVM } = await import('@arcgis/core/widgets/Sketch/SketchViewModel');
        const { default: GraphicsLayer } = await import('@arcgis/core/layers/GraphicsLayer');
        const { watch } = await import('@arcgis/core/core/reactiveUtils');
        
        const layer = new GraphicsLayer({ listMode: 'hide', elevationInfo: { mode: 'on-the-ground' } });
        view.map.add(layer);

        const analysis = new VMA();
        view.analyses.add(analysis);
        
        const svm = new SVM({
          view,
          layer,
          polygonSymbol: {
            type: "polygon-3d",
            symbolLayers: [{
              type: "fill",
              material: { color: [223, 38, 28, 0.1] },
              outline: { color: [223, 38, 28, 0.8], size: 2 }
            }]
          }
        });

        // Start drawing immediately
        svm.create("polygon");

        // Set initial data to trigger re-render so panel is not empty
        setMeasureData({ cutVolume: 0, fillVolume: 0, netVolume: 0, mode: 'all' });

        // Sync sketch geometry to analysis
        const updateAnalysis = () => {
          if (layer.graphics.length > 0) {
            analysis.geometry = layer.graphics.getItemAt(0).geometry;
          }
        };

        const svmHandle = svm.on(["create", "update", "undo", "redo"], updateAnalysis);

        let isDestroyed = false;
        let watchHandle = null;

        view.whenAnalysisView(analysis).then((analysisView) => {
          if (isDestroyed) return;
          watchHandle = watch(
            () => analysisView.result,
            (result) => {
              setMeasureData(prev => ({
                ...prev,
                cutVolume: result?.cutVolume?.value ?? 0,
                fillVolume: result?.fillVolume?.value ?? 0,
                netVolume: result?.netVolume?.value ?? 0
              }));
            }
          );
        });

        widgetRef.current = { 
          viewModel: analysis, 
          isAnalysis: true,
          destroy: () => { 
            isDestroyed = true;
            if (svmHandle) svmHandle.remove();
            if (watchHandle) watchHandle.remove();
            try { svm.destroy(); } catch(e) {}
            try { view.map.remove(layer); } catch(e) {}
            try { view.analyses.remove(analysis); } catch(e) {}
            setMeasureData(null);
          } 
        };
        break;
      }
      case 'viewshed': {
        setObserverPoint(null);
        setIsPlacingObserver(true);
        break;
      }
      default: break;
    }
  };

  if (!is3D) return null;

  const activeLabel = activeTool ? TRANSLATIONS[currentLang][activeTool + 'Analysis'] : '';
  const isPanelOpen = !!activeTool && activeTool !== 'slice';

  const handleNewMeasurement = () => {
    if (activeTool === 'viewshed') {
      setObserverPoint(null);
      setIsPlacingObserver(true);
      return;
    }
    if (widgetRef.current?.isAnalysis) {
      // Re-activate tool to reset analysis (since VMA doesn't have .clear())
      const toolId = activeTool;
      clearAll();
      setTimeout(() => activateTool(toolId), 50);
      return;
    }
    if (widgetRef.current?.viewModel) {
      widgetRef.current.viewModel.clear();
      widgetRef.current.viewModel.start();
    }
  };

  const renderCustomUI = () => {
    if (!activeTool || (!widgetRef.current?.viewModel && activeTool !== 'viewshed')) return null;
    
    const vm = widgetRef.current?.viewModel;

    return (
      <div className="measure-panel-wrapper">
        <div className="measure-content-scroll">
          {activeTool === 'viewshed' ? (
            <>
              {/* Creation Method Dropdown */}
              <div className="measure-section" style={{ marginBottom: '16px' }}>
                <label className="gp-field-label">{TRANSLATIONS[currentLang].creationMethod}</label>
                <CustomSelect
                  value={creationMethod}
                  onChange={(val) => handleCreationMethodChange(val)}
                  options={[
                    { value: "interactive", label: TRANSLATIONS[currentLang].interactivePlacement },
                    { value: "camera", label: TRANSLATIONS[currentLang].observerFromCamera },
                    { value: "orientation", label: TRANSLATIONS[currentLang].interactiveOrientation },
                    { value: "line", label: TRANSLATIONS[currentLang].alongLine }
                  ]}
                />
              </div>

              {/* Observer Location Inline Field */}
              {(creationMethod === 'interactive' || creationMethod === 'camera' || creationMethod === 'orientation' || creationMethod === 'line') && (
                <div className="measure-section" style={{ marginBottom: '16px' }}>
                  <label className="gp-field-label">
                    {creationMethod === 'line' 
                      ? (TRANSLATIONS[currentLang].observerLine || 'Observer Line')
                      : (TRANSLATIONS[currentLang].observerLocation || 'Observer Location')}
                  </label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="text"
                      className="tool-input"
                      readOnly
                      placeholder={
                        isDrawingLine ? TRANSLATIONS[currentLang].isDrawing :
                        isPlacingObserver ? TRANSLATIONS[currentLang].placingObserver :
                        creationMethod === 'line' ? TRANSLATIONS[currentLang].drawObserverLine :
                        creationMethod === 'camera' ? TRANSLATIONS[currentLang].cameraObserver :
                        TRANSLATIONS[currentLang].placeObserver
                      }
                      value={
                        creationMethod === 'line' && linePoints.length > 0
                          ? `${linePoints.length} points drawn`
                          : observerPoint ? `${observerPoint.x.toFixed(4)}, ${observerPoint.y.toFixed(4)}` : ''
                      }
                      style={{ flex: 1, backgroundColor: '#f8fafc', color: '#1e293b' }}
                    />
                    <button
                      className="action-btn"
                      onClick={handlePlaceObserver}
                      style={{ 
                        width: '38px', height: '38px', borderRadius: '8px', flexShrink: 0,
                        backgroundColor: (isPlacingObserver || isDrawingLine) ? '#eff6ff' : 'white',
                        border: `1px solid ${(isPlacingObserver || isDrawingLine) ? '#bfdbfe' : '#e2e8f0'}`,
                        color: (isPlacingObserver || isDrawingLine) ? '#2563eb' : '#64748b'
                      }}
                      title={creationMethod === 'line' ? TRANSLATIONS[currentLang].drawObserverLine : TRANSLATIONS[currentLang].placeObserver}
                    >
                      <MousePointer2 size={18} />
                    </button>
                  </div>
                </div>
              )}

              {/* Draw Line Action Button inside panel */}
              {creationMethod === 'line' && linePoints.length >= 2 && (
                <div style={{ marginBottom: '16px' }}>
                  <button
                    className="new-measure-btn"
                    onClick={() => generateViewshedAlongLine()}
                    style={{ width: '100%', backgroundColor: '#10b981' }}
                  >
                    {TRANSLATIONS[currentLang].generateAlongLine}
                  </button>
                </div>
              )}

              {/* From Layer Point Layer Dropdown inside panel */}
              {creationMethod === 'layer' && (
                <div className="measure-section" style={{ marginBottom: '16px' }}>
                  <label className="gp-field-label">{TRANSLATIONS[currentLang].selectPointLayer}</label>
                  {getPointLayers().length > 0 ? (
                    <div style={{ marginBottom: '12px' }}>
                      <CustomSelect
                        value={selectedLayerId}
                        onChange={(val) => setSelectedLayerId(val)}
                        options={[
                          { value: "", label: `-- ${TRANSLATIONS[currentLang].selectPointLayer} --` },
                          ...getPointLayers().map(layer => ({ value: layer.id, label: layer.title || layer.id }))
                        ]}
                      />
                    </div>
                  ) : (
                    <p style={{ margin: 0, fontSize: '12px', color: '#ef4444' }}>
                      {TRANSLATIONS[currentLang].noPointLayers}
                    </p>
                  )}
                  {selectedLayerId && (
                    <button
                      className="new-measure-btn"
                      onClick={generateViewshedFromLayer}
                      style={{ width: '100%', backgroundColor: '#10b981' }}
                    >
                      {TRANSLATIONS[currentLang].newViewshed}
                    </button>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', gap: '12px', width: '100%', marginBottom: '12px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <label className="gp-field-label">{TRANSLATIONS[currentLang].observerHeight}</label>
                  <input
                    type="number"
                    className="tool-input"
                    value={viewshedParams.observerHeight}
                    onChange={(e) => setViewshedParams(prev => ({ ...prev, observerHeight: Number(e.target.value) }))}
                    min="0"
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <label className="gp-field-label">{TRANSLATIONS[currentLang].maximumDistance}</label>
                  <input
                    type="number"
                    className="tool-input"
                    value={viewshedParams.farDistance}
                    onChange={(e) => setViewshedParams(prev => ({ ...prev, farDistance: Number(e.target.value) }))}
                    min="1"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', width: '100%', marginBottom: '16px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <label className="gp-field-label">{TRANSLATIONS[currentLang].horizontalFieldOfView}</label>
                  <input
                    type="number"
                    className="tool-input"
                    value={viewshedParams.horizontalAngle}
                    onChange={(e) => setViewshedParams(prev => ({ ...prev, horizontalAngle: Number(e.target.value) }))}
                    min="1"
                    max="360"
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <label className="gp-field-label">{TRANSLATIONS[currentLang].verticalFieldOfView}</label>
                  <input
                    type="number"
                    className="tool-input"
                    value={viewshedParams.verticalAngle}
                    onChange={(e) => setViewshedParams(prev => ({ ...prev, verticalAngle: Number(e.target.value) }))}
                    min="1"
                    max="180"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="measure-section">
              <label className="gp-field-label">
                {activeTool === 'volume' ? TRANSLATIONS[currentLang].mode : TRANSLATIONS[currentLang].unitSystem}
              </label>
              <div style={{ position: 'relative' }}>
                {activeTool === 'volume' ? (
                  <CustomSelect
                    value={measureData?.mode || 'all'}
                    onChange={(val) => { setMeasureData(prev => ({...prev, mode: val})); }}
                    options={[
                      { value: "all", label: TRANSLATIONS[currentLang].cutFill },
                      { value: "cut", label: TRANSLATIONS[currentLang].cutOnly },
                      { value: "fill", label: TRANSLATIONS[currentLang].fillOnly }
                    ]}
                  />
                ) : (
                  <CustomSelect
                    value={vm ? vm.unit : "metric"}
                    onChange={(val) => { if (vm) vm.unit = val; }}
                    options={[
                      { value: "metric", label: TRANSLATIONS[currentLang].metric },
                      { value: "imperial", label: TRANSLATIONS[currentLang].imperial },
                      { value: "meters", label: TRANSLATIONS[currentLang].meters },
                      { value: "kilometers", label: TRANSLATIONS[currentLang].kilometers },
                      { value: "feet", label: TRANSLATIONS[currentLang].feet },
                      { value: "miles", label: TRANSLATIONS[currentLang].miles }
                    ]}
                  />
                )}
              </div>
            </div>
          )}

          {activeTool !== 'viewshed' && (
            <div className="results-card">
              <span className="gp-field-label">{TRANSLATIONS[currentLang].results}</span>
              <div className="results-list">
                
                {activeTool === 'distance' && measureData && (
                  <>
                    <div className="result-item">
                      <span className="res-label">{TRANSLATIONS[currentLang].direct}</span>
                      <span className="res-value">{measureData.directDistance?.text || '--'}</span>
                    </div>
                    <div className="result-item">
                      <span className="res-label">{TRANSLATIONS[currentLang].horizontal}</span>
                      <span className="res-value">{measureData.horizontalDistance?.text || '--'}</span>
                    </div>
                    <div className="result-item">
                      <span className="res-label">{TRANSLATIONS[currentLang].vertical}</span>
                      <span className="res-value">{measureData.verticalDistance?.text || '--'}</span>
                    </div>
                  </>
                )}

                {activeTool === 'area' && measureData && (
                  <>
                    <div className="result-item">
                      <span className="res-label">{TRANSLATIONS[currentLang].area}</span>
                      <span className="res-value">{measureData.area?.text || '--'}</span>
                    </div>
                    <div className="result-item">
                      <span className="res-label">{TRANSLATIONS[currentLang].perimeter}</span>
                      <span className="res-value">{measureData.perimeterLength?.text || '--'}</span>
                    </div>
                  </>
                )}

                {activeTool === 'volume' && (
                  <>
                    <div className="result-item">
                      <span className="res-label">{TRANSLATIONS[currentLang].cutVolume}</span>
                      <span className="res-value">{(measureData?.cutVolume ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} m³</span>
                    </div>
                    <div className="result-item">
                      <span className="res-label">{TRANSLATIONS[currentLang].fillVolume}</span>
                      <span className="res-value">{(measureData?.fillVolume ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} m³</span>
                    </div>
                    <div className="result-item" style={{ borderTop: '1px solid #e2e8f0', marginTop: '8px', paddingTop: '8px' }}>
                      <span className="res-label" style={{ fontWeight: '700', color: '#1a2f4d' }}>{TRANSLATIONS[currentLang].netVolume}</span>
                      <span className="res-value" style={{ 
                        fontWeight: '700',
                        color: (measureData?.netVolume ?? 0) < 0 ? '#df261c' : '#10b981' 
                      }}>
                        {(measureData?.netVolume ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} m³
                      </span>
                    </div>
                  </>
                )}

                {(!measureData && activeTool !== 'volume') && (
                  <div style={{ fontSize: '13px', color: '#64748b', padding: '10px 0' }}>
                    {TRANSLATIONS[currentLang].emptyState}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="measure-footer-wrapper">
          <div className="measure-footer-content">
            {activeTool === 'viewshed' ? (
              <>
                <button
                  className="secondary-measure-btn"
                  onClick={handleClearViewshed}
                >
                  {TRANSLATIONS[currentLang].clearViewshed}
                </button>
              </>
            ) : (
              <button className="new-measure-btn" onClick={handleNewMeasurement}>
                {TRANSLATIONS[currentLang].newMeasurement}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* ── LEFT SIDE: Analysis Tools Panel ── */}
      <div className="a3d-tools-panel">
        <div className="a3d-tools-header">
          <span>{TRANSLATIONS[currentLang].title}</span>
        </div>
        <div className="a3d-tools-grid">
          {TOOLS.map(({ id, icon }) => (
            <button
              key={id}
              className={`a3d-tool-btn ${activeTool === id ? 'active' : ''}`}
              onClick={() => activateTool(id)}
              title={TRANSLATIONS[currentLang][id]}
            >
              <div className="a3d-tool-icon">{icon}</div>
              <span className="a3d-tool-label">{TRANSLATIONS[currentLang][id]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── RIGHT SIDE: Standard App SidePanel (Custom UI) ── */}
      <SidePanel
        isOpen={isPanelOpen}
        title={activeLabel}
        onClose={clearAll}
      >
        {renderCustomUI()}
      </SidePanel>
    </>
  );
};

export default Analysis3DPanel;

