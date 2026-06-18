import React, { useState, useEffect, useRef } from 'react';
import {
  Database, Play, RotateCcw, ChevronRight, ChevronLeft,
  CheckCircle2, AlertTriangle, Layers, Type, MessageSquare,
  Filter, Eye, Calculator, Search, Code, FolderOpen, Folder,
  ChevronDown, ChevronUp, Calendar, Binary, Hash
} from 'lucide-react';
import Editor from '@monaco-editor/react';
import CustomSelect from './CustomSelect';
import TreeSelect from './TreeSelect';
import { useLanguage } from '../context/LanguageContext';
import './ArcadePanel.css';

// ── Helpers to evaluate Arcade-like syntax locally in JS ──────────────────────
const contextHelpers = {
  Abs: (v) => Math.abs(v),
  Round: (v, dec) => {
    const d = dec !== undefined ? dec : 0;
    return Number(Math.round(v + 'e' + d) + 'e-' + d);
  },
  Max: (...args) => Math.max(...args),
  Min: (...args) => Math.min(...args),
  Sum: (arr) => Array.isArray(arr) ? arr.reduce((a, b) => a + b, 0) : 0,
  Average: (arr) => Array.isArray(arr) && arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0,
  Ceiling: (v) => Math.ceil(v),
  Floor: (v) => Math.floor(v),
  Upper: (t) => String(t).toUpperCase(),
  Lower: (t) => String(t).toLowerCase(),
  Concatenate: (arr, sep) => Array.isArray(arr) ? arr.join(sep !== undefined ? sep : '') : String(arr),
  Find: (search, t) => String(t).indexOf(search),
  Replace: (t, search, rep) => String(t).replace(new RegExp(search, 'g'), rep),
  Left: (t, cnt) => String(t).substring(0, cnt),
  Right: (t, cnt) => {
    const s = String(t);
    return s.substring(s.length - cnt);
  },
  Trim: (t) => String(t).trim(),
  Now: () => new Date(),
  Today: () => {
    const d = new Date();
    d.setHours(0,0,0,0);
    return d;
  },
  Year: (d) => new Date(d).getFullYear(),
  Month: (d) => new Date(d).getMonth(),
  Day: (d) => new Date(d).getDate(),
  Hour: (d) => new Date(d).getHours(),
  DateDiff: (d1, d2, unit) => {
    const diffMs = new Date(d1) - new Date(d2);
    if (unit === 'years') return diffMs / (1000 * 60 * 60 * 24 * 365.25);
    if (unit === 'months') return diffMs / (1000 * 60 * 60 * 24 * 30.44);
    if (unit === 'days') return diffMs / (1000 * 60 * 60 * 24);
    return diffMs;
  },
  IIF: (cond, tVal, fVal) => cond ? tVal : fVal,
  Decode: (val, ...cases) => {
    for (let i = 0; i < cases.length - 1; i += 2) {
      if (val === cases[i]) return cases[i + 1];
    }
    return cases.length % 2 === 1 ? cases[cases.length - 1] : null;
  },
  When: (...args) => {
    for (let i = 0; i < args.length - 1; i += 2) {
      if (args[i]) return args[i + 1];
    }
    return args.length % 2 === 1 ? args[args.length - 1] : null;
  },
  IsEmpty: (v) => v === null || v === undefined || v === '',
  DefaultValue: (v, dVal) => (v === null || v === undefined || v === '') ? dVal : v,
  Area: (f) => {
    if (f.geometry && f.geometry.type === 'polygon') {
      return f.geometry.extent ? (f.geometry.extent.width * f.geometry.extent.height * 0.7) : 1200;
    }
    return 0;
  },
  Length: (f) => {
    if (f.geometry && f.geometry.type === 'polyline') {
      return f.geometry.extent ? f.geometry.extent.width : 250;
    }
    return 0;
  },
  Buffer: (f, dist) => `Buffer(${dist})`,
  Intersects: () => true,
  Centroid: () => ({ x: 0, y: 0 }),
  Distance: () => 150
};

const ArcadePanel = ({ view, layersConfig, settings, onSettingsChange, treeData }) => {
  const { t, lang } = useLanguage();
  const isRTL = lang === 'AR';

  const [selectedLayerId, setSelectedLayerId] = useState(settings?.layerId || '');
  const [expressionType, setExpressionType] = useState('Styling');
  const [expression, setExpression] = useState(settings?.expression || '');
  const [fields, setFields] = useState([]);
  const [fieldSearchQuery, setFieldSearchQuery] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [isLoadingFields, setIsLoadingFields] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [customLayers, setCustomLayers] = useState([]);

  useEffect(() => {
    if (!view || !view.map) return;

    const updateLayers = () => {
      const list = [];
      const flattenNodes = (nodes) => {
        let res = [];
        if (!nodes) return res;
        nodes.forEach(n => {
          res.push(n.id);
          if (n.children) res = res.concat(flattenNodes(n.children));
        });
        return res;
      };
      const existingIds = flattenNodes(treeData || []);

      view.map.layers.forEach(l => {
        if (l.id === 'sketch-graphics-layer' || l.id.includes('basemap') || l.id.includes('utility')) {
          return;
        }

        if (l.type === 'graphics' || l.type === 'graphics-layer' || l.type === 'feature') {
          if (!existingIds.some(id => id.includes(l.id))) {
            list.push({
              id: l.id,
              title: l.title || l.id,
              type: 'feature',
              selectable: true,
              children: []
            });
          }
        }
      });
      setCustomLayers(list);
    };

    updateLayers();
    const handle = view.map.layers.on('change', updateLayers);
    return () => {
      handle.remove();
    };
  }, [treeData, view, view?.map?.layers?.length]);

  const flatLayerOptions = [...(treeData || []), ...customLayers];
  const isLoadingLayers = false;
  
  // Accordion Expand/Collapse States
  const [isFieldsSectionExpanded, setIsFieldsSectionExpanded] = useState(true);
  const [isFunctionsSectionExpanded, setIsFunctionsSectionExpanded] = useState(false);
  
  const [expandedFieldCats, setExpandedFieldCats] = useState({
    Text: true,
    Number: true,
    Date: false,
    Boolean: false
  });

  const [expandedFuncCats, setExpandedFuncCats] = useState({
    Math: false,
    Text: false,
    Date: false,
    Logical: false,
    Geometry: false
  });

  // Calculation Results Preview State
  const [calculationResults, setCalculationResults] = useState([]);
  const [isCalculated, setIsCalculated] = useState(false);

  const editorRef = useRef(null);

  const expressionTypes = [
    { value: 'Styling',    title: t('Symbology / Renderer') || 'Symbology / Renderer' },
    { value: 'Labels',     title: t('Labels') || 'Labels' },
    { value: 'Popup',      title: t('Pop-up') || 'Pop-up' },
    { value: 'Filter',     title: t('Filter') || 'Filter' },
    { value: 'Visibility', title: t('Visibility') || 'Visibility' }
  ];

  const arcadeFunctionCategories = [
    {
      key: 'Math',
      name: isRTL ? 'العمليات الرياضية' : 'Mathematical Functions',
      functions: [
        { name: 'Abs()', template: "Abs(value)" },
        { name: 'Round()', template: "Round(value, 2)" },
        { name: 'Max()', template: "Max(val1, val2)" },
        { name: 'Min()', template: "Min(val1, val2)" },
        { name: 'Sum()', template: "Sum(array)" },
        { name: 'Average()', template: "Average(array)" },
        { name: 'Ceiling()', template: "Ceiling(value)" },
        { name: 'Floor()', template: "Floor(value)" }
      ]
    },
    {
      key: 'Text',
      name: isRTL ? 'نصوص' : 'Text Functions',
      functions: [
        { name: 'Upper()', template: "Upper(text)" },
        { name: 'Lower()', template: "Lower(text)" },
        { name: 'Concatenate()', template: "Concatenate([val1, val2], ' - ')" },
        { name: 'Find()', template: "Find(searchText, text)" },
        { name: 'Replace()', template: "Replace(text, searchText, replaceText)" },
        { name: 'Left()', template: "Left(text, count)" },
        { name: 'Right()', template: "Right(text, count)" },
        { name: 'Trim()', template: "Trim(text)" }
      ]
    },
    {
      key: 'Date',
      name: isRTL ? 'تاريخ' : 'Date Functions',
      functions: [
        { name: 'Now()', template: "Now()" },
        { name: 'Today()', template: "Today()" },
        { name: 'Year()', template: "Year(date)" },
        { name: 'Month()', template: "Month(date)" },
        { name: 'Day()', template: "Day(date)" },
        { name: 'Hour()', template: "Hour(date)" },
        { name: 'DateDiff()', template: "DateDiff(date1, date2, 'years')" }
      ]
    },
    {
      key: 'Logical',
      name: isRTL ? 'منطقي' : 'Logical Functions',
      functions: [
        { name: 'IIF()', template: "IIF(condition, trueValue, falseValue)" },
        { name: 'Decode()', template: "Decode(value, case1, result1, defaultValue)" },
        { name: 'When()', template: "When(cond1, res1, cond2, res2, defaultRes)" },
        { name: 'IsEmpty()', template: "IsEmpty(value)" },
        { name: 'DefaultValue()', template: "DefaultValue(value, defaultValue)" }
      ]
    },
    {
      key: 'Geometry',
      name: isRTL ? 'هندسة' : 'Geometry Functions',
      functions: [
        { name: 'Area()', template: "Area($feature)" },
        { name: 'Length()', template: "Length($feature)" },
        { name: 'Buffer()', template: "Buffer($feature, 100, 'meters')" },
        { name: 'Intersects()', template: "Intersects($feature, geometry)" },
        { name: 'Centroid()', template: "Centroid($feature)" },
        { name: 'Distance()', template: "Distance($feature, geometry)" }
      ]
    }
  ];

  // System fields to hide
  const isSystemField = (fName) => {
    const lowerName = fName.toLowerCase();
    const systemFields = [
      'objectid', 'fid', 'shape', 'shape_length', 'shape_area', 
      'globalid', 'creationdate', 'creator', 'editdate', 'editor'
    ];
    return systemFields.includes(lowerName);
  };

  // Group fields by category
  const getFieldCategory = (f) => {
    const type = (f.type || '').toLowerCase();
    if (['string', 'text', 'char'].some(t => type.includes(t))) return 'Text';
    if (['int', 'double', 'float', 'number', 'numeric', 'single', 'small-integer', 'oid'].some(t => type.includes(t))) return 'Number';
    if (['date', 'time'].some(t => type.includes(t))) return 'Date';
    if (['bool', 'boolean'].some(t => type.includes(t))) return 'Boolean';
    return 'Text'; // Fallback
  };

  // Expression type field compatibilities
  const getFilteredFields = (rawFields, type) => {
    if (!rawFields) return [];
    return rawFields.filter(f => {
      const fType = (f.type || '').toLowerCase();
      if (!fType) return true;
      if (type === 'Styling') {
        return !['geometry', 'blob', 'xml'].includes(fType);
      }
      if (type === 'Labels') {
        return ['string', 'integer', 'double', 'single', 'small-integer', 'date', 'oid'].includes(fType);
      }
      if (type === 'Popup') {
        return !['geometry', 'blob'].includes(fType);
      }
      if (type === 'Filter') {
        return ['string', 'integer', 'double', 'single', 'small-integer', 'date', 'oid', 'global-id', 'guid'].includes(fType);
      }
      return !['geometry', 'blob'].includes(fType);
    });
  };

  useEffect(() => {
    setFields([]);
    setCalculationResults([]);
    setIsCalculated(false);
    
    if (!selectedLayerId || !view) return;

    const fetchFields = async () => {
      setIsLoadingFields(true);
      setLoadError(null);

      try {
        const parts = selectedLayerId.split(':::');
        const parentId = parts[0];
        const subIdStr = parts[2];
        const parentLayer = view.map.findLayerById(parentId);

        if (!parentLayer) {
          setLoadError('Service not found.');
          return;
        }

        let targetFields = [];
        if (parentLayer.type === 'map-image' && subIdStr) {
          const subId = parseInt(subIdStr, 10);
          const findSub = (subs) => {
            const arr = subs.toArray ? subs.toArray() : Array.from(subs);
            for (const s of arr) {
              if (s.id === subId) return s;
              if (s.sublayers) {
                const found = findSub(s.sublayers);
                if (found) return found;
              }
            }
            return null;
          };
          const sublayer = findSub(parentLayer.sublayers);
          if (sublayer) {
            await sublayer.load();
            targetFields = sublayer.fields || [];
          }
        } else if (parentLayer.type === 'feature') {
          await parentLayer.load();
          targetFields = parentLayer.fields || [];
        } else if (parentLayer.type === 'graphics' || parentLayer.type === 'graphics-layer' || (parentLayer.graphics && parentLayer.graphics.length > 0)) {
          // Dynamic GraphicsLayer / CAD feature class
          const firstGraphic = parentLayer.graphics.getItemAt(0);
          if (firstGraphic && firstGraphic.attributes) {
            targetFields = Object.keys(firstGraphic.attributes).map(key => {
              const val = firstGraphic.attributes[key];
              let fieldType = 'string';
              if (typeof val === 'number') fieldType = 'double';
              if (typeof val === 'boolean') fieldType = 'boolean';
              if (val instanceof Date) fieldType = 'date';
              return {
                name: key,
                alias: key.charAt(0).toUpperCase() + key.slice(1),
                type: fieldType
              };
            });
          }
        }

        // Exclude system fields
        const businessFields = targetFields.filter(f => !isSystemField(f.name));
        const filtered = getFilteredFields(businessFields, expressionType);
        setFields(filtered);
      } catch (err) {
        setLoadError('Failed to load schema.');
      } finally {
        setIsLoadingFields(false);
      }
    };

    fetchFields();
  }, [selectedLayerId, expressionType, view]);

  const handleEditorDidMount = (editor) => { editorRef.current = editor; };

  const insertAtCursor = (text) => {
    if (editorRef.current) {
      const sel = editorRef.current.getSelection();
      editorRef.current.executeEdits('arcade-editor', [{
        range: {
          startLineNumber: sel.startLineNumber, startColumn: sel.startColumn,
          endLineNumber: sel.endLineNumber,   endColumn: sel.endColumn
        },
        text,
        forceMoveMarkers: true
      }]);
      
      const position = editorRef.current.getPosition();
      if (text.includes('(') && text.endsWith(')')) {
        const startIdx = text.indexOf('(');
        const endIdx = text.lastIndexOf(')');
        if (endIdx - startIdx > 1) {
          // Select param placeholder
          const line = position.lineNumber;
          const endColumn = position.column - 1;
          const startColumn = endColumn - (endIdx - startIdx - 1);
          editorRef.current.setSelection({
            startLineNumber: line,
            startColumn: startColumn,
            endLineNumber: line,
            endColumn: endColumn
          });
        } else {
          // Empty params: place cursor inside brackets
          editorRef.current.setPosition({
            lineNumber: position.lineNumber,
            column: position.column - 1
          });
        }
      }
      editorRef.current.focus();
    } else {
      setExpression(prev => prev + text);
    }
  };

  const handleValidate = () => {
    setIsValidating(true);
    setValidationResult(null);

    setTimeout(() => {
      // 1. Mismatched parentheses
      let openParen = 0;
      const lines = expression.split('\n');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        for (let j = 0; j < line.length; j++) {
          if (line[j] === '(') openParen++;
          if (line[j] === ')') openParen--;
          if (openParen < 0) {
            setValidationResult({
              status: 'error',
              message: `Error at Line ${i + 1}: Unexpected token ')'`
            });
            setIsValidating(false);
            return;
          }
        }
      }
      if (openParen !== 0) {
        setValidationResult({
          status: 'error',
          message: `Error at Line ${lines.length}: Mismatched parentheses. Expected ')'`
        });
        setIsValidating(false);
        return;
      }

      // 2. Mismatched brackets
      let openBracket = 0;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        for (let j = 0; j < line.length; j++) {
          if (line[j] === '[') openBracket++;
          if (line[j] === ']') openBracket--;
          if (openBracket < 0) {
            setValidationResult({
              status: 'error',
              message: `Error at Line ${i + 1}: Unexpected token ']'`
            });
            setIsValidating(false);
            return;
          }
        }
      }
      if (openBracket !== 0) {
        setValidationResult({
          status: 'error',
          message: `Error at Line ${lines.length}: Mismatched brackets. Expected ']'`
        });
        setIsValidating(false);
        return;
      }

      // 3. $feature validation
      const featureRegex = /\$feature\.([A-Za-z0-9_]+)/g;
      let match;
      const fieldNames = fields.map(f => f.name.toLowerCase());
      while ((match = featureRegex.exec(expression)) !== null) {
        const refField = match[1].toLowerCase();
        if (!fieldNames.includes(refField)) {
          let lineNum = 1;
          const index = match.index;
          let currentLen = 0;
          for (let i = 0; i < lines.length; i++) {
            currentLen += lines[i].length + 1;
            if (index < currentLen) {
              lineNum = i + 1;
              break;
            }
          }
          setValidationResult({
            status: 'error',
            message: `Error at Line ${lineNum}: Field '${match[1]}' does not exist in selected layer schema.`
          });
          setIsValidating(false);
          return;
        }
      }

      // 4. Quotes Match
      let singleQuotes = 0;
      let doubleQuotes = 0;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        for (let j = 0; j < line.length; j++) {
          if (line[j] === "'" && (j === 0 || line[j-1] !== '\\')) singleQuotes++;
          if (line[j] === '"' && (j === 0 || line[j-1] !== '\\')) doubleQuotes++;
        }
      }
      if (singleQuotes % 2 !== 0) {
        setValidationResult({ status: 'error', message: `Error at Line ${lines.length}: Unclosed single quote.` });
        setIsValidating(false);
        return;
      }
      if (doubleQuotes % 2 !== 0) {
        setValidationResult({ status: 'error', message: `Error at Line ${lines.length}: Unclosed double quote.` });
        setIsValidating(false);
        return;
      }

      setValidationResult({
        status: 'success',
        message: 'Expression Valid.'
      });
      setIsValidating(false);
    }, 500);
  };

  const handleApply = async () => {
    if (!selectedLayerId || !view) return;

    let openParen = 0;
    let openBracket = 0;
    const lines = expression.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (let j = 0; j < line.length; j++) {
        if (line[j] === '(') openParen++;
        if (line[j] === ')') openParen--;
        if (line[j] === '[') openBracket++;
        if (line[j] === ']') openBracket--;
      }
    }
    if (openParen !== 0 || openBracket !== 0) {
      alert(isRTL ? 'تعبير غير صالح. يرجى التحقق من الأخطاء وتصحيحها.' : 'Expression is invalid. Please validate and fix errors.');
      return;
    }

    try {
      const parts = selectedLayerId.split(':::');
      const parentId = parts[0];
      const subIdStr = parts[2];
      const parentLayer = view.map.findLayerById(parentId);

      if (!parentLayer) return;

      let graphics = [];
      if (parentLayer.type === 'graphics' || parentLayer.type === 'graphics-layer') {
        graphics = parentLayer.graphics.toArray();
      } else if (parentLayer.type === 'feature') {
        graphics = parentLayer.graphics?.toArray() || [];
        if (graphics.length === 0) {
          const res = await parentLayer.queryFeatures();
          graphics = res.features || [];
        }
      } else if (parentLayer.type === 'map-image' && subIdStr) {
        const layerId = `project-cad-${subIdStr.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
        const gLayer = view.map.findLayerById(layerId);
        if (gLayer) {
          graphics = gLayer.graphics.toArray();
        }
      }

      if (graphics.length === 0) {
        view.map.layers.forEach(l => {
          if (l.id.includes(parentId) || l.title?.includes(parentId)) {
            graphics = l.graphics?.toArray() || [];
          }
        });
      }

      // Translate basic Arcade to JS
      let jsExpr = expression;
      jsExpr = jsExpr.replace(/\$feature\.([A-Za-z0-9_]+)/g, (_, fName) => {
        return `((f.attributes && f.attributes['${fName}'] !== undefined) ? f.attributes['${fName}'] : (f.properties && f.properties['${fName}'] !== undefined ? f.properties['${fName}'] : ''))`;
      });

      const evalFunc = new Function('f', 'helpers', `
        with (helpers) {
          try {
            return ${jsExpr};
          } catch(e) {
            return "Error: " + e.message;
          }
        }
      `);

      const results = [];
      graphics.forEach((graphic, idx) => {
        const val = evalFunc(graphic, contextHelpers);
        if (graphic.attributes) {
          graphic.attributes['arcade_result'] = val;
        } else {
          graphic.attributes = { arcade_result: val };
        }
        
        if (results.length < 5) {
          results.push({
            id: graphic.attributes.id || graphic.attributes.handle || `Feature ${idx + 1}`,
            value: val
          });
        }
      });

      setCalculationResults(results);
      setIsCalculated(true);

      alert(isRTL 
        ? `تم تطبيق التعبير بنجاح على ${graphics.length} معالم! تم إنشاء حقل افتراضي مؤقت 'arcade_result'.` 
        : `Expression applied successfully to ${graphics.length} features! Temporary virtual field 'arcade_result' generated.`
      );

      onSettingsChange && onSettingsChange({
        layerId: selectedLayerId,
        expression,
        applyTo: expressionType,
        lastRun: Date.now()
      });
    } catch (err) {
      alert('Error applying expression: ' + err.message);
    }
  };

  const handleReset = () => {
    setExpression('');
    setValidationResult(null);
    setSelectedLayerId('');
    setCalculationResults([]);
    setIsCalculated(false);
  };

  // Search filter across categorized fields
  const searchedFields = fields.filter(f => {
    const term = fieldSearchQuery.toLowerCase();
    return (f.alias || '').toLowerCase().includes(term) || (f.name || '').toLowerCase().includes(term);
  });

  const groupedFields = {
    Text: [],
    Number: [],
    Date: [],
    Boolean: []
  };

  searchedFields.forEach(f => {
    const cat = getFieldCategory(f);
    groupedFields[cat].push(f);
  });

  const getFieldIcon = (cat) => {
    if (cat === 'Text') return <Type size={12} />;
    if (cat === 'Number') return <Hash size={12} />;
    if (cat === 'Date') return <Calendar size={12} />;
    if (cat === 'Boolean') return <Binary size={12} />;
    return <Type size={12} />;
  };

  return (
    <div className="arcade-unified-container" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
      <div className="editor-main-content no-scrollbar">
        
        {/* Layer & Type Selection */}
        <div className="editor-top-grid">
          <div className="form-group">
            <label>{t('Select Layer')}</label>
            <TreeSelect 
              treeData={flatLayerOptions}
              value={selectedLayerId}
              onChange={setSelectedLayerId}
              placeholder={isLoadingLayers ? t('gpSelectPlaceholder') + "..." : t('Select Layer') + "..."}
              showAllOption={false}
            />
          </div>
          <div className="form-group">
            <label>{t('Expression Type') || 'Expression Type'}</label>
            <CustomSelect 
              options={expressionTypes.map(opt => ({ value: opt.value, label: opt.title }))}
              value={expressionType}
              onChange={setExpressionType}
            />
          </div>
        </div>

        {/* Available Fields Section */}
        <div className="editor-section-v3">
          <div className="functions-panel-section">
            <button 
              className="functions-panel-header"
              onClick={() => setIsFieldsSectionExpanded(!isFieldsSectionExpanded)}
            >
              <span>{t('Available Fields') || 'Available Fields'}</span>
              {isFieldsSectionExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            
            {isFieldsSectionExpanded && (
              <div className="functions-panel-content">
                {selectedLayerId && (
                  <div className="arcade-search-box">
                    <Search size={14} className="arcade-search-icon" />
                    <input 
                      type="text" 
                      className="arcade-search-input" 
                      placeholder={isRTL ? 'البحث عن الحقول...' : 'Search Fields'} 
                      value={fieldSearchQuery}
                      onChange={(e) => setFieldSearchQuery(e.target.value)}
                    />
                  </div>
                )}

                {isLoadingFields ? (
                  <div className="loading-text">{t('Loading') || 'Fetching fields...'}</div>
                ) : !selectedLayerId ? (
                  <div className="empty-box-fields">
                    <div className="empty-text" style={{ fontSize: '13px', fontWeight: '500' }}>
                      {isRTL ? 'حدد طبقة لعرض الحقول' : 'Select a layer to view fields'}
                    </div>
                  </div>
                ) : searchedFields.length > 0 ? (
                  Object.keys(groupedFields).map(catKey => {
                    const list = groupedFields[catKey];
                    if (list.length === 0) return null;
                    const isExpanded = expandedFieldCats[catKey];
                    
                    return (
                      <div key={catKey} className="field-category-block">
                        <button 
                          className="field-category-header"
                          onClick={() => setExpandedFieldCats(p => ({ ...p, [catKey]: !p[catKey] }))}
                        >
                          <span>{t(`${catKey} Fields`) || `${catKey} Fields`}</span>
                          {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        </button>
                        {isExpanded && (
                          <div className="field-category-content">
                            {list.map(f => (
                              <button 
                                key={f.name} 
                                className="field-item-row"
                                onClick={() => insertAtCursor(`$feature.${f.name}`)}
                                title={`${f.alias || f.name} (${f.type})`}
                              >
                                <div className={`field-type-badge ${catKey.toLowerCase()}`}>
                                  {getFieldIcon(catKey)}
                                </div>
                                <div className="field-meta-info">
                                  <span className="field-alias-label">{f.alias || f.name}</span>
                                  <span className="field-name-label">{f.name}</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="empty-text">{isRTL ? 'لا توجد حقول متطابقة' : 'No matching fields found'}</div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Functions Section */}
        <div className="editor-section-v3">
          <div className="functions-panel-section">
            <button 
              className="functions-panel-header"
              onClick={() => setIsFunctionsSectionExpanded(!isFunctionsSectionExpanded)}
            >
              <span>{t('Functions') || 'Functions'}</span>
              {isFunctionsSectionExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {isFunctionsSectionExpanded && (
              <div className="functions-panel-content">
                {arcadeFunctionCategories.map(cat => {
                  const isCatExpanded = expandedFuncCats[cat.key];
                  return (
                    <div key={cat.key} className="func-category-block">
                      <button 
                        className="func-category-header"
                        onClick={() => setExpandedFuncCats(p => ({ ...p, [cat.key]: !p[cat.key] }))}
                      >
                        <span>{cat.name}</span>
                        {isCatExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      </button>
                      {isCatExpanded && (
                        <div className="func-category-content">
                          {cat.functions.map(f => (
                            <button 
                              key={f.name} 
                              className="func-link-v3" 
                              onClick={() => insertAtCursor(f.template)}
                              title={f.name}
                            >
                              {f.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Monaco Editor */}
        <div className="editor-workspace">
          <div className="workspace-header">
            <span>{t('Expression Editor') || 'Expression Editor'}</span>
            {validationResult && (
              <span className={`status-tag ${validationResult.status}`}>
                {validationResult.status === 'success' ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                {validationResult.status === 'success' ? (t('Valid') || 'Valid') : (t('Error') || 'Error')}
              </span>
            )}
          </div>
          <div className="monaco-unified-wrapper" style={{ direction: 'ltr' }}>
            <Editor
              height="180px"
              defaultLanguage="javascript"
              theme="vs-light"
              value={expression}
              onChange={setExpression}
              onMount={handleEditorDidMount}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                fontFamily: "'Fira Code', monospace",
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                autoClosingBrackets: 'always',
                padding: { top: 12, bottom: 12 }
              }}
            />
          </div>
        </div>

        {/* Validation Error Info */}
        {validationResult && validationResult.status === 'error' && (
          <div className="status-tag error" style={{ padding: '10px 14px', borderRadius: '10px', fontSize: '11px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <AlertTriangle size={14} style={{ marginTop: '2px', flexShrink: 0 }} />
            <span>{validationResult.message}</span>
          </div>
        )}

        {/* Calculated Results Preview */}
        {isCalculated && calculationResults.length > 0 && (
          <div className="arcade-preview-card">
            <div className="arcade-preview-title">
              {isRTL ? 'معاينة النتائج المحسوبة (أول 5 معالم)' : 'Calculated Results Preview (First 5 Features)'}
            </div>
            {calculationResults.map((res, index) => (
              <div key={index} className="arcade-preview-row">
                <span className="arcade-preview-id">{res.id}</span>
                <span className="arcade-preview-val">{String(res.value)}</span>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Footer / Buttons */}
      <div className="editor-footer">
        <button className="editor-btn-secondary" onClick={handleReset}>
          <RotateCcw size={15} /> {t('Reset') || 'Reset'}
        </button>
        <button className="editor-btn-outline" onClick={handleValidate} disabled={isValidating}>
          {isValidating ? (t('Validating') || 'Validating') : (t('Validate') || 'Validate')}
        </button>
        <button className="editor-btn-primary" onClick={handleApply} disabled={!selectedLayerId}>
          <Play size={15} /> {t('Apply') || 'Apply'}
        </button>
      </div>
    </div>
  );
};

export default ArcadePanel;
