(() => {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const COMFY_BOOT = window.GP_COMFY_BOOT || {};
    const $ = (id) => document.getElementById(id);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    const artCanvas = $('artCanvas');
    const previewCanvas = $('previewCanvas');
    const container = $('canvas-container');
    const artboardShadow = $('artboardShadow');
    const gridOverlay = $('gridOverlay');
    const toastEl = $('toast');

    if (!artCanvas || !previewCanvas || !container) {
      alert('Critical error: canvas not found.');
      return;
    }

    const ctx = artCanvas.getContext('2d', { willReadFrequently: true });
    const previewCtx = previewCanvas.getContext('2d', { willReadFrequently: true });

    const PARAMS = {
      rotate:    { unit: '°',  decimals: 0, fallbackRandomMax: 360 },
      opacity:   { unit: '',   decimals: 2, fallbackRandomMax: 1 },
      branches:  { unit: '',   decimals: 0, fallbackRandomMax: 16 },
      offset:    { unit: 'px', decimals: 0, fallbackRandomMax: 280 },
      lineWidth: { unit: 'pt', decimals: 0, fallbackRandomMax: 12 },
      shapeSize: { unit: 'px', decimals: 0, fallbackRandomMax: 480 },
      step:      { unit: 'px', decimals: 0, fallbackRandomMax: 80 },
      smoothing: { unit: '%', decimals: 0, fallbackRandomMax: 40 }
    };

    const ctr = {
      canvasRatio: $('canvasRatio'), zoomIn: $('zoomIn'), zoomOut: $('zoomOut'), panButton: $('panButton'), fitToScreenButton: $('fitToScreenButton'), centerPixelsButton: $('centerPixelsButton'), scaleToolButton: $('scaleToolButton'), drawToolButton: $('drawToolButton'), paramsTopButton: $('paramsTopButton'), eraseToolButton: $('eraseToolButton'), fillToolButton: $('fillToolButton'), moveToolButton: $('moveToolButton'), rotateToolButton: $('rotateToolButton'), lassoToolButton: $('lassoToolButton'), ellipseSelectToolButton: $('ellipseSelectToolButton'), rectSelectToolButton: $('rectSelectToolButton'), blurToolButton: $('blurToolButton'), saveCloseButton: $('saveCloseButton'), gradientToolTab: $('gradientToolTab'), gradientToolButton: $('gradientToolButton'),
      bgColor: $('bgColor'), bgColorText: $('bgColorText'), bgTransparent: $('bgTransparent'),
      shapeType: $('shapeType'), stampShapeGroup: $('stampShapeGroup'), circleToolGroup: $('circleToolGroup'), rectangleToolGroup: $('rectangleToolGroup'), fillToolGroup: $('fillToolGroup'), fillMode: $('fillMode'), circleBehavior: $('circleBehavior'), rectangleBehavior: $('rectangleBehavior'), circleDrawMode: $('circleDrawMode'), rectangleDrawMode: $('rectangleDrawMode'), circleParametric: $('circleParametric'), rectangleParametric: $('rectangleParametric'), circlePerfect: $('circlePerfect'), circleParametricOptions: $('circleParametricOptions'), rectangleParametricOptions: $('rectangleParametricOptions'), circleParametricBrush: $('circleParametricBrush'), rectangleParametricBrush: $('rectangleParametricBrush'), circleToolWidth: $('circleToolWidth'), circleToolHeight: $('circleToolHeight'), rectangleToolWidth: $('rectangleToolWidth'), rectangleToolHeight: $('rectangleToolHeight'), textInputGroup: $('textInputGroup'), textShapeInput: $('textShapeInput'), textFontFamily: $('textFontFamily'),
      imageImportGroup: $('imageImportGroup'), imageLibraryGroup: $('imageLibraryGroup'), imageLibrary: $('imageLibrary'), importImageButton: $('importImageButton'), clearActiveImageButton: $('clearActiveImageButton'), importedImagePreview: $('importedImagePreview'), colorMapMode: $('colorMapMode'), placeImageMode: $('placeImageMode'), placeImportedImageButton: $('placeImportedImageButton'), userImageSelect: $('userImageSelect'), userImagesGrid: $('userImagesGrid'), refreshUserImagesButton: $('refreshUserImagesButton'),
      colorMode: $('colorMode'), fixedColor: $('fixedColor'), fixedColorText: $('fixedColorText'), colorPalette: $('colorPalette'), gradientColorPalette: $('gradientColorPalette'), exportPaletteButton: $('exportPaletteButton'), importPaletteButton: $('importPaletteButton'), paletteExportName: $('paletteExportName'), serverPaletteSelect: $('serverPaletteSelect'), serverPaletteName: $('serverPaletteName'), serverLoadPaletteButton: $('serverLoadPaletteButton'), serverSavePaletteButton: $('serverSavePaletteButton'), serverDeletePaletteButton: $('serverDeletePaletteButton'), gradientServerPaletteSelect: $('gradientServerPaletteSelect'), gradientServerPaletteName: $('gradientServerPaletteName'), gradientServerLoadPaletteButton: $('gradientServerLoadPaletteButton'), gradientServerSavePaletteButton: $('gradientServerSavePaletteButton'), gradientServerDeletePaletteButton: $('gradientServerDeletePaletteButton'),
      symmetryMode: $('symmetryMode'),
      undoButton: $('undoButton'), redoButton: $('redoButton'), mandalaButton: $('mandalaButton'), resetButton: $('resetButton'), quickExportButton: $('quickExportButton'),
      addLayerButton: $('addLayerButton'), duplicateLayerButton: $('duplicateLayerButton'), deleteLayerButton: $('deleteLayerButton'), moveLayerUpButton: $('moveLayerUpButton'), moveLayerDownButton: $('moveLayerDownButton'), createLayerGroupButton: $('createLayerGroupButton'), ungroupLayerGroupButton: $('ungroupLayerGroupButton'), mergeLayersButton: $('mergeLayersButton'), layerList: $('layerList'),
      activeLayerOpacity: $('activeLayerOpacity'), activeLayerOpacityValue: $('activeLayerOpacityValue'), activeLayerBlendMode: $('activeLayerBlendMode'),
      projectFileName: $('projectFileName'), exportSettingsButton: $('exportSettingsButton'), importSettingsButton: $('importSettingsButton'),
      exportRes: $('exportRes'), exportBg: $('exportBg'), exportName: $('exportName'), exportButton: $('exportButton'),
      zoomStatus: $('zoomStatus'), canvasSizeStatus: $('canvasSizeStatus'), activeLayerStatus: $('activeLayerStatus'), mobileMenu: $('mobileMenu'), controls: $('controls'),
      shapeSizeLabel: $('shapeSizeLabel'), gradientMode: $('gradientMode'), gradientShape: $('gradientShape'), gradientExistingPixelsOnly: $('gradientExistingPixelsOnly'), gradientIntensity: $('gradientIntensity'), gradientIntensityValue: $('gradientIntensityValue'), gradientIntensityGroup: $('gradientIntensityGroup'), gradientPreview: $('gradientPreview'), gradientReverseButton: $('gradientReverseButton'), gradientResetStopsButton: $('gradientResetStopsButton'), gradientStop1: $('gradientStop1'), gradientStop2: $('gradientStop2'), gradientStop3: $('gradientStop3'), gradientStopRow1: $('gradientStopRow1'), gradientStopRow2: $('gradientStopRow2'), gradientStopRow3: $('gradientStopRow3'), gradientStopLabel1: $('gradientStopLabel1'), gradientStopLabel2: $('gradientStopLabel2'), gradientStopLabel3: $('gradientStopLabel3'), gradientStopValue1: $('gradientStopValue1'), gradientStopValue2: $('gradientStopValue2'), gradientStopValue3: $('gradientStopValue3'), gradientColorSlots: $('gradientColorSlots'), gradientColorHelp: $('gradientColorHelp'), gradientColorSlot1: $('gradientColorSlot1'), gradientColorSlot2: $('gradientColorSlot2'), gradientColorSlot3: $('gradientColorSlot3'), gradientColor1: $('gradientColor1'), gradientColor2: $('gradientColor2'), gradientColor3: $('gradientColor3'), serverGradientSelect: $('serverGradientSelect'), serverGradientName: $('serverGradientName'), serverLoadGradientButton: $('serverLoadGradientButton'), serverSaveGradientButton: $('serverSaveGradientButton'), serverDeleteGradientButton: $('serverDeleteGradientButton'), gridEnabled: $('gridEnabled'), gridSize: $('gridSize'), gridMajor: $('gridMajor'), gridOpacity: $('gridOpacity'), gridOpacityValue: $('gridOpacityValue'), gridSnap: $('gridSnap'), effectsToolTab: $('effectsToolTab'), effectScriptSelect: $('effectScriptSelect'), refreshEffectsButton: $('refreshEffectsButton'), applyScriptEffectButton: $('applyScriptEffectButton'), effectParamsContainer: $('effectParamsContainer'), effectJsonParams: $('effectJsonParams'), effectScriptBadge: $('effectScriptBadge'), effectHelp: $('effectHelp'), gpGaussianRadiusPanel: $('gpGaussianRadiusPanel'), gpApplyGaussianPanel: $('gpApplyGaussianPanel'), gpMotionDistancePanel: $('gpMotionDistancePanel'), gpMotionAnglePanel: $('gpMotionAnglePanel'), gpApplyMotionPanel: $('gpApplyMotionPanel')
    };

    for (const p of Object.keys(PARAMS)) {
      ctr[p] = $(p);
      ctr[`${p}NumberInput`] = $(`${p}NumberInput`);
      ctr[`${p}Value`] = $(`${p}Value`);
      ctr[`${p}RandomRange`] = $(`${p}RandomRange`);
      ctr[`${p}MinRandom`] = $(`${p}MinRandom`);
      ctr[`${p}MaxRandom`] = $(`${p}MaxRandom`);
    }

    const CANVAS_SIZES = {
      '1:1': [2048, 2048],
      '16:9': [3840, 2160],
      '9:16': [2160, 3840],
      '4:5': [2160, 2700],
      '3:2': [3000, 2000]
    };

    if (COMFY_BOOT.enabled && Number.isFinite(Number(COMFY_BOOT.width)) && Number.isFinite(Number(COMFY_BOOT.height))) {
      CANVAS_SIZES.comfy = [
        Math.max(64, Math.floor(Number(COMFY_BOOT.width))),
        Math.max(64, Math.floor(Number(COMFY_BOOT.height)))
      ];
    }

    function configureComfyNativeMode() {
      if (!COMFY_BOOT.enabled) return;

      if (!CANVAS_SIZES.comfy) CANVAS_SIZES.comfy = [2048, 2048];

      if (ctr.canvasRatio) {
        let comfyOption = Array.from(ctr.canvasRatio.options).find((opt) => opt.value === 'comfy');
        if (!comfyOption) {
          comfyOption = document.createElement('option');
          comfyOption.value = 'comfy';
          ctr.canvasRatio.appendChild(comfyOption);
        }
        comfyOption.textContent = `Comfy Node — ${CANVAS_SIZES.comfy[0]} × ${CANVAS_SIZES.comfy[1]}`;
        ctr.canvasRatio.value = 'comfy';

        const ratioGroup = ctr.canvasRatio.closest('.group');
        if (ratioGroup) ratioGroup.style.display = 'none';
      }

      const exportResGroup = ctr.exportRes?.closest('.group');
      if (exportResGroup) exportResGroup.style.display = 'none';

      const projectName = $('projectFileName');
      if (projectName && (COMFY_BOOT.projectName || COMFY_BOOT.sessionId)) projectName.value = COMFY_BOOT.projectName || COMFY_BOOT.sessionId;

      const formatHint = document.createElement('div');
      formatHint.className = 'mini';
      formatHint.textContent = `Format driven by the Comfy node : ${CANVAS_SIZES.comfy[0]} × ${CANVAS_SIZES.comfy[1]}`;
      const navPanel = document.getElementById('panel-color')?.querySelector('.panel-body');
      if (navPanel && !document.getElementById('comfyNativeFormatHint')) {
        formatHint.id = 'comfyNativeFormatHint';
        navPanel.prepend(formatHint);
      }
    }

    configureComfyNativeMode();

    const SYSTEM_FONTS = [
      ['System', 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'],
      ['Inter / Sans', 'Inter, ui-sans-serif, system-ui, sans-serif'],
      ['Arial', 'Arial, Helvetica, sans-serif'],
      ['Arial Black', '"Arial Black", Gadget, sans-serif'],
      ['Verdana', 'Verdana, Geneva, sans-serif'],
      ['Impact', 'Impact, Charcoal, sans-serif'],
      ['Georgia', 'Georgia, serif'],
      ['Times New Roman', '"Times New Roman", Times, serif'],
      ['Courier New', '"Courier New", Courier, monospace'],
      ['Comic Sans MS', '"Comic Sans MS", cursive, sans-serif']
    ];

    const PRESETS = {
      neonMandala: {
        shapeType: 'line', colorMode: 'hsl', symmetryMode: 'bothAxes', fixedColor: '#ffffff',
        values: { rotate: 0, opacity: 0.65, branches: 24, offset: 210, lineWidth: 3, shapeSize: 90, step: 28 },
        random: { rotate: [0, 360], opacity: [0.25, 0.9], shapeSize: [40, 180], offset: [60, 420] }
      },
      textile: {
        shapeType: 'line', colorMode: 'paletteRandom', symmetryMode: 'bothAxes', fixedColor: '#f8fafc',
        palette: ['#f97316', '#facc15', '#22c55e', '#06b6d4', '#8b5cf6', '#ec4899', '#f8fafc', '#0f172a'],
        values: { rotate: 45, opacity: 0.72, branches: 8, offset: 180, lineWidth: 2, shapeSize: 120, step: 80 },
        random: { rotate: [0, 180], opacity: [0.35, 0.95], shapeSize: [40, 260] }
      },
      glitch: {
        shapeType: 'line', colorMode: 'random', symmetryMode: 'none', fixedColor: '#00e5ff',
        values: { rotate: 0, opacity: 0.55, branches: 48, offset: 360, lineWidth: 2, shapeSize: 600, step: 12 },
        random: { rotate: [0, 360], branches: [12, 72], lineWidth: [1, 8], offset: [30, 760] }
      },
      softBloom: {
        shapeType: 'star', colorMode: 'hsl', symmetryMode: 'bothAxes', fixedColor: '#ffd6ff',
        values: { rotate: 0, opacity: 0.18, branches: 36, offset: 90, lineWidth: 1, shapeSize: 260, step: 40 },
        random: { rotate: [0, 360], opacity: [0.08, 0.32], shapeSize: [80, 620], offset: [0, 240] }
      }
    };

    let zoom = 1;
    let offsetX = 0;
    let offsetY = 0;
    let drawing = false;
    let currentPressure = 1.0;
    let lastPressure = 1.0;
    let isPen = false;
    let isPanning = false;
    let manualPan = false;
    let spacePan = false;
    let zoomTool = false;
    let altDown = false;
    let ctrlDown = false;
    let metaDown = false;
    let shiftDown = false;
    let panStartX = 0;
    let panStartY = 0;
    let lastX = 0;
    let lastY = 0;
    let smoothX = null;
    let smoothY = null;
    let hslHue = 0;
    let composePending = false;
    let activeTool = 'draw';
    let activeSelection = null;
    let lassoDrawing = false;
    let lassoPoints = [];
    let lassoOperation = 'replace';
    let lassoDeselectOnClick = false;
    let shapeSelectionDrawing = false;
    let shapeSelectionType = null;
    let shapeSelectionStart = null;
    let shapeSelectionCurrent = null;
    let shapeSelectionOperation = 'replace';
    let shapeSelectionDeselectOnClick = false;
    let selectionMoveDragging = false;
    let selectionMoveStart = null;
    let selectionMoveSnapshot = null;
    let gradientDrawing = false;
    let gradientStart = null;
    let gradientCurrent = null;
    let selectionClipboard = null;
    let activeGradientColorSlot = 0;
    let selectionDashOffset = 0;
    let selectionAnimationTimer = null;
    let effectsPopover = null;
    let effectScripts = [];
    const loadedJsEffects = new Map();
    let activeAlphaLockSnapshot = null;
    let soloLayerState = null;
    let paramsPopover = null;
    let paramsPanelHome = null;
    let serverGradients = [];
    let lastGradientPreviewAt = 0;
    const shapeToolState = { isDrawingShape: false, startX: 0, startY: 0, currentX: 0, currentY: 0 };
    let isTransformingLayer = false;
    let transformMode = null;
    let transformSnapshotCanvas = null;
    let transformStartPoint = null;
    let transformStartAngle = 0;
    let transformStartPivot = null;
    let pivotPoint = null;
    let selectionBoundsCache = null;
    let transformStartBounds = null;
    let activeTransformHandle = null;
    let transformSnapshotSet = null;
    let transformPanelMode = null;
    let transformPanelAnchor = null;
    let transformCurrentDx = 0;
    let transformCurrentDy = 0;
    let transformCurrentAngle = 0;
    let transformCurrentScaleX = 1;
    let transformCurrentScaleY = 1;
    let transformStartSelection = null;

    let layers = [];
    let layerGroups = [];
    let historyStack = [];
    let redoHistoryStack = [];
    let lastHistorySignature = null;
    let activeGroupId = null;
    let selectedLayerIds = new Set();
    let draggedLayerId = null;
    let activeLayerIndex = -1;
    let nextLayerId = 1;
    const HISTORY_LIMIT = 36;

    const PALETTE_SIZE = 64;
    let userPalette = Array(PALETTE_SIZE).fill(null);
    let gradientPalette = Array(PALETTE_SIZE).fill(null);
    let serverPalettes = [];
    const IMAGE_LIBRARY_SIZE = 8;
    let importedImageObject = null;
    let mappedImageCache = { source: null, color: null, mode: null, sizeKey: null, canvas: null };
    let imageLibraryStorage = Array(IMAGE_LIBRARY_SIZE).fill(null);
    let userServerImages = [];
    const randEnabled = {};

    function toast(message) {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.classList.add('show');
      window.clearTimeout(toastEl._timer);
      toastEl._timer = window.setTimeout(() => toastEl.classList.remove('show'), 2600);
    }

    function clamp(num, min, max) {
      return Math.max(min, Math.min(max, num));
    }

    function pointerPressureFromEvent(event) {
      if (!event || event.pointerType !== 'pen') return 1.0;
      const raw = Number(event.pressure);
      return Number.isFinite(raw) && raw > 0 ? clamp(raw, 0.01, 1.0) : 1.0;
    }

    function updatePointerPressure(event) {
      isPen = Boolean(event && event.pointerType === 'pen');
      currentPressure = isPen ? pointerPressureFromEvent(event) : 1.0;
      return currentPressure;
    }

    function resetPointerPressure() {
      isPen = false;
      currentPressure = 1.0;
      lastPressure = 1.0;
    }

    function gridSize() {
      return Math.max(2, parseInt(ctr.gridSize?.value || '32', 10));
    }

    function isGridSnapEnabled() {
      return Boolean(ctr.gridSnap?.checked);
    }

    function snapPoint(point) {
      if (!isGridSnapEnabled()) return point;
      const size = gridSize();
      return { x: Math.round(point.x / size) * size, y: Math.round(point.y / size) * size };
    }


    function currentCanvasFallbackSize() {
      const ratio = ctr.canvasRatio?.value || '1:1';
      const pair = CANVAS_SIZES[ratio] || CANVAS_SIZES['1:1'] || [2048, 2048];
      const width = Math.max(64, Math.floor(Number(artCanvas.width) || Number(pair[0]) || 2048));
      const height = Math.max(64, Math.floor(Number(artCanvas.height) || Number(pair[1]) || 2048));
      return { width, height };
    }

    const WORKSPACE_MULTIPLIER = 2;

    function workspaceWidth() {
      return currentCanvasFallbackSize().width * WORKSPACE_MULTIPLIER;
    }

    function workspaceHeight() {
      return currentCanvasFallbackSize().height * WORKSPACE_MULTIPLIER;
    }

    function layerOffsetXForSize() {
      return Math.round(currentCanvasFallbackSize().width * (WORKSPACE_MULTIPLIER - 1) / 2);
    }

    function layerOffsetYForSize() {
      return Math.round(currentCanvasFallbackSize().height * (WORKSPACE_MULTIPLIER - 1) / 2);
    }

    function layerOffset(layer) {
      const x = Number(layer?.offsetX);
      const y = Number(layer?.offsetY);
      return {
        x: Number.isFinite(x) ? x : layerOffsetXForSize(),
        y: Number.isFinite(y) ? y : layerOffsetYForSize()
      };
    }

    function createViewportCanvasFromLayer(layer) {
      const size = currentCanvasFallbackSize();
      const out = document.createElement('canvas');
      out.width = size.width;
      out.height = size.height;
      const outCtx = out.getContext('2d', { willReadFrequently: true });
      if (layer?.canvas) {
        const off = layerOffset(layer);
        outCtx.drawImage(layer.canvas, -off.x, -off.y);
      }
      return out;
    }


    function trimHistoryStacks() {
      const limit = Math.max(1, parseInt(HISTORY_LIMIT || 36, 10));
      if (historyStack.length > limit) historyStack.splice(0, historyStack.length - limit);
      if (redoHistoryStack.length > limit) redoHistoryStack.splice(0, redoHistoryStack.length - limit);
    }


    function updateGridOverlay() {
      if (!gridOverlay) return;
      const enabled = Boolean(ctr.gridEnabled?.checked);
      gridOverlay.style.display = enabled ? 'block' : 'none';
      gridOverlay.style.width = `${artCanvas.width}px`;
      gridOverlay.style.height = `${artCanvas.height}px`;
      gridOverlay.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`;
      const size = gridSize();
      const major = Math.max(1, parseInt(ctr.gridMajor?.value || '8', 10));
      const opacity = clamp(parseFloat(ctr.gridOpacity?.value || '0.35'), 0.05, 1);
      gridOverlay.style.opacity = opacity;
      if (ctr.gridOpacityValue) ctr.gridOpacityValue.textContent = `${Math.round(opacity * 100)}%`;
      gridOverlay.style.backgroundImage = `linear-gradient(rgba(255,255,255,.28) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.28) 1px, transparent 1px), linear-gradient(rgba(125,211,252,.55) 1px, transparent 1px), linear-gradient(90deg, rgba(125,211,252,.55) 1px, transparent 1px)`;
      gridOverlay.style.backgroundSize = `${size}px ${size}px, ${size}px ${size}px, ${size * major}px ${size * major}px, ${size * major}px ${size * major}px`;
      gridOverlay.style.backgroundPosition = '0 0, 0 0, 0 0, 0 0';
    }

    function normalizeHex(value, fallback = '#ffffff') {
      const str = String(value || '').trim();
      return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(str) ? str : fallback;
    }

    function expandHexColor(hex) {
      const normalized = normalizeHex(hex, '#ffffff');
      const h = normalized.slice(1);
      if (h.length === 3) return h.split('').map((ch) => ch + ch).join('');
      return h;
    }

    function hexToRgb(hex) {
      const expanded = expandHexColor(hex);
      return {
        r: parseInt(expanded.slice(0, 2), 16),
        g: parseInt(expanded.slice(2, 4), 16),
        b: parseInt(expanded.slice(4, 6), 16)
      };
    }

    function selectedColorMapMode() {
      return ctr.colorMapMode?.value || 'none';
    }

    function colorMapImageData(imageData, color, mode = selectedColorMapMode()) {
      if (!mode || mode === 'none') return imageData;
      const rgb = hexToRgb(color);
      if (!rgb) return imageData;
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const alpha = data[i + 3];
        if (!alpha) continue;
        const luminance = (data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722) / 255;
        let nextAlpha = alpha;
        let r = rgb.r;
        let g = rgb.g;
        let b = rgb.b;
        if (mode === 'blackFull') {
          nextAlpha = Math.round(alpha * (1 - luminance));
        } else if (mode === 'whiteFull') {
          nextAlpha = Math.round(alpha * luminance);
        } else if (mode === 'tint') {
          r = Math.round(rgb.r * luminance);
          g = Math.round(rgb.g * luminance);
          b = Math.round(rgb.b * luminance);
          nextAlpha = alpha;
        } else if (mode === 'alphaLuminance') {
          nextAlpha = Math.round(alpha * luminance);
        }
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
        data[i + 3] = nextAlpha;
      }
      return imageData;
    }

    function createColorMappedImage(source, color, targetWidth = null, targetHeight = null, mode = selectedColorMapMode()) {
      const canvas = document.createElement('canvas');
      const srcW = Math.max(1, source.naturalWidth || source.videoWidth || source.width || 1);
      const srcH = Math.max(1, source.naturalHeight || source.videoHeight || source.height || 1);
      canvas.width = Math.max(1, Math.round(targetWidth || srcW));
      canvas.height = Math.max(1, Math.round(targetHeight || srcH));
      const mapCtx = canvas.getContext('2d', { willReadFrequently: true });
      mapCtx.clearRect(0, 0, canvas.width, canvas.height);
      mapCtx.imageSmoothingEnabled = true;
      mapCtx.drawImage(source, 0, 0, canvas.width, canvas.height);
      const imageData = mapCtx.getImageData(0, 0, canvas.width, canvas.height);
      mapCtx.putImageData(colorMapImageData(imageData, color, mode), 0, 0);
      return canvas;
    }

    function getMappedImportedImage(color, targetWidth = null, targetHeight = null, mode = selectedColorMapMode()) {
      if (!importedImageObject) return null;
      const normalizedColor = normalizeHex(color, '#ffffff');
      const sourceKey = importedImageObject.src || `${importedImageObject.width}x${importedImageObject.height}`;
      const sizeKey = `${Math.round(targetWidth || 0)}x${Math.round(targetHeight || 0)}`;
      if (mappedImageCache.source === sourceKey && mappedImageCache.color === normalizedColor && mappedImageCache.mode === mode && mappedImageCache.sizeKey === sizeKey && mappedImageCache.canvas) {
        return mappedImageCache.canvas;
      }
      mappedImageCache = {
        source: sourceKey,
        color: normalizedColor,
        mode,
        sizeKey,
        canvas: createColorMappedImage(importedImageObject, normalizedColor, targetWidth, targetHeight, mode)
      };
      return mappedImageCache.canvas;
    }

    function mapActiveLayerToFixedColor() {
      const layer = activeLayer();
      if (!layer) {
        toast('Select an active layer first.');
        return;
      }
      const bounds = getLayerBounds(layer);
      if (!bounds) {
        toast('Active layer is empty.');
        return;
      }
      const off = layerOffset(layer);
      const rawX = Math.max(0, Math.floor(bounds.x + off.x));
      const rawY = Math.max(0, Math.floor(bounds.y + off.y));
      const w = Math.min(layer.canvas.width - rawX, Math.max(1, Math.ceil(bounds.w)));
      const h = Math.min(layer.canvas.height - rawY, Math.max(1, Math.ceil(bounds.h)));
      const color = normalizeHex(ctr.fixedColor?.value, '#ffffff');
      const alphaSource = layerTransparencyLocked(layer) ? cloneCanvas(layer.canvas) : null;
      pushHistoryState();
      try {
        const imageData = layer.context.getImageData(rawX, rawY, w, h);
        layer.context.putImageData(colorMapImageData(imageData, color, selectedColorMapMode() === 'none' ? 'blackFull' : selectedColorMapMode()), rawX, rawY);
        applyTransparencyLock(layer, alphaSource);
        scheduleComposite();
        renderLayerList();
        toast(`Active layer mapped to ${color}.`);
      } catch (error) {
        console.error(error);
        toast('Unable to map this layer.');
      }
    }


    function visibleGradientColorCount(mode = ctr.gradientMode?.value || 'two') {
      if (mode === 'colorTransparent') return 1;
      if (mode === 'two') return 2;
      if (mode === 'three') return 3;
      return 0;
    }

    function visibleGradientStopCount(mode = ctr.gradientMode?.value || 'two') {
      return mode === 'three' ? 3 : 2;
    }

    function gradientSlotInput(index) {
      return ctr[`gradientColor${index + 1}`] || null;
    }

    function gradientStopInput(index) {
      return ctr[`gradientStop${index + 1}`] || null;
    }

    function setGradientColor(index, value) {
      const input = gradientSlotInput(index);
      if (!input) return;
      input.value = normalizeHex(value, input.value || '#ffffff');
      renderGradientColorSlots();
    }

    function selectGradientColorSlot(index) {
      const visible = visibleGradientColorCount();
      if (index >= visible) return;
      activeGradientColorSlot = clamp(index, 0, Math.max(0, visible - 1));
      renderGradientColorSlots();
    }

    function openGradientColorPicker(index = activeGradientColorSlot) {
      const input = gradientSlotInput(index);
      if (!input || index >= visibleGradientColorCount()) return;
      activeGradientColorSlot = index;
      renderGradientColorSlots();
      input.disabled = false;
      input.focus?.({ preventScroll: true });
      try {
        if (typeof input.showPicker === 'function') {
          input.showPicker();
          return;
        }
      } catch (error) {
        // showPicker may fail if the browser blocks the call; fallback below.
      }
      input.click();
    }

    function isGradientPanelActive() {
      return Boolean(document.getElementById('panel-gradient')?.classList.contains('active'));
    }

    function isEffectsPanelActive() {
      return Boolean(document.getElementById('panel-effects')?.classList.contains('active'));
    }

    function updateGradientStopUI() {
      const mode = ctr.gradientMode?.value || 'two';
      const count = visibleGradientStopCount(mode);
      const labelsByMode = {
        colorTransparent: ['Color', 'Transparent', ''],
        eraser: ['Erase', 'Transparent', ''],
        two: ['Color 1', 'Color 2', ''],
        three: ['Color 1', 'Color 2', 'Color 3']
      };
      const labels = labelsByMode[mode] || labelsByMode.two;
      for (let i = 0; i < 3; i++) {
        const row = ctr[`gradientStopRow${i + 1}`];
        const input = gradientStopInput(i);
        const output = ctr[`gradientStopValue${i + 1}`];
        const label = ctr[`gradientStopLabel${i + 1}`];
        if (row) row.style.display = i < count ? 'grid' : 'none';
        if (output && input) output.textContent = `${Math.round(parseFloat(input.value || '0'))}%`;
        if (label) label.textContent = labels[i] || `Stop ${i + 1}`;
      }
    }

    function redrawGradientPreview() {
      const canvas = ctr.gradientPreview;
      if (!canvas) return;
      const cssW = Math.max(1, Math.round(canvas.clientWidth || canvas.width || 320));
      const cssH = Math.max(1, Math.round(canvas.clientHeight || canvas.height || 42));
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      const pctx = canvas.getContext('2d', { willReadFrequently: true });
      pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pctx.clearRect(0, 0, cssW, cssH);
      const cell = 8;
      for (let y = 0; y < cssH; y += cell) {
        for (let x = 0; x < cssW; x += cell) {
          pctx.fillStyle = ((Math.floor(x / cell) + Math.floor(y / cell)) % 2 === 0) ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.18)';
          pctx.fillRect(x, y, cell, cell);
        }
      }
      const settings = collectGradientSettings();
      const stops = gradientStops(settings);
      for (let x = 0; x < cssW; x++) {
        const c = interpolateStops(stops, cssW <= 1 ? 0 : x / (cssW - 1));
        if (settings.mode === 'eraser') {
          pctx.fillStyle = `rgba(0,0,0,${clamp(c.a / 255, 0, 1)})`;
        } else {
          pctx.fillStyle = `rgba(${c.r},${c.g},${c.b},${clamp(c.a / 255, 0, 1)})`;
        }
        pctx.fillRect(x, 0, 1, cssH);
      }
      pctx.strokeStyle = 'rgba(255,255,255,.38)';
      pctx.lineWidth = 1;
      pctx.strokeRect(.5, .5, cssW - 1, cssH - 1);
      for (const stop of stops) {
        const x = clamp(stop.t, 0, 1) * (cssW - 1);
        pctx.beginPath();
        pctx.moveTo(x, cssH - 11);
        pctx.lineTo(x - 5, cssH - 1);
        pctx.lineTo(x + 5, cssH - 1);
        pctx.closePath();
        pctx.fillStyle = 'rgba(255,255,255,.88)';
        pctx.fill();
        pctx.strokeStyle = 'rgba(0,0,0,.45)';
        pctx.stroke();
      }
    }

    function renderGradientColorSlots() {
      const mode = ctr.gradientMode?.value || 'two';
      const visible = visibleGradientColorCount(mode);
      if (activeGradientColorSlot >= Math.max(visible, 1)) activeGradientColorSlot = 0;
      const slots = [ctr.gradientColorSlot1, ctr.gradientColorSlot2, ctr.gradientColorSlot3];
      const labels = ['Color 1', 'Color 2', 'Color 3'];
      slots.forEach((slot, index) => {
        if (!slot) return;
        const isVisible = index < visible;
        slot.hidden = !isVisible;
        slot.style.display = isVisible ? 'flex' : 'none';
        slot.classList.toggle('active', isVisible && activeGradientColorSlot === index);
        slot.classList.toggle('disabled', !isVisible);
        const input = gradientSlotInput(index);
        slot.style.background = isVisible ? normalizeHex(input?.value, ['#ffffff', '#000000', '#ff00ff'][index] || '#ffffff') : 'rgba(255,255,255,.05)';
        const label = slot.querySelector('.slot-name');
        if (label) label.textContent = labels[index];
      });
      if (ctr.gradientIntensityGroup) ctr.gradientIntensityGroup.style.display = mode === 'eraser' ? 'block' : 'none';
      if (ctr.gradientColorHelp) {
        ctr.gradientColorHelp.textContent = mode === 'eraser'
          ? 'Eraser mode: intensity controls the erase strength. Color slots are not used in this mode.'
          : 'Single-click a slot to select the color to edit. Double-click to open the picker. You can also click a swatch in the palette below.';
      }
      updateGradientStopUI();
      redrawGradientPreview();
    }

    function syncSelectionAnimation() {
      const shouldAnimate = hasClosedSelection && hasClosedSelection();
      if (shouldAnimate && !selectionAnimationTimer) {
        selectionAnimationTimer = window.setInterval(() => {
          if (!hasClosedSelection() || drawing || gradientDrawing || lassoDrawing) return;
          selectionDashOffset = (selectionDashOffset + 1) % 12;
          drawSelectionOverlay();
        }, 120);
      } else if (!shouldAnimate && selectionAnimationTimer) {
        clearInterval(selectionAnimationTimer);
        selectionAnimationTimer = null;
      }
    }

    function downloadText(filename, content, mime = 'application/json') {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }

    function downloadCanvas(canvas, filename) {
      canvas.toBlob((blob) => {
        if (!blob) {
          toast('Export failed: canvas is empty or too large.');
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }, 'image/png');
    }

    function loadImage(src) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });
    }

    function cleanFileName(name, fallback) {
      const cleaned = String(name || '').trim().replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, '_');
      return cleaned || fallback;
    }

    function formatValue(p, v) {
      const cfg = PARAMS[p];
      if (!cfg) return String(v);
      const fixed = cfg.decimals > 0 ? Number(v).toFixed(cfg.decimals).replace(/0+$/, '').replace(/\.$/, '') : String(Math.round(Number(v)));
      return `${fixed}${cfg.unit}`;
    }

    function updateStatus() {
      if (ctr.zoomStatus) ctr.zoomStatus.textContent = `${Math.round(zoom * 100)}%`;
      if (ctr.canvasSizeStatus) ctr.canvasSizeStatus.textContent = `${artCanvas.width} × ${artCanvas.height}`;
      const active = layers[activeLayerIndex];
      if (ctr.activeLayerStatus) ctr.activeLayerStatus.textContent = active ? active.name : '—';
      if (ctr.activeLayerOpacity && active) {
        ctr.activeLayerOpacity.value = active.opacity;
        ctr.activeLayerOpacityValue.textContent = `${Math.round(active.opacity * 100)}%`;
      }
      if (ctr.activeLayerBlendMode && active) ctr.activeLayerBlendMode.value = active.blendMode || 'source-over';
    }



    function isTransformTool(tool = activeTool) {
      return tool === 'move' || tool === 'rotate' || tool === 'scale';
    }

    function activeShapeBrushType() {
      const shape = ctr.shapeType?.value || 'line';
      return shape === 'circle' || shape === 'rectangle' ? shape : null;
    }

    function shapeBehaviorFor(type = activeShapeBrushType()) {
      if (type === 'circle') return ctr.circleBehavior?.value || (ctr.circleParametric?.checked ? 'parametric' : 'brush');
      if (type === 'rectangle') return ctr.rectangleBehavior?.value || (ctr.rectangleParametric?.checked ? 'parametric' : 'brush');
      return 'brush';
    }

    function isShapeDrawingTool(tool = activeTool) {
      const type = activeShapeBrushType();
      if (!type) return false;
      return (tool === 'draw' || tool === 'erase') && shapeBehaviorFor(type) !== 'brush';
    }

    function updateCanvasCursor() {
      if (zoomTool) {
        container.style.cursor = altDown ? 'zoom-out' : 'zoom-in';
      } else if (manualPan || spacePan || activeTool === 'pan') {
        container.style.cursor = isPanning ? 'grabbing' : 'grab';
      } else if (activeTool === 'move') {
        container.style.cursor = isTransformingLayer ? 'grabbing' : 'move';
      } else if (activeTool === 'scale') {
        container.style.cursor = isTransformingLayer ? 'nwse-resize' : 'default';
      } else if (activeTool === 'rotate') {
        container.style.cursor = isTransformingLayer ? 'grabbing' : 'alias';
      } else if (activeTool === 'lasso' || activeTool === 'ellipseSelect' || activeTool === 'rectSelect') {
        container.style.cursor = selectionMoveDragging ? 'grabbing' : 'crosshair';
      } else if (activeTool === 'gradient') {
        container.style.cursor = 'crosshair';
      } else {
        container.style.cursor = 'crosshair';
      }
      $$('[data-tool]', document).forEach((button) => button.classList.toggle('active', button.dataset.tool === activeTool));
      ctr.gradientToolButton?.classList.toggle('active', activeTool === 'gradient');
      ctr.gradientToolTab?.classList.toggle('active', activeTool === 'gradient');
      ctr.blurToolButton?.classList.toggle('active', Boolean(effectsPopover) || isEffectsPanelActive());
      ctr.effectsToolTab?.classList.toggle('active', isEffectsPanelActive());
      ctr.zoomIn?.classList.toggle('active', zoomTool && !altDown);
      ctr.zoomOut?.classList.toggle('active', zoomTool && altDown);
    }

    function updateDisplays() {
      Object.keys(PARAMS).forEach((p) => {
        const range = ctr[p];
        const input = ctr[`${p}NumberInput`];
        const value = ctr[`${p}Value`];
        if (!range || !input || !value) return;
        const v = parseFloat(range.value);
        input.value = PARAMS[p].decimals > 0 ? v.toFixed(PARAMS[p].decimals) : String(Math.round(v));
        value.textContent = formatValue(p, v);
      });
      updateShapeModeUI();
      updateStatus();
    }

    function getControlValue(p) {
      return parseFloat(ctr[p]?.value || 0);
    }


    function sanitizeStampShape(value) {
      const allowed = new Set(['line', 'circle', 'rectangle', 'triangle', 'star', 'hexagon', 'octagon', 'text', 'importedImage']);
      return allowed.has(value) ? value : 'line';
    }

    function applyShapeToolSettings(settings = {}) {
      if (settings.circleBehavior && ctr.circleBehavior) ctr.circleBehavior.value = settings.circleBehavior;
      if (settings.rectangleBehavior && ctr.rectangleBehavior) ctr.rectangleBehavior.value = settings.rectangleBehavior;
      if (settings.circleMode && ctr.circleDrawMode) ctr.circleDrawMode.value = settings.circleMode;
      if (settings.rectangleMode && ctr.rectangleDrawMode) ctr.rectangleDrawMode.value = settings.rectangleMode;
      if (ctr.circleParametric) ctr.circleParametric.checked = Boolean(settings.circleParametric);
      if (ctr.rectangleParametric) ctr.rectangleParametric.checked = Boolean(settings.rectangleParametric);
      if (ctr.circlePerfect) ctr.circlePerfect.checked = settings.circlePerfect !== false;
      if (ctr.circleParametricBrush) ctr.circleParametricBrush.checked = Boolean(settings.circleParametricBrush);
      if (ctr.rectangleParametricBrush) ctr.rectangleParametricBrush.checked = Boolean(settings.rectangleParametricBrush);
      if (settings.circleWidth && ctr.circleToolWidth) ctr.circleToolWidth.value = settings.circleWidth;
      if (settings.circleHeight && ctr.circleToolHeight) ctr.circleToolHeight.value = settings.circleHeight;
      if (settings.rectangleWidth && ctr.rectangleToolWidth) ctr.rectangleToolWidth.value = settings.rectangleWidth;
      if (settings.rectangleHeight && ctr.rectangleToolHeight) ctr.rectangleToolHeight.value = settings.rectangleHeight;
      updateShapeModeUI();
    }

    function collectShapeToolSettings() {
      return {
        circleBehavior: ctr.circleBehavior?.value || 'brush',
        rectangleBehavior: ctr.rectangleBehavior?.value || 'brush',
        circleMode: ctr.circleDrawMode?.value || 'outline',
        rectangleMode: ctr.rectangleDrawMode?.value || 'outline',
        circleParametric: Boolean(ctr.circleParametric?.checked),
        rectangleParametric: Boolean(ctr.rectangleParametric?.checked),
        circlePerfect: Boolean(ctr.circlePerfect?.checked),
        circleParametricBrush: Boolean(ctr.circleParametricBrush?.checked),
        rectangleParametricBrush: Boolean(ctr.rectangleParametricBrush?.checked),
        circleWidth: numberFromInput(ctr.circleToolWidth, 256),
        circleHeight: numberFromInput(ctr.circleToolHeight, 256),
        rectangleWidth: numberFromInput(ctr.rectangleToolWidth, 512),
        rectangleHeight: numberFromInput(ctr.rectangleToolHeight, 256),
      };
    }

    function activateToolPanel(panelId) {
      if (panelId !== 'panel-params') closeParamsPanel();
      const tabs = $$('.tool-tab');
      const panels = $$('.tool-panel', ctr.controls || document);
      tabs.forEach((btn) => btn.classList.toggle('active', btn.dataset.panel === panelId));
      panels.forEach((panel) => panel.classList.toggle('active', panel.id === panelId));
      if (panelId === 'panel-gradient') renderGradientColorSlots();
      if (panelId === 'panel-effects') refreshEffectScripts();
      updateCanvasCursor();
    }

    function setupToolPanels() {
      const tabs = $$('.tool-tab');
      tabs.forEach((btn) => btn.addEventListener('click', () => {
        activateToolPanel(btn.dataset.panel);
        if (btn.dataset.toolLaunch) setActiveTool(btn.dataset.toolLaunch);
      }));
      activateToolPanel('panel-shapes');
    }

    function updateToolOptionsUI() {
      const stampToolsVisible = activeTool === 'draw' || activeTool === 'erase';
      const shape = ctr.shapeType?.value || 'line';
      if (ctr.stampShapeGroup) ctr.stampShapeGroup.style.display = stampToolsVisible ? 'block' : 'none';
      if (ctr.circleToolGroup) ctr.circleToolGroup.style.display = stampToolsVisible && shape === 'circle' ? 'block' : 'none';
      if (ctr.rectangleToolGroup) ctr.rectangleToolGroup.style.display = stampToolsVisible && shape === 'rectangle' ? 'block' : 'none';
      if (ctr.fillToolGroup) ctr.fillToolGroup.style.display = activeTool === 'fill' ? 'block' : 'none';
      updateShapeModeUI();
    }

    function setActiveTool(tool) {
      if (tool !== 'draw') closeParamsPanel();
      if (transformPanelMode && tool !== transformPanelMode) closeTransformPanel();
      if (tool !== 'blur') closeEffectsPanel();
      activeTool = tool;
      manualPan = tool === 'pan';
      shapeToolState.isDrawingShape = false;
      if (tool === 'fill' || tool === 'draw' || tool === 'erase') {
        const tab = document.querySelector('.tool-tab[data-panel="panel-shapes"]');
        const panel = document.getElementById('panel-shapes');
        if (tab && panel) {
          $$('.tool-tab').forEach((btn) => btn.classList.toggle('active', btn === tab));
          $$('.tool-panel').forEach((item) => item.classList.toggle('active', item === panel));
        }
      } else if (tool === 'gradient') {
        const tab = document.querySelector('.tool-tab[data-panel="panel-gradient"]');
        const panel = document.getElementById('panel-gradient');
        if (tab && panel) {
          $$('.tool-tab').forEach((btn) => btn.classList.toggle('active', btn === tab));
          $$('.tool-panel').forEach((item) => item.classList.toggle('active', item === panel));
        }
      }
      updateToolOptionsUI();
      if (isTransformTool(tool)) {
        selectionBoundsCache = getTargetBounds();
        drawSelectionOverlay();
      } else {
        if (!drawing && !lassoDrawing && !shapeSelectionDrawing && !gradientDrawing) {
          previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
          drawSelectionOverlay();
        }
      }
      updateCanvasCursor();
    }

    function numberFromInput(input, fallback) {
      const value = parseFloat(input?.value);
      return Number.isFinite(value) && value > 0 ? value : fallback;
    }

    function numberFromInputAllowZero(input, fallback = 0) {
      const value = parseFloat(input?.value);
      return Number.isFinite(value) && value >= 0 ? value : fallback;
    }

    function parametricBrushEnabled(type) {
      if (type === 'circle') return Boolean(ctr.circleParametricBrush?.checked);
      if (type === 'rectangle') return Boolean(ctr.rectangleParametricBrush?.checked);
      return false;
    }

    function shapeSizeForParametricBrush(preview = false) {
      if (preview) return Math.max(1, previewVal('shapeSize') || getControlValue('shapeSize') || 1);
      return Math.max(1, randEnabled.shapeSize ? randVal('shapeSize') : getControlValue('shapeSize') || 1);
    }

    function getShapeToolOptions(tool = activeTool, preview = false) {
      const type = activeShapeBrushType() || 'rectangle';
      const color = preview ? chooseColor(true) : chooseColor(false);
      const opacity = clamp(preview ? previewVal('opacity') : getControlValue('opacity') || 1, 0, 1);
      const strokeWidth = Math.max(1, preview ? previewVal('lineWidth') : getControlValue('lineWidth') || 1);
      if (type === 'circle') {
        const behavior = shapeBehaviorFor('circle');
        const parametric = behavior === 'parametric';
        const brushBehavior = parametric && parametricBrushEnabled('circle');
        let width = numberFromInput(ctr.circleToolWidth, getControlValue('shapeSize') || 256);
        let height = numberFromInput(ctr.circleToolHeight, getControlValue('shapeSize') || 256);
        if (ctr.circlePerfect?.checked) height = width;
        return { tool: 'circle', mode: ctr.circleDrawMode?.value || 'outline', parametric, behavior, perfect: Boolean(ctr.circlePerfect?.checked), parametricBrush: brushBehavior, width, height, color, opacity, strokeWidth, erase: activeTool === 'erase' };
      }
      const behavior = shapeBehaviorFor('rectangle');
      const parametric = behavior === 'parametric';
      const brushBehavior = parametric && parametricBrushEnabled('rectangle');
      return { tool: 'rectangle', mode: ctr.rectangleDrawMode?.value || 'outline', parametric, behavior, perfect: false, parametricBrush: brushBehavior, width: numberFromInput(ctr.rectangleToolWidth, 512), height: numberFromInput(ctr.rectangleToolHeight, 256), color, opacity, strokeWidth, erase: activeTool === 'erase' };
    }

    function shapeRectFromDrag(startX, startY, currentX, currentY, options) {
      let x = Math.min(startX, currentX);
      let y = Math.min(startY, currentY);
      let w = Math.abs(currentX - startX);
      let h = Math.abs(currentY - startY);
      if (options.tool === 'circle' && options.perfect) {
        const size = Math.max(w, h);
        w = size;
        h = size;
        x = currentX < startX ? startX - size : startX;
        y = currentY < startY ? startY - size : startY;
      }
      return { x, y, w: Math.max(1, w), h: Math.max(1, h) };
    }

    function shapeRectFromCenter(cx, cy, options) {
      const w = Math.max(1, options.width);
      const h = Math.max(1, options.tool === 'circle' && options.perfect ? options.width : options.height);
      return { x: cx - w / 2, y: cy - h / 2, w, h };
    }

    function drawShapeToolToContext(targetCtx, rect, options, offset = { x: 0, y: 0 }) {
      if (!rect || rect.w <= 0 || rect.h <= 0) return;
      targetCtx.save();
      targetCtx.globalAlpha = options.opacity;
      if (options.erase && targetCtx !== previewCtx) targetCtx.globalCompositeOperation = 'destination-out';
      targetCtx.lineWidth = Math.max(1, options.strokeWidth);
      targetCtx.strokeStyle = options.color;
      targetCtx.fillStyle = options.color;
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';
      const x = rect.x + (offset.x || 0);
      const y = rect.y + (offset.y || 0);
      if (options.tool === 'circle') {
        targetCtx.beginPath();
        targetCtx.ellipse(x + rect.w / 2, y + rect.h / 2, rect.w / 2, rect.h / 2, 0, 0, Math.PI * 2);
        if (options.mode === 'fill') targetCtx.fill();
        else targetCtx.stroke();
      } else {
        if (options.mode === 'fill') targetCtx.fillRect(x, y, rect.w, rect.h);
        else targetCtx.strokeRect(x, y, rect.w, rect.h);
      }
      targetCtx.restore();
    }

    function drawShapeToolPreview(rect = null) {
      if (!isShapeDrawingTool()) return;
      const options = getShapeToolOptions(activeTool, true);
      const r = rect || (options.parametric ? null : shapeRectFromDrag(shapeToolState.startX, shapeToolState.startY, shapeToolState.currentX, shapeToolState.currentY, options));
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      if (!r) return;
      previewCtx.save();
      previewCtx.setLineDash([Math.max(6, 8 / Math.max(zoom, 0.2)), Math.max(4, 5 / Math.max(zoom, 0.2))]);
      drawShapeToolToContext(previewCtx, r, { ...options, mode: 'outline', opacity: 0.85, strokeWidth: Math.max(1, options.strokeWidth / Math.max(zoom, 0.5)) });
      previewCtx.restore();
    }

    function drawFreehandCrosshair(x, y) {
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      const size = Math.max(7, 10 / Math.max(zoom, 0.25));
      previewCtx.save();
      previewCtx.strokeStyle = 'rgba(255,255,255,.68)';
      previewCtx.lineWidth = Math.max(1, 1 / Math.max(zoom, 0.5));
      previewCtx.beginPath();
      previewCtx.moveTo(x - size, y);
      previewCtx.lineTo(x + size, y);
      previewCtx.moveTo(x, y - size);
      previewCtx.lineTo(x, y + size);
      previewCtx.stroke();
      previewCtx.restore();
    }

    function drawShapeHoverPreview(point) {
      if (!isShapeDrawingTool() || drawing || shapeToolState.isDrawingShape || !point) return false;
      const options = getShapeToolOptions(activeTool, true);
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      if (options.behavior === 'freehand') {
        drawFreehandCrosshair(point.x, point.y);
        return true;
      }
      if (options.parametric) {
        if (options.parametricBrush) {
          drawPreview(point.x, point.y);
          return true;
        }
        const rect = shapeRectFromCenter(point.x, point.y, options);
        previewCtx.save();
        previewCtx.setLineDash([Math.max(6, 8 / Math.max(zoom, 0.2)), Math.max(4, 5 / Math.max(zoom, 0.2))]);
        drawShapeToolToContext(previewCtx, rect, { ...options, mode: 'outline', opacity: 0.85, strokeWidth: Math.max(1, options.strokeWidth / Math.max(zoom, 0.5)) });
        previewCtx.restore();
        return true;
      }
      return false;
    }

    function commitShapeTool(rect) {
      const layer = activeLayer();
      if (!layer || !rect) {
        toast('Select an active layer first.');
        return;
      }
      const options = getShapeToolOptions(activeTool);
      const off = layerOffset(layer);
      drawShapeToolToContext(layer.context, rect, options, off);
      scheduleComposite();
      renderLayerList();
    }

    function beginShapeTool(event, point) {
      const options = getShapeToolOptions(activeTool);
      if (!activeLayer()) {
        toast('Select an active layer first.');
        return;
      }
      beginAlphaLockedEdit(activeLayer());
      saveLayerState();
      if (options.parametric && options.parametricBrush) {
        drawing = true;
        lastX = point.x;
        lastY = point.y;
        smoothX = point.x;
        smoothY = point.y;
        drawStamp(point.x, point.y);
        return;
      }
      if (options.parametric) {
        commitShapeTool(shapeRectFromCenter(point.x, point.y, options));
        finalizeAlphaLockedEdit(activeLayer());
        return;
      }
      shapeToolState.isDrawingShape = true;
      shapeToolState.startX = point.x;
      shapeToolState.startY = point.y;
      shapeToolState.currentX = point.x;
      shapeToolState.currentY = point.y;
      drawShapeToolPreview();
    }

    function updateShapeTool(point) {
      if (!shapeToolState.isDrawingShape) return;
      shapeToolState.currentX = point.x;
      shapeToolState.currentY = point.y;
      drawShapeToolPreview();
    }

    function endShapeTool() {
      if (!shapeToolState.isDrawingShape) return;
      const options = getShapeToolOptions(activeTool);
      const rect = shapeRectFromDrag(shapeToolState.startX, shapeToolState.startY, shapeToolState.currentX, shapeToolState.currentY, options);
      shapeToolState.isDrawingShape = false;
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      commitShapeTool(rect);
      finalizeAlphaLockedEdit(activeLayer());
    }

    function makeLayerSnapshot(layer) {
      const bounds = getLayerBounds(layer);
      if (!bounds) {
        const empty = document.createElement('canvas');
        empty.width = 1;
        empty.height = 1;
        return { layer, canvas: empty, rawX: layer.offsetX || 0, rawY: layer.offsetY || 0, w: 1, h: 1 };
      }
      const off = layerOffset(layer);
      const rawX = Math.floor(bounds.x + off.x);
      const rawY = Math.floor(bounds.y + off.y);
      const w = Math.max(1, Math.ceil(bounds.w));
      const h = Math.max(1, Math.ceil(bounds.h));
      const snap = document.createElement('canvas');
      snap.width = w;
      snap.height = h;
      snap.getContext('2d').drawImage(layer.canvas, rawX, rawY, w, h, 0, 0, w, h);
      return { layer, canvas: snap, rawX, rawY, w, h };
    }

    function targetLayers() {
      if (hasClosedSelection()) {
        const layer = activeLayer();
        return layer ? [layer] : [];
      }
      const checked = [...selectedLayerIds]
        .map((id) => layerById(id))
        .filter(Boolean);
      if (checked.length) return checked;
      const layer = activeLayer();
      return layer ? [layer] : [];
    }

    function getTargetBounds() {
      if (hasClosedSelection()) {
        return getSelectionBoundsForActiveLayer(true) || activeSelection.bounds || null;
      }
      const bounds = targetLayers()
        .map((layer) => getLayerBounds(layer))
        .filter(Boolean);
      if (!bounds.length) return null;
      const minX = Math.min(...bounds.map((b) => b.x));
      const minY = Math.min(...bounds.map((b) => b.y));
      const maxX = Math.max(...bounds.map((b) => b.x2));
      const maxY = Math.max(...bounds.map((b) => b.y2));
      const w = Math.max(1, maxX - minX + 1);
      const h = Math.max(1, maxY - minY + 1);
      return {
        x: minX,
        y: minY,
        w,
        h,
        x2: maxX,
        y2: maxY,
        cx: minX + (w - 1) / 2,
        cy: minY + (h - 1) / 2,
      };
    }


    function makeTargetSnapshotSet() {
      if (hasClosedSelection()) {
        const snap = makeSelectionSnapshot(activeLayer());
        return snap ? [snap] : [];
      }
      return targetLayers().map((layer) => makeLayerSnapshot(layer));
    }

    function resetSelectionSnapshotBase(entry) {
      if (!entry?.selection || !entry.baseCanvas) return false;
      const { layer } = entry;
      layer.context.setTransform(1, 0, 0, 1, 0, 0);
      layer.context.globalCompositeOperation = 'source-over';
      layer.context.globalAlpha = 1;
      layer.context.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
      layer.context.drawImage(entry.baseCanvas, 0, 0);
      return true;
    }

    function clearSnapshotLayers(snapshotSet, full = false) {
      (snapshotSet || []).forEach((entry) => {
        const { layer, rawX, rawY, w, h } = entry;
        layer.context.setTransform(1, 0, 0, 1, 0, 0);
        if (entry.selection) {
          resetSelectionSnapshotBase(entry);
        } else if (full) {
          layer.context.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
        } else {
          layer.context.clearRect(rawX - 4, rawY - 4, w + 8, h + 8);
        }
      });
    }

    function translateSnapshotSet(snapshotSet, dx, dy, clone = false, commitSelection = false) {
      (snapshotSet || []).forEach((entry) => {
        const { layer, canvas, rawX, rawY, w, h } = entry;
        if (entry.selection) {
          if (!clone) resetSelectionSnapshotBase(entry);
        } else if (!clone) {
          layer.context.setTransform(1, 0, 0, 1, 0, 0);
          layer.context.clearRect(rawX - 4, rawY - 4, w + 8, h + 8);
          if (Number.isFinite(entry.lastDx) || Number.isFinite(entry.lastDy)) {
            const lx = rawX + (entry.lastDx || 0);
            const ly = rawY + (entry.lastDy || 0);
            layer.context.clearRect(lx - 4, ly - 4, w + 8, h + 8);
          }
          entry.lastDx = dx;
          entry.lastDy = dy;
        }
        layer.context.drawImage(canvas, rawX + dx, rawY + dy);
      });
      if (commitSelection && hasClosedSelection()) translateActiveSelection(dx, dy);
      scheduleComposite();
      selectionBoundsCache = getTargetBounds();
      drawSelectionOverlay();
    }

    function rotateSnapshotSet(snapshotSet, angleRad, pivot, clone = false, commitSelection = false) {
      if (!clone) clearSnapshotLayers(snapshotSet, true);
      (snapshotSet || []).forEach(({ layer, canvas, rawX, rawY }) => {
        const off = layerOffset(layer);
        const px = pivot.x + off.x;
        const py = pivot.y + off.y;
        layer.context.save();
        layer.context.translate(px, py);
        layer.context.rotate(angleRad);
        layer.context.drawImage(canvas, rawX - px, rawY - py);
        layer.context.restore();
      });
      if (commitSelection && hasClosedSelection()) transformActiveSelectionMask('rotate', { angle: angleRad, pivot });
      scheduleComposite();
      selectionBoundsCache = getTargetBounds();
      drawSelectionOverlay();
    }

    function scaleSnapshotSet(snapshotSet, scaleX, scaleY, pivot, clone = false, commitSelection = false) {
      if (!clone) clearSnapshotLayers(snapshotSet, true);
      (snapshotSet || []).forEach(({ layer, canvas, rawX, rawY }) => {
        const off = layerOffset(layer);
        const px = pivot.x + off.x;
        const py = pivot.y + off.y;
        layer.context.save();
        layer.context.translate(px, py);
        layer.context.scale(scaleX, scaleY);
        layer.context.drawImage(canvas, rawX - px, rawY - py);
        layer.context.restore();
      });
      if (commitSelection && hasClosedSelection()) transformActiveSelectionMask('scale', { scaleX, scaleY, pivot });
      scheduleComposite();
      selectionBoundsCache = getTargetBounds();
      drawSelectionOverlay();
    }

    function anchorPoint(bounds, anchor) {
      if (!bounds) return { x: artCanvas.width / 2, y: artCanvas.height / 2 };
      const map = {
        center: [bounds.cx, bounds.cy],
        topLeft: [bounds.x, bounds.y],
        topCenter: [bounds.cx, bounds.y],
        topRight: [bounds.x2, bounds.y],
        bottomLeft: [bounds.x, bounds.y2],
        bottomCenter: [bounds.cx, bounds.y2],
        bottomRight: [bounds.x2, bounds.y2]
      };
      const pair = map[anchor] || map.center;
      return { x: pair[0], y: pair[1] };
    }

    function centerPixelsInCanvas() {
      const bounds = getTargetBounds();
      if (!bounds) {
        toast('No pixels to center in the current selection.');
        return;
      }
      saveTargetStates();
      const dx = Math.round(artCanvas.width / 2 - bounds.cx);
      const dy = Math.round(artCanvas.height / 2 - bounds.cy);
      translateSnapshotSet(makeTargetSnapshotSet(), dx, dy, false, hasClosedSelection());
      pivotPoint = { x: artCanvas.width / 2, y: artCanvas.height / 2 };
      selectionBoundsCache = getTargetBounds();
      drawSelectionOverlay();
      toast('Pixels centered in the canvas.');
    }

    function reorderLayerById(dragId, targetId) {
      if (!dragId || !targetId || String(dragId) === String(targetId)) return;
      const activeId = activeLayer()?.id;
      const from = layerIndexById(dragId);
      const to = layerIndexById(targetId);
      if (from < 0 || to < 0) return;
      const [moved] = layers.splice(from, 1);
      layers.splice(to, 0, moved);
      activeLayerIndex = activeId ? layerIndexById(activeId) : clamp(activeLayerIndex, 0, layers.length - 1);
      renderLayerList();
      scheduleComposite();
      drawSelectionOverlay();
    }

    function closeParamsPanel() {
      if (!paramsPopover) return;

      const panel = document.getElementById('panel-params');
      if (panel && paramsPanelHome && panel.parentNode !== paramsPanelHome) {
        panel.classList.remove('active');
        panel.style.margin = '';
        panel.style.display = '';
        paramsPanelHome.appendChild(panel);
      }

      paramsPopover.remove();
      paramsPopover = null;
      ctr.paramsTopButton?.classList.remove('active');
    }

    function openParamsPanel() {
      if (paramsPopover) return;

      const panel = document.getElementById('panel-params');
      if (!panel) {
        toast('Generative settings panel not found.');
        return;
      }

      closeTransformPanel();
      closeEffectsPanel();

      paramsPanelHome = paramsPanelHome || panel.parentNode;

      paramsPopover = document.createElement('div');
      paramsPopover.id = 'gpParamsPopover';
      paramsPopover.className = 'transform-popover gp-params-popover';

      const head = document.createElement('div');
      head.className = 'popover-head';
      head.innerHTML = '<strong>Generative settings</strong><button id="gpParamsClose" type="button">×</button>';

      const body = document.createElement('div');
      body.className = 'gp-params-popover-body';

      panel.open = true;
      panel.classList.add('active');
      panel.style.margin = '0';
      panel.style.display = 'block';

      body.appendChild(panel);
      paramsPopover.append(head, body);
      document.body.appendChild(paramsPopover);

      paramsPopover.querySelector('#gpParamsClose')?.addEventListener('click', closeParamsPanel);
      ctr.paramsTopButton?.classList.add('active');
    }

    function closeTransformPanel() {
      const panel = document.getElementById('gpTransformPopover');
      if (panel) panel.remove();
      transformPanelMode = null;
      transformPanelAnchor = null;
      selectionBoundsCache = null;
      if (isTransformTool(activeTool) || hasClosedSelection()) drawSelectionOverlay();
      else previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    }

    function numericPanelValue(id, fallback = 0) {
      const node = document.getElementById(id);
      const value = parseFloat(node?.value);
      return Number.isFinite(value) ? value : fallback;
    }

    function anchorOptions(selected = 'center') {
      const options = [
        ['center', 'Centre'],
        ['topLeft', 'Top left'],
        ['topCenter', 'Haut centre'],
        ['topRight', 'Haut droit'],
        ['bottomLeft', 'Bottom left'],
        ['bottomCenter', 'Bas centre'],
        ['bottomRight', 'Bas droit']
      ];
      return options.map(([value, label]) => `<option value="${value}" ${value === selected ? 'selected' : ''}>${label}</option>`).join('');
    }

    function setTransformPanelAnchor(mode, anchor) {
      transformPanelMode = mode;
      transformPanelAnchor = { mode, anchor };
      const bounds = getTargetBounds();
      if (bounds) pivotPoint = anchorPoint(bounds, anchor || 'center');
      drawSelectionOverlay();
    }

    function syncTransformPanelValues(panel) {
      const bounds = getTargetBounds();
      if (!panel || !bounds) return;
      const width = panel.querySelector('#gpScaleWidth');
      const height = panel.querySelector('#gpScaleHeight');
      if (width) width.value = Math.round(bounds.w);
      if (height) height.value = Math.round(bounds.h);
    }

    function transformPanelTitle(mode) {
      if (mode === 'move') return 'Move';
      if (mode === 'scale') return 'Scale';
      if (mode === 'rotate') return 'Rotation';
      return 'Transformation';
    }

    function toggleTransformPanel(mode) {
      const existing = document.getElementById('gpTransformPopover');
      if (existing && transformPanelMode === mode) {
        closeTransformPanel();
        return;
      }
      closeTransformPanel();
      setActiveTool(mode);
      transformPanelMode = mode;
      transformPanelAnchor = { mode, anchor: 'center' };
      const bounds = getTargetBounds();
      if (bounds) pivotPoint = anchorPoint(bounds, 'center');

      const panel = document.createElement('div');
      panel.id = 'gpTransformPopover';
      panel.className = 'transform-popover';
      const currentW = Math.max(1, Math.round(bounds?.w || 100));
      const currentH = Math.max(1, Math.round(bounds?.h || 100));
      panel.innerHTML = `
        <div class="popover-head"><strong>${transformPanelTitle(mode)}</strong><button id="gpTransformClose" type="button">×</button></div>
        <div class="group"><label>Anchor</label><select id="gpTransformAnchor">${anchorOptions('center')}</select></div>
        ${mode === 'move' ? `
          <div class="grid-2"><label>Move X<input id="gpMoveX" type="number" value="0" step="1"></label><label>Move Y<input id="gpMoveY" type="number" value="0" step="1"></label></div>
          <button id="gpApplyMove" class="primary" type="button">Apply move</button>
          <div class="grid-2"><label>X clones<input id="gpCloneX" type="number" value="0" min="0" step="1"></label><label>Y clones<input id="gpCloneY" type="number" value="0" min="0" step="1"></label></div>
          <div class="grid-2"><label>Step X<input id="gpCloneStepX" type="number" value="120" step="1"></label><label>Step Y<input id="gpCloneStepY" type="number" value="120" step="1"></label></div>
          <button id="gpApplyCloneXY" type="button">Apply X/Y clone</button>
          <div class="grid-2"><label>Radial clones<input id="gpRadialCountMove" type="number" value="0" min="0" step="1"></label><label>Angle<input id="gpRadialStepMove" type="number" value="30" step="1"></label></div>
          <button id="gpApplyCloneRadialMove" type="button">Apply radial clone</button>
        ` : ''}
        ${mode === 'scale' ? `
          <label class="mini"><input id="gpScaleKeep" type="checkbox" checked> Uniform scaling</label>
          <div class="grid-2"><label>Width<input id="gpScaleWidth" type="number" value="${currentW}" min="1" step="1"></label><label>Height<input id="gpScaleHeight" type="number" value="${currentH}" min="1" step="1"></label></div>
          <button id="gpApplyScale" class="primary" type="button">Apply scale</button>
        ` : ''}
        ${mode === 'rotate' ? `
          <div class="grid-2"><label>Angle<input id="gpRotateAngle" type="number" value="0" step="1"></label><label>Clones<input id="gpRotateCloneCount" type="number" value="0" min="0" step="1"></label></div>
          <button id="gpApplyRotate" class="primary" type="button">Apply rotation</button>
          <button id="gpApplyRotateClone" type="button">Apply radial clone</button>
        ` : ''}
      `;
      document.body.appendChild(panel);

      panel.querySelector('#gpTransformClose')?.addEventListener('click', closeTransformPanel);
      panel.querySelector('#gpTransformAnchor')?.addEventListener('change', (event) => setTransformPanelAnchor(mode, event.target.value));

      panel.querySelector('#gpApplyMove')?.addEventListener('click', () => {
        const dx = numericPanelValue('gpMoveX', 0);
        const dy = numericPanelValue('gpMoveY', 0);
        if (!dx && !dy) return;
        saveTargetStates();
        translateSnapshotSet(makeTargetSnapshotSet(), dx, dy, false, hasClosedSelection());
        if (pivotPoint) pivotPoint = { x: pivotPoint.x + dx, y: pivotPoint.y + dy };
        toast('Move applied.');
      });

      panel.querySelector('#gpApplyCloneXY')?.addEventListener('click', () => {
        const countX = Math.max(0, Math.round(numericPanelValue('gpCloneX', 0)));
        const countY = Math.max(0, Math.round(numericPanelValue('gpCloneY', 0)));
        const stepX = numericPanelValue('gpCloneStepX', 120);
        const stepY = numericPanelValue('gpCloneStepY', 120);
        if (!countX && !countY) return;
        saveTargetStates();
        const snap = makeTargetSnapshotSet();
        for (let i = 1; i <= countX; i++) translateSnapshotSet(snap, stepX * i, 0, true);
        for (let j = 1; j <= countY; j++) translateSnapshotSet(snap, 0, stepY * j, true);
        toast('X/Y cloning applied.');
      });

      panel.querySelector('#gpApplyCloneRadialMove')?.addEventListener('click', () => {
        const current = getTargetBounds();
        if (!current) return;
        const count = Math.max(0, Math.round(numericPanelValue('gpRadialCountMove', 0)));
        const step = numericPanelValue('gpRadialStepMove', 30) * Math.PI / 180;
        if (!count) return;
        const pivot = anchorPoint(current, panel.querySelector('#gpTransformAnchor')?.value || 'center');
        saveTargetStates();
        const snap = makeTargetSnapshotSet();
        for (let i = 1; i <= count; i++) rotateSnapshotSet(snap, step * i, pivot, true);
        pivotPoint = { ...pivot };
        toast('Radial cloning applied.');
      });

      panel.querySelector('#gpApplyScale')?.addEventListener('click', () => {
        const current = getTargetBounds();
        if (!current || current.w <= 0 || current.h <= 0) return;
        let targetW = Math.max(1, numericPanelValue('gpScaleWidth', current.w));
        let targetH = Math.max(1, numericPanelValue('gpScaleHeight', current.h));
        if (panel.querySelector('#gpScaleKeep')?.checked) {
          const s = targetW / current.w;
          targetH = current.h * s;
          const hInput = panel.querySelector('#gpScaleHeight');
          if (hInput) hInput.value = Math.round(targetH);
        }
        const pivot = anchorPoint(current, panel.querySelector('#gpTransformAnchor')?.value || 'center');
        saveTargetStates();
        scaleSnapshotSet(makeTargetSnapshotSet(), targetW / current.w, targetH / current.h, pivot, false);
        pivotPoint = { ...pivot };
        syncTransformPanelValues(panel);
        toast('Size applied.');
      });

      panel.querySelector('#gpApplyRotate')?.addEventListener('click', () => {
        const current = getTargetBounds();
        if (!current) return;
        const angle = numericPanelValue('gpRotateAngle', 0) * Math.PI / 180;
        const pivot = anchorPoint(current, panel.querySelector('#gpTransformAnchor')?.value || 'center');
        saveTargetStates();
        rotateSnapshotSet(makeTargetSnapshotSet(), angle, pivot, false);
        pivotPoint = { ...pivot };
        toast('Rotation applied.');
      });

      panel.querySelector('#gpApplyRotateClone')?.addEventListener('click', () => {
        const current = getTargetBounds();
        if (!current) return;
        const count = Math.max(0, Math.round(numericPanelValue('gpRotateCloneCount', 0)));
        const angle = numericPanelValue('gpRotateAngle', 0) * Math.PI / 180;
        if (!count || !angle) return;
        const pivot = anchorPoint(current, panel.querySelector('#gpTransformAnchor')?.value || 'center');
        saveTargetStates();
        const snap = makeTargetSnapshotSet();
        for (let i = 1; i <= count; i++) rotateSnapshotSet(snap, angle * i, pivot, true);
        pivotPoint = { ...pivot };
        toast('Radial cloning applied.');
      });

      drawSelectionOverlay();
    }

    function getLayerBounds(layer) {
      if (!layer || !layer.canvas.width || !layer.canvas.height) return null;
      const w = layer.canvas.width;
      const h = layer.canvas.height;
      const data = layer.context.getImageData(0, 0, w, h).data;
      let minX = w, minY = h, maxX = -1, maxY = -1;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] > 8) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < minX || maxY < minY) return null;
      const off = layerOffset(layer);
      return { x: minX - off.x, y: minY - off.y, w: maxX - minX + 1, h: maxY - minY + 1, x2: maxX - off.x, y2: maxY - off.y, cx: (minX + maxX) / 2 - off.x, cy: (minY + maxY) / 2 - off.y };
    }

    function ensurePivotPoint(bounds = null) {
      const b = bounds || getTargetBounds();
      if (!b) {
        pivotPoint = pivotPoint || { x: artCanvas.width / 2, y: artCanvas.height / 2 };
        return pivotPoint;
      }
      if (!pivotPoint || pivotPoint.x < 0 || pivotPoint.y < 0 || pivotPoint.x > artCanvas.width || pivotPoint.y > artCanvas.height) {
        pivotPoint = { x: b.cx, y: b.cy };
      }
      return pivotPoint;
    }

    function handleRadius() {
      return Math.max(7, 11 / Math.max(zoom, 0.2));
    }

    function cornerPoint(bounds, corner) {
      if (!bounds) return null;
      const map = {
        topLeft: { x: bounds.x, y: bounds.y },
        topRight: { x: bounds.x2, y: bounds.y },
        bottomRight: { x: bounds.x2, y: bounds.y2 },
        bottomLeft: { x: bounds.x, y: bounds.y2 }
      };
      return map[corner] || null;
    }

    function oppositeCorner(corner) {
      const map = {
        topLeft: 'bottomRight',
        topRight: 'bottomLeft',
        bottomRight: 'topLeft',
        bottomLeft: 'topRight'
      };
      return map[corner] || 'topLeft';
    }

    function getHandlePoints(bounds, options = {}) {
      if (!bounds) return [];
      const includeCorners = options.includeCorners !== false;
      const handles = [];
      if (includeCorners) {
        handles.push(
          { type: 'corner', corner: 'topLeft', x: bounds.x, y: bounds.y },
          { type: 'corner', corner: 'topRight', x: bounds.x2, y: bounds.y },
          { type: 'corner', corner: 'bottomRight', x: bounds.x2, y: bounds.y2 },
          { type: 'corner', corner: 'bottomLeft', x: bounds.x, y: bounds.y2 }
        );
      }
      return handles;
    }

    function pointDistance(a, b) {
      return Math.hypot(a.x - b.x, a.y - b.y);
    }

    function hitTestSelection(point, mode = activeTool) {
      const bounds = getTargetBounds();
      if (!bounds) return { type: 'none', bounds: null };
      const radius = handleRadius() * 1.9;
      if (mode === 'scale') {
        for (const h of getHandlePoints(bounds, { includeCorners: true }).reverse()) {
          if (pointDistance(point, h) <= radius) return { type: 'corner', corner: h.corner, bounds };
        }
      }
      if (point.x >= bounds.x && point.x <= bounds.x2 && point.y >= bounds.y && point.y <= bounds.y2) return { type: 'inside', bounds };
      return { type: 'none', bounds };
    }

    function layerHasAlphaNear(layer, x, y) {
      const radius = Math.max(3, Math.round(7 / Math.max(zoom, 0.5)));
      const startX = Math.max(0, Math.floor(x - radius));
      const startY = Math.max(0, Math.floor(y - radius));
      const endX = Math.min(layer.canvas.width - 1, Math.ceil(x + radius));
      const endY = Math.min(layer.canvas.height - 1, Math.ceil(y + radius));
      const w = endX - startX + 1;
      const h = endY - startY + 1;
      if (w <= 0 || h <= 0) return false;
      const data = layer.context.getImageData(startX, startY, w, h).data;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 8) return true;
      return false;
    }

    function selectLayerAtPoint(x, y) {
      for (let i = layers.length - 1; i >= 0; i--) {
        const layer = layers[i];
        if (!layer.visible) continue;
        if (x < 0 || y < 0 || x >= layer.canvas.width || y >= layer.canvas.height) continue;
        if (layerHasAlphaNear(layer, x, y)) {
          selectLayer(i);
          ensurePivotPoint(getLayerBounds(layer));
          drawSelectionOverlay();
          toast(`Selected layer: ${layer.name}`);
          return true;
        }
      }
      return false;
    }

    function drawReferenceMarker(point) {
      if (!point) return;
      const r = handleRadius();
      previewCtx.save();
      previewCtx.lineWidth = Math.max(1, 1.5 / Math.max(zoom, 0.2));
      previewCtx.strokeStyle = '#fff7ed';
      previewCtx.fillStyle = 'rgba(250,204,21,.9)';
      previewCtx.beginPath();
      previewCtx.arc(point.x, point.y, r * 1.18, 0, Math.PI * 2);
      previewCtx.fill();
      previewCtx.stroke();
      previewCtx.beginPath();
      previewCtx.moveTo(point.x - r * 2.2, point.y);
      previewCtx.lineTo(point.x + r * 2.2, point.y);
      previewCtx.moveTo(point.x, point.y - r * 2.2);
      previewCtx.lineTo(point.x, point.y + r * 2.2);
      previewCtx.stroke();
      previewCtx.restore();
    }

    function drawSelectionOverlay() {
      if (drawing || gradientDrawing) return;
      const shouldDrawBounds = isTransformTool(activeTool) || transformPanelMode;
      const shouldDrawLasso = hasClosedSelection() || lassoDrawing;
      if (!shouldDrawBounds && !shouldDrawLasso) return;
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);

      if (shouldDrawLasso) drawLassoOverlay();

      const bounds = selectionBoundsCache || (shouldDrawBounds ? getTargetBounds() : null);
      if (!bounds || !shouldDrawBounds) return;
      const r = handleRadius();
      previewCtx.save();
      previewCtx.lineWidth = Math.max(1, 1.5 / Math.max(zoom, 0.2));
      previewCtx.strokeStyle = hasClosedSelection() ? 'rgba(250, 204, 21, .95)' : 'rgba(125, 211, 252, .95)';
      previewCtx.setLineDash([Math.max(6, 8 / zoom), Math.max(4, 5 / zoom)]);
      previewCtx.strokeRect(bounds.x, bounds.y, Math.max(1, bounds.w), Math.max(1, bounds.h));
      previewCtx.setLineDash([]);
      if (activeTool === 'scale') {
        for (const h of getHandlePoints(bounds, { includeCorners: true })) {
          previewCtx.beginPath();
          previewCtx.fillStyle = '#0ea5e9';
          previewCtx.strokeStyle = '#e0f2fe';
          previewCtx.rect(h.x - r, h.y - r, r * 2, r * 2);
          previewCtx.fill();
          previewCtx.stroke();
        }
      }
      previewCtx.restore();

      if (transformPanelMode && transformPanelAnchor) {
        const marker = anchorPoint(bounds, transformPanelAnchor.anchor || 'center');
        drawReferenceMarker(marker);
      }
    }

    function startLayerTransform(mode, event, hitType = null) {
      const targets = targetLayers();
      if (!targets.length) {
        toast('Select a layer in the Layers panel.');
        return false;
      }
      const point = snapPoint(pointerToCanvas(event));
      saveTargetStates();
      isTransformingLayer = true;
      transformMode = mode;
      activeTransformHandle = hitType || mode;
      transformSnapshotSet = makeTargetSnapshotSet();
      transformSnapshotCanvas = transformSnapshotSet[0]?.canvas || null;
      transformStartSelection = hasClosedSelection() ? cloneSelectionSnapshot() : null;
      selectionBoundsCache = getTargetBounds();
      transformStartBounds = selectionBoundsCache ? { ...selectionBoundsCache } : null;
      transformStartPoint = point;
      transformStartPivot = { x: selectionBoundsCache?.cx ?? artCanvas.width / 2, y: selectionBoundsCache?.cy ?? artCanvas.height / 2 };
      if (mode === 'scale' && selectionBoundsCache) {
        const handle = hitType || 'bottomRight';
        const startCorner = cornerPoint(selectionBoundsCache, handle) || point;
        const pivotCorner = cornerPoint(selectionBoundsCache, oppositeCorner(handle));
        transformStartPoint = { ...startCorner };
        transformStartPivot = { ...(pivotCorner || transformStartPivot) };
      } else if (mode === 'rotate') {
        transformStartPivot = { x: selectionBoundsCache?.cx ?? artCanvas.width / 2, y: selectionBoundsCache?.cy ?? artCanvas.height / 2 };
      }
      transformCurrentDx = 0;
      transformCurrentDy = 0;
      transformCurrentAngle = 0;
      transformCurrentScaleX = 1;
      transformCurrentScaleY = 1;
      transformStartAngle = Math.atan2(point.y - transformStartPivot.y, point.x - transformStartPivot.x);
      updateCanvasCursor();
      return true;
    }

    function updateLayerTransform(event) {
      if (!isTransformingLayer) return;
      let point = snapPoint(pointerToCanvas(event));
      if (!transformSnapshotSet || !transformSnapshotSet.length) return;
      if (transformMode === 'move') {
        let dx = point.x - transformStartPoint.x;
        let dy = point.y - transformStartPoint.y;
        if (isGridSnapEnabled()) {
          const size = gridSize();
          dx = Math.round(dx / size) * size;
          dy = Math.round(dy / size) * size;
        }
        transformCurrentDx = dx;
        transformCurrentDy = dy;
        translateSnapshotSet(transformSnapshotSet, dx, dy, false);
        if (transformStartBounds) selectionBoundsCache = { ...transformStartBounds, x: transformStartBounds.x + dx, y: transformStartBounds.y + dy, x2: transformStartBounds.x2 + dx, y2: transformStartBounds.y2 + dy, cx: transformStartBounds.cx + dx, cy: transformStartBounds.cy + dy };
      } else if (transformMode === 'rotate') {
        const angle = Math.atan2(point.y - transformStartPivot.y, point.x - transformStartPivot.x) - transformStartAngle;
        transformCurrentAngle = angle;
        rotateSnapshotSet(transformSnapshotSet, angle, transformStartPivot, false);
      } else if (transformMode === 'scale') {
        const denX = transformStartPoint.x - transformStartPivot.x;
        const denY = transformStartPoint.y - transformStartPivot.y;
        let scaleX = Math.abs(denX) < 0.0001 ? 1 : (point.x - transformStartPivot.x) / denX;
        let scaleY = Math.abs(denY) < 0.0001 ? 1 : (point.y - transformStartPivot.y) / denY;
        if (!Number.isFinite(scaleX)) scaleX = 1;
        if (!Number.isFinite(scaleY)) scaleY = 1;
        if (event.shiftKey) {
          const s = Math.max(Math.abs(scaleX), Math.abs(scaleY), 0.01);
          scaleX = Math.sign(scaleX || 1) * s;
          scaleY = Math.sign(scaleY || 1) * s;
        }
        scaleX = clamp(scaleX, -80, 80);
        scaleY = clamp(scaleY, -80, 80);
        transformCurrentScaleX = scaleX;
        transformCurrentScaleY = scaleY;
        scaleSnapshotSet(transformSnapshotSet, scaleX, scaleY, transformStartPivot, false);
      }
      if (transformStartSelection) {
        if (transformMode === 'move') applySelectionSnapshotTransform(transformStartSelection, 'move', { dx: transformCurrentDx, dy: transformCurrentDy });
        else if (transformMode === 'rotate') applySelectionSnapshotTransform(transformStartSelection, 'rotate', { angle: transformCurrentAngle, pivot: transformStartPivot });
        else if (transformMode === 'scale') applySelectionSnapshotTransform(transformStartSelection, 'scale', { scaleX: transformCurrentScaleX, scaleY: transformCurrentScaleY, pivot: transformStartPivot });
      }
      scheduleComposite();
      drawSelectionOverlay();
    }

    function endLayerTransform() {
      if (!isTransformingLayer) return;
      if (transformStartSelection) {
        if (transformMode === 'move' && (transformCurrentDx || transformCurrentDy)) applySelectionSnapshotTransform(transformStartSelection, 'move', { dx: transformCurrentDx, dy: transformCurrentDy });
        else if (transformMode === 'rotate' && transformCurrentAngle) applySelectionSnapshotTransform(transformStartSelection, 'rotate', { angle: transformCurrentAngle, pivot: transformStartPivot });
        else if (transformMode === 'scale' && (transformCurrentScaleX !== 1 || transformCurrentScaleY !== 1)) applySelectionSnapshotTransform(transformStartSelection, 'scale', { scaleX: transformCurrentScaleX, scaleY: transformCurrentScaleY, pivot: transformStartPivot });
      }
      isTransformingLayer = false;
      transformMode = null;
      transformSnapshotCanvas = null;
      transformSnapshotSet = null;
      transformStartPoint = null;
      transformStartPivot = null;
      activeTransformHandle = null;
      selectionBoundsCache = null;
      transformStartBounds = null;
      transformCurrentDx = 0;
      transformCurrentDy = 0;
      transformCurrentAngle = 0;
      transformCurrentScaleX = 1;
      transformCurrentScaleY = 1;
      transformStartSelection = null;
      updateCanvasCursor();
      scheduleComposite();
      drawSelectionOverlay();
    }

function getControlValue(p) {
      return parseFloat(ctr[p]?.value || 0);
    }

    function getRandomRange(p) {
      const range = ctr[p];
      const minInput = ctr[`${p}MinRandom`];
      const maxInput = ctr[`${p}MaxRandom`];
      if (!range || !minInput || !maxInput) return [0, 1];
      const absMin = parseFloat(range.min);
      const absMax = parseFloat(range.max);
      let min = parseFloat(minInput.value);
      let max = parseFloat(maxInput.value);
      if (!Number.isFinite(min)) min = absMin;
      if (!Number.isFinite(max)) max = PARAMS[p]?.fallbackRandomMax ?? absMax;
      min = clamp(min, absMin, absMax);
      max = clamp(max, absMin, absMax);
      if (min > max) [min, max] = [max, min];
      return [min, max];
    }

    function randVal(p) {
      const [min, max] = getRandomRange(p);
      const step = parseFloat(ctr[p]?.step || '1');
      const decimals = PARAMS[p]?.decimals || 0;
      if (min === max) return min;
      let v = Math.random() * (max - min) + min;
      if (step > 0) v = Math.round(v / step) * step;
      return parseFloat(v.toFixed(decimals));
    }

    function previewVal(p) {
      if (!randEnabled[p]) return getControlValue(p);
      const [min, max] = getRandomRange(p);
      return (min + max) / 2;
    }

    function currentStampOptions(preview = false, pressure = 1.0) {
      const getter = preview ? previewVal : (p) => randEnabled[p] ? randVal(p) : getControlValue(p);
      const shapeType = ctr.shapeType.value;
      const usePressureSize = Boolean(document.getElementById('penPressureSize')?.checked);
      const usePressureOpacity = Boolean(document.getElementById('penPressureOpacity')?.checked);
      const pressureFactor = isPen && !preview ? clamp(Number(pressure) || 1.0, 0.01, 1.0) : 1.0;

      const baseShapeSize = Math.max(1, getter('shapeSize'));
      const shapeSize = usePressureSize ? Math.max(1, baseShapeSize * pressureFactor) : baseShapeSize;
      let shapeWidth = shapeSize;
      let shapeHeight = shapeSize;
      let shapeStyle = 'outline';

      if (shapeType === 'circle') {
        shapeStyle = ctr.circleDrawMode?.value || 'outline';
        const behavior = shapeBehaviorFor('circle');
        if (behavior === 'brush') {
          shapeWidth = shapeSize;
          shapeHeight = shapeSize;
        } else {
          const sizeScale = usePressureSize ? pressureFactor : 1.0;
          const baseWidth = numberFromInput(ctr.circleToolWidth, baseShapeSize);
          shapeWidth = Math.max(1, baseWidth * sizeScale);
          const baseHeight = ctr.circlePerfect?.checked ? baseWidth : numberFromInput(ctr.circleToolHeight, baseShapeSize);
          shapeHeight = Math.max(1, baseHeight * sizeScale);
        }
      } else if (shapeType === 'rectangle') {
        shapeStyle = ctr.rectangleDrawMode?.value || 'outline';
        const behavior = shapeBehaviorFor('rectangle');
        if (behavior === 'brush') {
          shapeWidth = shapeSize;
          shapeHeight = shapeSize;
        } else {
          const sizeScale = usePressureSize ? pressureFactor : 1.0;
          shapeWidth = Math.max(1, numberFromInput(ctr.rectangleToolWidth, baseShapeSize) * sizeScale);
          shapeHeight = Math.max(1, numberFromInput(ctr.rectangleToolHeight, baseShapeSize) * sizeScale);
        }
      }

      const fillShape = (shapeType === 'circle' || shapeType === 'rectangle') && shapeStyle === 'fill';
      const baseOpacity = clamp(getter('opacity'), 0, 1);
      const opacity = usePressureOpacity ? clamp(baseOpacity * pressureFactor, 0, 1) : baseOpacity;

      return {
        rotate: getter('rotate') * Math.PI / 180,
        opacity,
        branches: Math.max(1, Math.round(getter('branches'))),
        offset: getter('offset'),
        lineWidth: shapeType === 'text' || shapeType === 'importedImage' || fillShape ? 0 : Math.max(1, getter('lineWidth')),
        shapeSize,
        shapeWidth,
        shapeHeight,
        shapeStyle,
        step: Math.max(1, getter('step')),
        smoothing: Math.max(0, Math.min(95, getter('smoothing'))),
        shapeType,
        preview
      };
    }

    function chooseColor(preview = false) {
      const fixed = normalizeHex(ctr.fixedColor.value, '#ffffff');
      const mode = ctr.colorMode.value;
      if (preview) {
        if (mode === 'fixed') return fixed;
        if (mode === 'paletteRandom') return userPalette.find(Boolean) || fixed;
        return 'rgba(255,255,255,.42)';
      }
      if (mode === 'fixed') return fixed;
      if (mode === 'random') return `hsla(${Math.floor(Math.random() * 360)}, 96%, 67%, .92)`;
      if (mode === 'hsl') {
        hslHue = (hslHue + 11) % 360;
        return `hsla(${hslHue}, 96%, 66%, .92)`;
      }
      if (mode === 'paletteRandom') {
        const colors = userPalette.filter(Boolean);
        if (colors.length < 2) {
          toast('Add at least 2 colors to the palette for palette random mode.');
          ctr.colorMode.value = 'fixed';
          return fixed;
        }
        return colors[Math.floor(Math.random() * colors.length)];
      }
      return fixed;
    }

    function createLayer(name = `Layer ${nextLayerId}`) {
      const canvas = document.createElement('canvas');
      canvas.width = workspaceWidth();
      canvas.height = workspaceHeight();
      const context = canvas.getContext('2d', { willReadFrequently: true });
      return {
        id: nextLayerId++,
        name,
        canvas,
        context,
        visible: true,
        opacity: 1,
        blendMode: 'source-over',
        history: [],
        redoStack: [],
        offsetX: layerOffsetXForSize(),
        offsetY: layerOffsetYForSize(),
        lockTransparency: false
      };
    }

    function addLayer(name) {
      const layer = createLayer(name);
      if (!layers.length || activeLayerIndex < 0) {
        layers.push(layer);
        selectLayer(layers.length - 1);
      } else {
        insertLayerAboveActive(layer);
      }
      renderLayerList();
      scheduleComposite();
    }

    function selectLayer(index) {
      if (index >= 0 && index < layers.length) {
        activeGroupId = null;
        activeLayerIndex = index;
        selectionBoundsCache = null;
        renderLayerList();
        updateStatus();
        pivotPoint = null;
        if (isTransformTool(activeTool) || transformPanelMode || hasClosedSelection()) drawSelectionOverlay();
      }
    }

    
    function activeLayer() {
      return layers[activeLayerIndex] || null;
    }

    function layerById(id) {
      return layers.find((layer) => String(layer.id) === String(id)) || null;
    }

    function layerIndexById(id) {
      return layers.findIndex((layer) => String(layer.id) === String(id));
    }

    function activeGroup() { return null; }

    function setActiveGroup(groupId) { activeGroupId = null; }

    function toggleLayerChecked(layerId, checked) {
      const key = String(layerId);
      if (checked) selectedLayerIds.add(key);
      else selectedLayerIds.delete(key);
      renderLayerList();
    }

    function createLayerGroupFromSelection() { toast('Layer groups were removed in V3.1.2.'); }

    function ungroupActiveGroup() { toast('Layer groups were removed in V3.1.2.'); }

    function renameGroup(groupId) { return; }

    function cleanupGroups() {
      layerGroups = [];
      activeGroupId = null;
    }

    function snapshotDocumentState() {
      return {
        layers: layers.map((layer) => ({
          id: layer.id,
          name: layer.name,
          visible: layer.visible,
          opacity: layer.opacity,
          blendMode: layer.blendMode,
          offsetX: layer.offsetX || 0,
          offsetY: layer.offsetY || 0,
          lockTransparency: Boolean(layer.lockTransparency),
          png: createViewportCanvasFromLayer(layer).toDataURL('image/png')
        })),
        layerGroups: [],
        activeLayerIndex,
        activeGroupId,
        selectedLayerIds: [...selectedLayerIds],
        pivotPoint: pivotPoint ? { ...pivotPoint } : null,
      };
    }

    async function drawVisibleDataURLIntoLayer(layer, dataURL) {
      layer.context.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
      if (!dataURL) return;
      const img = await loadImage(dataURL);
      layer.context.drawImage(img, layer.offsetX || 0, layer.offsetY || 0);
    }

    async function restoreDocumentState(state) {
      if (!state || !Array.isArray(state.layers)) return;
      const prevSelection = new Set(state.selectedLayerIds || []);
      const restored = [];
      let maxId = 0;
      for (const layerState of state.layers) {
        const layer = createLayer(layerState.name || `Layer ${restored.length + 1}`);
        layer.id = layerState.id ?? layer.id;
        maxId = Math.max(maxId, layer.id);
        layer.visible = layerState.visible !== false;
        layer.opacity = Number.isFinite(layerState.opacity) ? layerState.opacity : 1;
        layer.blendMode = layerState.blendMode || 'source-over';
        layer.lockTransparency = Boolean(layerState.lockTransparency || layerState.lockAlpha || layerState.alphaLocked);
        layer.offsetX = Number.isFinite(layerState.offsetX) ? layerState.offsetX : layerOffsetXForSize();
        layer.offsetY = Number.isFinite(layerState.offsetY) ? layerState.offsetY : layerOffsetYForSize();
        await drawVisibleDataURLIntoLayer(layer, layerState.png || null);
        restored.push(layer);
      }
      layers = restored.length ? restored : [createLayer('Layer 1')];
      nextLayerId = Math.max(maxId + 1, nextLayerId);
      layerGroups = [];
      activeLayerIndex = clamp(state.activeLayerIndex ?? layers.length - 1, 0, layers.length - 1);
      activeGroupId = null;
      selectedLayerIds = prevSelection;
      pivotPoint = state.pivotPoint || null;
      cleanupGroups(false);
      renderLayerList();
      scheduleComposite();
      drawSelectionOverlay();
    }

    function pushHistoryState() {
      try {
        const state = snapshotDocumentState();
        historyStack.push(state);
        trimHistoryStacks();
        redoHistoryStack = [];
      } catch (error) {
        console.warn(error);
        toast('History was not saved.');
      }
    }

    function saveLayerStateFor(layer) { pushHistoryState(); }

    function saveTargetStates() { pushHistoryState(); }

    function saveLayerState() { pushHistoryState(); }

    async function undo() {
      if (!historyStack.length) return;
      try {
        redoHistoryStack.push(snapshotDocumentState());
        trimHistoryStacks();
        const previous = historyStack.pop();
        await restoreDocumentState(previous);
      } catch (error) {
        console.error(error);
      }
    }

    async function redo() {
      if (!redoHistoryStack.length) return;
      try {
        historyStack.push(snapshotDocumentState());
        trimHistoryStacks();
        const next = redoHistoryStack.pop();
        await restoreDocumentState(next);
      } catch (error) {
        console.error(error);
      }
    }

    function compositeLayers() {

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, artCanvas.width, artCanvas.height);
      layers.forEach((layer) => {
        if (!layer.visible) return;
        ctx.save();
        ctx.globalAlpha = layer.opacity;
        ctx.globalCompositeOperation = layer.blendMode || 'source-over';
        ctx.drawImage(layer.canvas, -(layer.offsetX || 0), -(layer.offsetY || 0));
        ctx.restore();
      });
    }

    function scheduleComposite() {
      if (composePending) return;
      composePending = true;
      requestAnimationFrame(() => {
        composePending = false;
        compositeLayers();
      });
    }


    function blendLabel(value) {
      const option = ctr.activeLayerBlendMode?.querySelector(`option[value="${CSS.escape(value)}"]`);
      return option ? option.textContent : value;
    }

    function toggleLayerMute(layer) {
      if (!layer) return;

      const layerId = String(layer.id);

      if (soloLayerState && String(soloLayerState.layerId) === layerId) {
        const previous = soloLayerState.visibility || {};
        layers.forEach((item) => {
          const key = String(item.id);
          item.visible = Object.prototype.hasOwnProperty.call(previous, key) ? Boolean(previous[key]) : true;
        });
        soloLayerState = null;
        toast('Layer mute disabled.');
      } else {
        soloLayerState = {
          layerId,
          visibility: Object.fromEntries(layers.map((item) => [String(item.id), Boolean(item.visible)]))
        };
        layers.forEach((item) => {
          item.visible = String(item.id) === layerId;
        });
        toast(`Only ${layer.name} is visible.`);
      }

      renderLayerList();
      scheduleComposite();
    }

    function renderOneLayerItem(layer, index) {
      const li = document.createElement('li');
      li.className = `layer-item${index === activeLayerIndex ? ' active' : ''}`;
      li.dataset.index = index;
      li.dataset.layerId = layer.id;
      li.draggable = true;

      const check = document.createElement('input');
      check.type = 'checkbox';
      check.className = 'layer-check';
      check.checked = selectedLayerIds.has(String(layer.id));
      check.title = 'Check for multi-layer transform or merge';
      check.addEventListener('click', (event) => { event.stopPropagation(); toggleLayerChecked(layer.id, check.checked); });

      const vis = document.createElement('button');
      vis.type = 'button';
      vis.className = 'layer-eye';
      vis.textContent = layer.visible ? '👁' : '◌';
      vis.title = layer.visible ? 'Hide layer' : 'Show layer';
      vis.addEventListener('click', (event) => {
        event.stopPropagation();
        layer.visible = !layer.visible;
        renderLayerList();
        scheduleComposite();
      });

      const mute = document.createElement('button');
      mute.type = 'button';
      mute.className = `layer-mute${soloLayerState && String(soloLayerState.layerId) === String(layer.id) ? ' active' : ''}`;
      mute.textContent = soloLayerState && String(soloLayerState.layerId) === String(layer.id) ? 'S' : 'M';
      mute.title = soloLayerState && String(soloLayerState.layerId) === String(layer.id)
        ? 'Restore previous layer visibility'
        : 'Mute other layers';
      mute.addEventListener('click', (event) => {
        event.stopPropagation();
        toggleLayerMute(layer);
      });

      const alphaLock = document.createElement('button');
      alphaLock.type = 'button';
      alphaLock.className = `layer-alpha-lock${layer.lockTransparency ? ' locked' : ''}`;
      alphaLock.textContent = 'α';
      alphaLock.title = layer.lockTransparency ? 'Unlock layer transparency' : 'Lock layer transparency';
      alphaLock.addEventListener('click', (event) => {
        event.stopPropagation();
        layer.lockTransparency = !layer.lockTransparency;
        renderLayerList();
        toast(layer.lockTransparency ? 'Layer transparency locked.' : 'Layer transparency unlocked.');
      });

      const nameWrap = document.createElement('div');
      const name = document.createElement('div');
      name.className = 'layer-name';
      name.textContent = layer.name;
      name.title = 'Double-click to rename';
      const meta = document.createElement('div');
      meta.className = 'layer-meta';
      meta.textContent = `${Math.round(layer.opacity * 100)}% · ${blendLabel(layer.blendMode)}${layer.lockTransparency ? ' · α locked' : ''}`;
      nameWrap.append(name, meta);
      name.addEventListener('dblclick', (event) => { event.stopPropagation(); renameLayer(index); });

      const indexPill = document.createElement('span');
      indexPill.className = 'layer-meta';
      indexPill.textContent = `#${index + 1}`;

      li.append(check, vis, mute, alphaLock, nameWrap, indexPill);
      li.addEventListener('click', () => { activeGroupId = null; selectLayer(index); });
      li.addEventListener('dragstart', (event) => {
        draggedLayerId = layer.id;
        event.dataTransfer?.setData('text/plain', String(layer.id));
      });
      li.addEventListener('dragover', (event) => { event.preventDefault(); li.classList.add('drag-over'); });
      li.addEventListener('dragleave', () => li.classList.remove('drag-over'));
      li.addEventListener('drop', (event) => {
        event.preventDefault();
        li.classList.remove('drag-over');
        const dropped = draggedLayerId || event.dataTransfer?.getData('text/plain');
        reorderLayerById(dropped, layer.id);
        draggedLayerId = null;
      });
      return li;
    }

    function reconcileSoloLayerState() {
      if (!soloLayerState) return;
      const activeSoloExists = layers.some((item) => String(item.id) === String(soloLayerState.layerId));
      if (activeSoloExists) return;
      const previous = soloLayerState.visibility || {};
      layers.forEach((item) => {
        const key = String(item.id);
        if (Object.prototype.hasOwnProperty.call(previous, key)) item.visible = Boolean(previous[key]);
      });
      soloLayerState = null;
    }

    function renderLayerList() {
      if (!ctr.layerList) return;
      reconcileSoloLayerState();
      cleanupGroups();
      ctr.layerList.innerHTML = '';
      [...layers].reverse().forEach((layer, reverseIndex) => {
        const index = layers.length - 1 - reverseIndex;
        ctr.layerList.appendChild(renderOneLayerItem(layer, index));
      });
      if (ctr.duplicateLayerButton) ctr.duplicateLayerButton.disabled = activeLayerIndex < 0;
      if (ctr.deleteLayerButton) ctr.deleteLayerButton.disabled = layers.length <= 1 || activeLayerIndex < 0;
      if (ctr.moveLayerUpButton) ctr.moveLayerUpButton.disabled = activeLayerIndex >= layers.length - 1 || activeLayerIndex < 0;
      if (ctr.moveLayerDownButton) ctr.moveLayerDownButton.disabled = activeLayerIndex <= 0 || activeLayerIndex < 0;
      if (ctr.mergeLayersButton) ctr.mergeLayersButton.disabled = selectedLayerIds.size < 2;
      updateStatus();
    }

    function renameLayer(index) {
      const layer = layers[index];
      if (!layer) return;
      const next = prompt('Layer name:', layer.name);
      if (next && next.trim()) {
        layer.name = next.trim();
        renderLayerList();
        updateStatus();
      }
    }

    function deleteSelectedLayer() {
      if (layers.length <= 1) {
        toast('Cannot delete the last layer.');
        return;
      }
      if (activeLayerIndex < 0) return;
      const removed = layers.splice(activeLayerIndex, 1)[0];
      if (removed) selectedLayerIds.delete(String(removed.id));
      cleanupGroups(false);
      activeLayerIndex = clamp(activeLayerIndex, 0, layers.length - 1);
      activeGroupId = null;
      pivotPoint = null;
      renderLayerList();
      scheduleComposite();
      drawSelectionOverlay();
    }

    function moveLayer(direction) {
      if (activeLayerIndex < 0) return;
      const target = direction === 'up' ? activeLayerIndex + 1 : activeLayerIndex - 1;
      if (target < 0 || target >= layers.length) return;
      [layers[activeLayerIndex], layers[target]] = [layers[target], layers[activeLayerIndex]];
      activeLayerIndex = target;
      renderLayerList();
      scheduleComposite();
    }

    function mergeCheckedLayers() {
      let ids = [...selectedLayerIds];
      if (ids.length < 2) {
        toast('Check at least two layers to merge.');
        return;
      }
      const selected = layers.filter((layer) => ids.includes(String(layer.id)));
      if (selected.length < 2) return;
      pushHistoryState();
      const merged = createLayer(`Fusion ${new Date().toLocaleTimeString()}`);
      selected.forEach((layer) => {
        if (!layer.visible) return;
        merged.context.save();
        merged.context.globalAlpha = layer.opacity;
        merged.context.globalCompositeOperation = layer.blendMode || 'source-over';
        merged.context.drawImage(layer.canvas, 0, 0);
        merged.context.restore();
      });
      const insertIndex = layers.findIndex((layer) => String(layer.id) === ids[0]);
      layers = layers.filter((layer) => !ids.includes(String(layer.id)));
      layers.splice(Math.max(0, insertIndex), 0, merged);
      selectedLayerIds = new Set([String(merged.id)]);
      activeLayerIndex = layerIndexById(merged.id);
      cleanupGroups(false);
      renderLayerList();
      scheduleComposite();
      toast('Layers merged.');
    }


    function insertLayerAboveActive(layer) {
      const baseIndex = activeLayerIndex >= 0 ? activeLayerIndex : layers.length - 1;
      const insertIndex = clamp(baseIndex + 1, 0, layers.length);
      layers.splice(insertIndex, 0, layer);
      selectLayer(insertIndex);
      renderLayerList();
      scheduleComposite();
      return layer;
    }

    function duplicateActiveLayer() {
      const source = activeLayer();
      if (!source) {
        toast('Select a layer first.');
        return;
      }
      pushHistoryState();
      const copy = createLayer(`${source.name} copy`);
      copy.visible = source.visible;
      copy.opacity = source.opacity;
      copy.blendMode = source.blendMode || 'source-over';
      copy.context.drawImage(source.canvas, 0, 0);
      insertLayerAboveActive(copy);
      toast('Layer duplicated.');
    }

    function hasClosedSelection() {
      return Boolean(activeSelection?.closed && activeSelection.mask && (activeSelection.points?.length >= 3 || activeSelection.bounds));
    }

    function selectionPointBounds(points) {
      if (!points?.length) return null;
      const minX = Math.max(0, Math.floor(Math.min(...points.map((p) => p.x))));
      const minY = Math.max(0, Math.floor(Math.min(...points.map((p) => p.y))));
      const maxX = Math.min(artCanvas.width - 1, Math.ceil(Math.max(...points.map((p) => p.x))));
      const maxY = Math.min(artCanvas.height - 1, Math.ceil(Math.max(...points.map((p) => p.y))));
      if (maxX < minX || maxY < minY) return null;
      return { x: minX, y: minY, x2: maxX, y2: maxY, w: maxX - minX + 1, h: maxY - minY + 1, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
    }

    function createSelectionMask(points) {
      const mask = document.createElement('canvas');
      mask.width = artCanvas.width;
      mask.height = artCanvas.height;
      const mctx = mask.getContext('2d', { willReadFrequently: true });
      if (points.length >= 3) {
        mctx.beginPath();
        mctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) mctx.lineTo(points[i].x, points[i].y);
        mctx.closePath();
        mctx.fillStyle = '#fff';
        mctx.fill();
      }
      return mask;
    }


    function cloneCanvas(source) {
      if (!source) return null;
      const copy = document.createElement('canvas');
      copy.width = source.width;
      copy.height = source.height;
      copy.getContext('2d', { willReadFrequently: true }).drawImage(source, 0, 0);
      return copy;
    }


    function layerTransparencyLocked(layer = activeLayer()) {
      return Boolean(layer?.lockTransparency || layer?.lockAlpha || layer?.alphaLocked);
    }

    function beginAlphaLockedEdit(layer = activeLayer()) {
      activeAlphaLockSnapshot = layerTransparencyLocked(layer) ? cloneCanvas(layer.canvas) : null;
      return activeAlphaLockSnapshot;
    }

    function applyTransparencyLock(layer = activeLayer(), alphaSource = activeAlphaLockSnapshot) {
      if (!layerTransparencyLocked(layer) || !alphaSource || !layer?.canvas) return;
      const w = Math.min(layer.canvas.width, alphaSource.width);
      const h = Math.min(layer.canvas.height, alphaSource.height);
      if (w <= 0 || h <= 0) return;
      try {
        const edited = layer.context.getImageData(0, 0, w, h);
        const original = alphaSource.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
        const data = edited.data;
        for (let i = 0; i < data.length; i += 4) {
          const alpha = original[i + 3];
          if (alpha <= 0) {
            data[i] = 0;
            data[i + 1] = 0;
            data[i + 2] = 0;
            data[i + 3] = 0;
          } else {
            data[i + 3] = alpha;
          }
        }
        layer.context.putImageData(edited, 0, 0);
      } catch (error) {
        console.warn('Transparency lock could not be applied.', error);
      }
    }

    function finalizeAlphaLockedEdit(layer = activeLayer()) {
      applyTransparencyLock(layer, activeAlphaLockSnapshot);
      activeAlphaLockSnapshot = null;
      scheduleComposite();
      drawSelectionOverlay();
    }

    function cloneSelectionSnapshot(selection = activeSelection) {
      if (!selection?.mask) return null;
      return {
        closed: true,
        points: (selection.points || []).map((p) => ({ x: p.x, y: p.y })),
        mask: cloneCanvas(selection.mask),
        bounds: selection.bounds ? { ...selection.bounds } : null,
      };
    }

    function applySelectionSnapshotTransform(snapshot, type, options = {}) {
      if (!snapshot?.mask) return;
      const mask = document.createElement('canvas');
      mask.width = artCanvas.width;
      mask.height = artCanvas.height;
      const mctx = mask.getContext('2d', { willReadFrequently: true });
      const pivot = options.pivot || { x: snapshot.bounds?.cx ?? artCanvas.width / 2, y: snapshot.bounds?.cy ?? artCanvas.height / 2 };
      mctx.save();
      if (type === 'move') {
        mctx.drawImage(snapshot.mask, Math.round(options.dx || 0), Math.round(options.dy || 0));
      } else {
        mctx.translate(pivot.x, pivot.y);
        if (type === 'rotate') mctx.rotate(options.angle || 0);
        if (type === 'scale') mctx.scale(options.scaleX || 1, options.scaleY || 1);
        mctx.drawImage(snapshot.mask, -pivot.x, -pivot.y);
      }
      mctx.restore();
      const transformPoint = (pt) => {
        if (type === 'move') return { x: pt.x + (options.dx || 0), y: pt.y + (options.dy || 0) };
        const x = pt.x - pivot.x;
        const y = pt.y - pivot.y;
        if (type === 'rotate') {
          const a = options.angle || 0;
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          return { x: pivot.x + x * ca - y * sa, y: pivot.y + x * sa + y * ca };
        }
        if (type === 'scale') return { x: pivot.x + x * (options.scaleX || 1), y: pivot.y + y * (options.scaleY || 1) };
        return { x: pt.x, y: pt.y };
      };
      activeSelection = {
        closed: true,
        points: (snapshot.points || []).map(transformPoint),
        mask,
        bounds: snapshot.bounds ? { ...snapshot.bounds } : null,
      };
      updateActiveSelectionFromMask(mask);
      if (activeSelection && !(snapshot.points || []).length) activeSelection.points = [];
    }

    function selectionContainsPoint(point) {
      if (!hasClosedSelection() || !point) return false;
      const x = Math.floor(point.x);
      const y = Math.floor(point.y);
      if (x < 0 || y < 0 || x >= artCanvas.width || y >= artCanvas.height) return false;
      try {
        const alpha = activeSelection.mask.getContext('2d', { willReadFrequently: true }).getImageData(x, y, 1, 1).data[3];
        return alpha > 8;
      } catch (error) {
        return false;
      }
    }


    function selectionOperationFromEvent(event) {
      // Selection combination shortcuts :
      // Alt + selection = add ; Ctrl/Cmd + selection = subtract.
      // Shift remains reserved for perfect shapes : circle/square.
      const getState = (key) => {
        try { return Boolean(event?.getModifierState?.(key)); }
        catch (error) { return false; }
      };
      const key = String(event?.key || '');
      const code = String(event?.code || '');
      const wantsSubtract = Boolean(
        event?.ctrlKey || event?.metaKey || ctrlDown || metaDown ||
        getState('Control') || getState('Meta') ||
        key === 'Control' || key === 'Meta' || code === 'ControlLeft' || code === 'ControlRight' || code === 'MetaLeft' || code === 'MetaRight'
      );
      const wantsAdd = Boolean(
        event?.altKey || altDown || getState('Alt') ||
        key === 'Alt' || key === 'AltGraph' || code === 'AltLeft' || code === 'AltRight'
      );
      if (wantsSubtract) return 'subtract';
      if (wantsAdd) return 'add';
      return 'replace';
    }

    function hasSelectionCombinationModifier(event) {
      return selectionOperationFromEvent(event) !== 'replace';
    }

    function operationToastLabel(operation) {
      if (operation === 'add') return 'Selection added.';
      if (operation === 'subtract') return 'Selection subtracted.';
      return 'Selection active.';
    }

    function selectionMaskFromRect(rect, type) {
      if (!rect || rect.w < 1 || rect.h < 1) return null;
      const mask = document.createElement('canvas');
      mask.width = artCanvas.width;
      mask.height = artCanvas.height;
      const mctx = mask.getContext('2d', { willReadFrequently: true });
      mctx.fillStyle = '#fff';
      if (type === 'ellipseSelect') {
        mctx.beginPath();
        mctx.ellipse(rect.x + rect.w / 2, rect.y + rect.h / 2, Math.max(0.5, rect.w / 2), Math.max(0.5, rect.h / 2), 0, 0, Math.PI * 2);
        mctx.fill();
      } else {
        mctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      }
      return mask;
    }

    function selectionPointsFromRect(rect, type) {
      if (!rect) return [];
      if (type === 'ellipseSelect') {
        const pts = [];
        const cx = rect.x + rect.w / 2;
        const cy = rect.y + rect.h / 2;
        const rx = rect.w / 2;
        const ry = rect.h / 2;
        const steps = 96;
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
        }
        return pts;
      }
      return [
        { x: rect.x, y: rect.y },
        { x: rect.x + rect.w, y: rect.y },
        { x: rect.x + rect.w, y: rect.y + rect.h },
        { x: rect.x, y: rect.y + rect.h }
      ];
    }

    function rectFromDrag(start, current, keepPerfect = false) {
      if (!start || !current) return null;
      let x2 = current.x;
      let y2 = current.y;
      if (keepPerfect) {
        const dx = current.x - start.x;
        const dy = current.y - start.y;
        const size = Math.max(Math.abs(dx), Math.abs(dy), 1);
        x2 = start.x + (dx < 0 ? -size : size);
        y2 = start.y + (dy < 0 ? -size : size);
      }
      const x = clamp(Math.min(start.x, x2), 0, artCanvas.width);
      const y = clamp(Math.min(start.y, y2), 0, artCanvas.height);
      const xMax = clamp(Math.max(start.x, x2), 0, artCanvas.width);
      const yMax = clamp(Math.max(start.y, y2), 0, artCanvas.height);
      return { x, y, w: Math.max(1, xMax - x), h: Math.max(1, yMax - y) };
    }

    function commitSelectionMask(mask, points = [], operation = 'replace', message = null) {
      if (!mask) return;
      const finalMask = document.createElement('canvas');
      finalMask.width = artCanvas.width;
      finalMask.height = artCanvas.height;
      const fctx = finalMask.getContext('2d', { willReadFrequently: true });
      if (operation === 'add' && hasClosedSelection()) {
        fctx.drawImage(activeSelection.mask, 0, 0);
        fctx.globalCompositeOperation = 'source-over';
        fctx.drawImage(mask, 0, 0);
      } else if (operation === 'subtract' && hasClosedSelection()) {
        fctx.drawImage(activeSelection.mask, 0, 0);
        fctx.globalCompositeOperation = 'destination-out';
        fctx.drawImage(mask, 0, 0);
        fctx.globalCompositeOperation = 'source-over';
      } else {
        fctx.drawImage(mask, 0, 0);
      }
      activeSelection = { closed: true, points: operation === 'replace' ? points : [], mask: finalMask, bounds: null };
      updateActiveSelectionFromMask(finalMask);
      if (activeSelection) activeSelection.points = (operation === 'replace' && points?.length) ? points : [];
      lassoDrawing = false;
      lassoPoints = [];
      lassoDeselectOnClick = false;
      shapeSelectionDrawing = false;
      shapeSelectionType = null;
      shapeSelectionStart = null;
      shapeSelectionCurrent = null;
      shapeSelectionDeselectOnClick = false;
      selectionBoundsCache = null;
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      drawSelectionOverlay();
      syncSelectionAnimation();
      toast(message || operationToastLabel(operation));
    }

    function drawSelectionShapePreview(event = null) {
      if (!shapeSelectionDrawing || !shapeSelectionStart || !shapeSelectionCurrent) return;
      const rect = rectFromDrag(shapeSelectionStart, shapeSelectionCurrent, Boolean(event?.shiftKey || shiftDown));
      if (!rect) return;
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      if (hasClosedSelection() && (shapeSelectionOperation === 'add' || shapeSelectionOperation === 'subtract')) {
        drawMaskOutline(activeSelection.mask, activeSelection.bounds || null);
      } else {
        drawLassoOverlay();
      }
      previewCtx.save();
      previewCtx.lineWidth = Math.max(1, 1.4 / Math.max(zoom, 0.2));
      previewCtx.setLineDash([Math.max(5, 6 / zoom), Math.max(4, 5 / zoom)]);
      previewCtx.strokeStyle = shapeSelectionOperation === 'subtract' ? 'rgba(248,113,113,.95)' : shapeSelectionOperation === 'add' ? 'rgba(34,197,94,.95)' : 'rgba(250,204,21,.95)';
      previewCtx.fillStyle = shapeSelectionOperation === 'subtract' ? 'rgba(248,113,113,.10)' : 'rgba(250,204,21,.10)';
      previewCtx.beginPath();
      if (shapeSelectionType === 'ellipseSelect') {
        previewCtx.ellipse(rect.x + rect.w / 2, rect.y + rect.h / 2, rect.w / 2, rect.h / 2, 0, 0, Math.PI * 2);
      } else {
        previewCtx.rect(rect.x, rect.y, rect.w, rect.h);
      }
      previewCtx.fill();
      previewCtx.stroke();
      previewCtx.restore();
    }

    function beginShapeSelection(point, event, type) {
      const operation = selectionOperationFromEvent(event);
      const hadSelection = hasClosedSelection();
      const clickedOutside = hadSelection && !selectionContainsPoint(point);
      // Never clear the selection on mouse-down: it broke Alt/Ctrl + new selection.
      // Un clic simple hors selection efface encore la selection, mais seulement au mouse-up.
      shapeSelectionDeselectOnClick = Boolean(clickedOutside && operation === 'replace');
      shapeSelectionDrawing = true;
      shapeSelectionType = type;
      shapeSelectionStart = point;
      shapeSelectionCurrent = point;
      shapeSelectionOperation = operation;
      drawSelectionShapePreview(event);
    }

    function updateShapeSelection(point, event) {
      if (!shapeSelectionDrawing) return;
      shapeSelectionCurrent = point;
      drawSelectionShapePreview(event);
    }

    function endShapeSelection(event) {
      if (!shapeSelectionDrawing || !shapeSelectionStart || !shapeSelectionCurrent) return;
      const dist = Math.hypot(shapeSelectionCurrent.x - shapeSelectionStart.x, shapeSelectionCurrent.y - shapeSelectionStart.y);
      const isClickOnly = dist <= Math.max(3, 5 / Math.max(zoom, 0.5));
      if (shapeSelectionDeselectOnClick && isClickOnly) {
        shapeSelectionDrawing = false;
        shapeSelectionType = null;
        shapeSelectionStart = null;
        shapeSelectionCurrent = null;
        shapeSelectionDeselectOnClick = false;
        clearSelection();
        return;
      }
      const rect = rectFromDrag(shapeSelectionStart, shapeSelectionCurrent, Boolean(event?.shiftKey || shiftDown));
      const mask = selectionMaskFromRect(rect, shapeSelectionType);
      const points = selectionPointsFromRect(rect, shapeSelectionType);
      const op = shapeSelectionOperation;
      commitSelectionMask(mask, points, op, operationToastLabel(op));
    }

    function beginSelectionMove(point, event) {
      if (!hasClosedSelection()) return false;
      event?.preventDefault?.();
      selectionMoveDragging = true;
      selectionMoveStart = point;
      selectionMoveSnapshot = cloneSelectionSnapshot();
      updateCanvasCursor();
      return true;
    }

    function updateSelectionMove(point) {
      if (!selectionMoveDragging || !selectionMoveStart || !selectionMoveSnapshot) return;
      const dx = point.x - selectionMoveStart.x;
      const dy = point.y - selectionMoveStart.y;
      applySelectionSnapshotTransform(selectionMoveSnapshot, 'move', { dx, dy });
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      drawSelectionOverlay();
    }

    function endSelectionMove() {
      if (!selectionMoveDragging) return;
      selectionMoveDragging = false;
      selectionMoveStart = null;
      selectionMoveSnapshot = null;
      selectionBoundsCache = null;
      updateCanvasCursor();
      drawSelectionOverlay();
    }

    function updateActiveSelectionFromMask(mask) {
      if (!mask) return;
      let imageData;
      try {
        imageData = mask.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, mask.width, mask.height);
      } catch (error) {
        return;
      }
      const data = imageData.data;
      let minX = mask.width, minY = mask.height, maxX = -1, maxY = -1;
      const points = [];
      const sampleStep = Math.max(6, Math.round(Math.min(mask.width, mask.height) / 180));
      for (let y = 0; y < mask.height; y++) {
        for (let x = 0; x < mask.width; x++) {
          const alpha = data[(y * mask.width + x) * 4 + 3];
          if (alpha > 8) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
            if ((x % sampleStep === 0 && y % sampleStep === 0) || x === minX || x === maxX || y === minY || y === maxY) points.push({ x, y });
          }
        }
      }
      if (maxX < minX || maxY < minY) {
        activeSelection = null;
        selectionBoundsCache = null;
        syncSelectionAnimation();
        return;
      }
      activeSelection = {
        closed: true,
        points: activeSelection?.points?.length ? activeSelection.points : points,
        mask,
        bounds: { x: minX, y: minY, x2: maxX, y2: maxY, w: maxX - minX + 1, h: maxY - minY + 1, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 }
      };
      selectionBoundsCache = null;
      syncSelectionAnimation();
    }

    function translateActiveSelection(dx, dy) {
      if (!hasClosedSelection()) return;
      const mask = document.createElement('canvas');
      mask.width = artCanvas.width;
      mask.height = artCanvas.height;
      const mctx = mask.getContext('2d', { willReadFrequently: true });
      mctx.drawImage(activeSelection.mask, Math.round(dx), Math.round(dy));
      activeSelection.points = activeSelection.points.map((p) => ({ x: p.x + dx, y: p.y + dy }));
      updateActiveSelectionFromMask(mask);
    }

    function transformActiveSelectionMask(type, options = {}) {
      if (!hasClosedSelection()) return;
      const mask = document.createElement('canvas');
      mask.width = artCanvas.width;
      mask.height = artCanvas.height;
      const mctx = mask.getContext('2d', { willReadFrequently: true });
      const pivot = options.pivot || { x: activeSelection.bounds.cx, y: activeSelection.bounds.cy };
      mctx.save();
      mctx.translate(pivot.x, pivot.y);
      if (type === 'rotate') mctx.rotate(options.angle || 0);
      if (type === 'scale') mctx.scale(options.scaleX || 1, options.scaleY || 1);
      mctx.drawImage(activeSelection.mask, -pivot.x, -pivot.y);
      mctx.restore();
      const transformPoint = (pt) => {
        const x = pt.x - pivot.x;
        const y = pt.y - pivot.y;
        if (type === 'rotate') {
          const a = options.angle || 0;
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          return { x: pivot.x + x * ca - y * sa, y: pivot.y + x * sa + y * ca };
        }
        if (type === 'scale') return { x: pivot.x + x * (options.scaleX || 1), y: pivot.y + y * (options.scaleY || 1) };
        return pt;
      };
      activeSelection.points = activeSelection.points.map(transformPoint);
      updateActiveSelectionFromMask(mask);
    }

    function commitLassoSelection(points) {
      if (!points || points.length < 3) {
        lassoDrawing = false;
        lassoPoints = [];
        if (lassoDeselectOnClick) {
          lassoDeselectOnClick = false;
          clearSelection();
        } else {
          drawSelectionOverlay();
        }
        return;
      }
      const bounds = selectionPointBounds(points);
      if (!bounds) return;
      const mask = createSelectionMask(points);
      commitSelectionMask(mask, points.map((p) => ({ x: p.x, y: p.y })), lassoOperation, operationToastLabel(lassoOperation));
    }

    function clearSelection() {
      activeSelection = null;
      lassoDrawing = false;
      lassoPoints = [];
      lassoDeselectOnClick = false;
      shapeSelectionDeselectOnClick = false;
      selectionBoundsCache = null;
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      if (isTransformTool(activeTool) || transformPanelMode || hasClosedSelection()) drawSelectionOverlay();
      syncSelectionAnimation();
      toast('Selection cleared.');
    }

    function drawPath(points, closed = false, color = 'rgba(250, 204, 21, .95)') {
      if (!points || points.length < 2) return;
      previewCtx.save();
      const lineW = Math.max(1, 1.4 / Math.max(zoom, 0.2));
      previewCtx.lineWidth = lineW;
      previewCtx.fillStyle = 'rgba(250, 204, 21, .10)';
      const openDash = [Math.max(5, 6 / zoom), Math.max(4, 5 / zoom)];
      const antsDash = [Math.max(3, 4 / zoom), Math.max(3, 4 / zoom)];
      previewCtx.beginPath();
      previewCtx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) previewCtx.lineTo(points[i].x, points[i].y);
      if (closed) {
        previewCtx.closePath();
        previewCtx.fill();
        previewCtx.setLineDash(antsDash);
        previewCtx.lineDashOffset = -selectionDashOffset;
        previewCtx.strokeStyle = 'rgba(255,255,255,.92)';
        previewCtx.stroke();
        previewCtx.lineDashOffset = -(selectionDashOffset + antsDash[0]);
        previewCtx.strokeStyle = 'rgba(250, 204, 21, .92)';
        previewCtx.stroke();
      } else {
        previewCtx.strokeStyle = color;
        previewCtx.setLineDash(openDash);
        previewCtx.stroke();
      }
      previewCtx.restore();
    }

    function drawMaskOutline(mask, bounds = null) {
      if (!mask) return false;
      try {
        const x0 = Math.max(0, Math.floor(bounds?.x ?? 0));
        const y0 = Math.max(0, Math.floor(bounds?.y ?? 0));
        const x1 = Math.min(mask.width, Math.ceil((bounds?.x2 ?? (bounds ? bounds.x + bounds.w : mask.width - 1)) + 1));
        const y1 = Math.min(mask.height, Math.ceil((bounds?.y2 ?? (bounds ? bounds.y + bounds.h : mask.height - 1)) + 1));
        const w = Math.max(0, x1 - x0);
        const h = Math.max(0, y1 - y0);
        if (!w || !h) return false;
        const data = mask.getContext('2d', { willReadFrequently: true }).getImageData(x0, y0, w, h).data;
        const isOn = (lx, ly) => {
          if (lx < 0 || ly < 0 || lx >= w || ly >= h) return false;
          return data[(ly * w + lx) * 4 + 3] > 8;
        };
        const dot = Math.max(1, Math.ceil(1.25 / Math.max(zoom, 0.2)));
        previewCtx.save();
        for (let yy = 0; yy < h; yy++) {
          for (let xx = 0; xx < w; xx++) {
            if (!isOn(xx, yy)) continue;
            const edge = !isOn(xx - 1, yy) || !isOn(xx + 1, yy) || !isOn(xx, yy - 1) || !isOn(xx, yy + 1);
            if (!edge) continue;
            const phase = (xx + yy + Math.floor(selectionDashOffset)) % 8;
            previewCtx.fillStyle = phase < 4 ? 'rgba(255,255,255,.92)' : 'rgba(250,204,21,.95)';
            previewCtx.fillRect(x0 + xx - dot / 2, y0 + yy - dot / 2, dot, dot);
          }
        }
        previewCtx.restore();
        return true;
      } catch (error) {
        return false;
      }
    }

    function drawLassoOverlay() {
      if (lassoDrawing && lassoPoints.length) {
        if (hasClosedSelection() && (lassoOperation === 'add' || lassoOperation === 'subtract')) {
          drawMaskOutline(activeSelection.mask, activeSelection.bounds || null);
        }
        drawPath(lassoPoints, false, lassoOperation === 'subtract' ? 'rgba(248,113,113,.95)' : lassoOperation === 'add' ? 'rgba(34,197,94,.95)' : 'rgba(125,211,252,.95)');
        return;
      }
      if (shapeSelectionDrawing) return;
      if (hasClosedSelection()) {
        if (activeSelection.mask && drawMaskOutline(activeSelection.mask, activeSelection.bounds || null)) {
          return;
        }
        if (activeSelection.points && activeSelection.points.length >= 2) {
          drawPath(activeSelection.points, true, 'rgba(250,204,21,.95)');
        } else if (activeSelection.bounds) {
          previewCtx.save();
          previewCtx.lineWidth = Math.max(1, 1.4 / Math.max(zoom, 0.2));
          previewCtx.strokeStyle = 'rgba(250,204,21,.95)';
          previewCtx.setLineDash([Math.max(3, 4 / zoom), Math.max(3, 4 / zoom)]);
          previewCtx.lineDashOffset = -selectionDashOffset;
          previewCtx.strokeRect(activeSelection.bounds.x, activeSelection.bounds.y, activeSelection.bounds.w, activeSelection.bounds.h);
          previewCtx.restore();
        }
      }
    }

    function beginLasso(point, event = null) {
      const operation = selectionOperationFromEvent(event);
      lassoDeselectOnClick = false;
      if (hasClosedSelection() && operation === 'replace' && !hasSelectionCombinationModifier(event)) {
        if (selectionContainsPoint(point)) {
          drawSelectionOverlay();
          return;
        }
        // Clearing is deferred to mouse-up to avoid a poorly propagated Alt/Ctrl clearing everything on mouse-down.
        lassoDeselectOnClick = true;
      }
      lassoDrawing = true;
      lassoOperation = operation;
      lassoPoints = [point];
      selectionBoundsCache = null;
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      drawLassoOverlay();
    }

    function updateLasso(point) {
      if (!lassoDrawing) return;
      const last = lassoPoints[lassoPoints.length - 1];
      if (!last || Math.hypot(point.x - last.x, point.y - last.y) >= Math.max(2, 4 / Math.max(zoom, 0.5))) {
        lassoPoints.push(point);
        previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
        drawLassoOverlay();
      }
    }

    function endLasso() {
      if (!lassoDrawing) return;
      commitLassoSelection(lassoPoints);
    }

    function getSelectionBoundsForActiveLayer(requireAlpha = false) {
      if (!hasClosedSelection()) return null;
      const layer = activeLayer();
      const b = activeSelection.bounds;
      if (!layer || !requireAlpha) return { ...b };
      const off = layerOffset(layer);
      const x = Math.max(0, Math.floor(b.x));
      const y = Math.max(0, Math.floor(b.y));
      const w = Math.min(artCanvas.width - x, Math.max(1, Math.ceil(b.w)));
      const h = Math.min(artCanvas.height - y, Math.max(1, Math.ceil(b.h)));
      if (w <= 0 || h <= 0) return null;
      const rawX = Math.max(0, off.x + x);
      const rawY = Math.max(0, off.y + y);
      const data = layer.context.getImageData(rawX, rawY, w, h).data;
      const mask = activeSelection.mask.getContext('2d', { willReadFrequently: true }).getImageData(x, y, w, h).data;
      let minX = w, minY = h, maxX = -1, maxY = -1;
      for (let yy = 0; yy < h; yy++) {
        for (let xx = 0; xx < w; xx++) {
          const i = (yy * w + xx) * 4;
          if (mask[i + 3] > 8 && data[i + 3] > 8) {
            if (xx < minX) minX = xx;
            if (yy < minY) minY = yy;
            if (xx > maxX) maxX = xx;
            if (yy > maxY) maxY = yy;
          }
        }
      }
      if (maxX < minX || maxY < minY) return null;
      return {
        x: x + minX,
        y: y + minY,
        x2: x + maxX,
        y2: y + maxY,
        w: maxX - minX + 1,
        h: maxY - minY + 1,
        cx: x + (minX + maxX) / 2,
        cy: y + (minY + maxY) / 2,
      };
    }

    function clippedSelectionCanvas(layer, bounds) {
      if (!layer || !hasClosedSelection() || !bounds) return null;
      const off = layerOffset(layer);
      const x = Math.max(0, Math.floor(bounds.x));
      const y = Math.max(0, Math.floor(bounds.y));
      const w = Math.max(1, Math.ceil(bounds.w));
      const h = Math.max(1, Math.ceil(bounds.h));
      const rawX = x + off.x;
      const rawY = y + off.y;
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const octx = out.getContext('2d', { willReadFrequently: true });
      octx.drawImage(layer.canvas, rawX, rawY, w, h, 0, 0, w, h);
      octx.globalCompositeOperation = 'destination-in';
      octx.drawImage(activeSelection.mask, x, y, w, h, 0, 0, w, h);
      octx.globalCompositeOperation = 'source-over';
      return { canvas: out, rawX, rawY, w, h, x, y };
    }

    function createSolidAlphaMask(sourceCanvas) {
      if (!sourceCanvas) return null;
      const mask = document.createElement("canvas");
      mask.width = sourceCanvas.width;
      mask.height = sourceCanvas.height;
      const sctx = sourceCanvas.getContext("2d", { willReadFrequently: true });
      const mctx = mask.getContext("2d", { willReadFrequently: true });
      const imageData = sctx.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        const alpha = data[i + 3] > 0 ? 255 : 0;
        data[i] = 255;
        data[i + 1] = 255;
        data[i + 2] = 255;
        data[i + 3] = alpha;
      }
      mctx.putImageData(imageData, 0, 0);
      return mask;
    }

    function makeSelectionSnapshot(layer) {
      const bounds = getSelectionBoundsForActiveLayer(true);
      const clipped = clippedSelectionCanvas(layer, bounds);
      if (!clipped) {
        toast("The selection contains no pixels on the active layer.");
        return null;
      }
      const eraseMask = createSolidAlphaMask(clipped.canvas);
      const base = document.createElement("canvas");
      base.width = layer.canvas.width;
      base.height = layer.canvas.height;
      const bctx = base.getContext("2d", { willReadFrequently: true });
      bctx.drawImage(layer.canvas, 0, 0);
      bctx.globalCompositeOperation = "destination-out";
      bctx.drawImage(eraseMask || clipped.canvas, clipped.rawX, clipped.rawY);
      bctx.globalCompositeOperation = "source-over";
      return { layer, canvas: clipped.canvas, rawX: clipped.rawX, rawY: clipped.rawY, w: clipped.w, h: clipped.h, selection: true, baseCanvas: base, eraseMask };
    }

    function copySelectionToClipboard() {
      const layer = activeLayer();
      if (!layer || !hasClosedSelection()) {
        toast('Make a selection before pressing Ctrl+C.');
        return;
      }
      const bounds = getSelectionBoundsForActiveLayer(true);
      const clipped = clippedSelectionCanvas(layer, bounds);
      if (!clipped) {
        toast('No opaque pixels in the selection.');
        return;
      }
      selectionClipboard = { canvas: clipped.canvas, bounds: { x: bounds.x, y: bounds.y, w: bounds.w, h: bounds.h } };
      toast('Selection copied.');
    }

    function cutSelectionToClipboard() {
      const layer = activeLayer();
      if (!layer || !hasClosedSelection()) {
        toast('Make a selection before pressing Ctrl+X.');
        return;
      }
      const bounds = getSelectionBoundsForActiveLayer(true);
      const clipped = clippedSelectionCanvas(layer, bounds);
      if (!clipped) {
        toast('No opaque pixels in the selection.');
        return;
      }
      pushHistoryState();
      selectionClipboard = { canvas: clipped.canvas, bounds: { x: bounds.x, y: bounds.y, w: bounds.w, h: bounds.h } };
      const snap = makeSelectionSnapshot(layer);
      if (snap) resetSelectionSnapshotBase(snap);
      scheduleComposite();
      drawSelectionOverlay();
      toast('Selection cut. Ctrl+V pastes it onto a new layer.');
    }

    function pasteClipboardAsLayer() {
      if (!selectionClipboard?.canvas) {
        toast('Nothing to paste. Use Ctrl+C or Ctrl+X on a selection.');
        return;
      }
      pushHistoryState();
      const layer = createLayer(`Collage ${nextLayerId}`);
      const off = layerOffset(layer);
      layer.context.drawImage(selectionClipboard.canvas, off.x + selectionClipboard.bounds.x, off.y + selectionClipboard.bounds.y);
      insertLayerAboveActive(layer);
      activeSelection = null;
      selectionBoundsCache = null;
      toast('Pasted onto a new layer.');
    }

    function clearSelectedPixels() {
      const layer = activeLayer();
      const snap = makeSelectionSnapshot(layer);
      if (!snap) return;
      pushHistoryState();
      resetSelectionSnapshotBase(snap);
      scheduleComposite();
      drawSelectionOverlay();
      toast('Selected pixels deleted.');
    }

    function parseRgbColor(color) {
      const rgb = hexToRgb(color);
      return rgb || { r: 255, g: 255, b: 255 };
    }

    function resetGradientStops() {
      if (ctr.gradientStop1) ctr.gradientStop1.value = '0';
      if (ctr.gradientStop2) ctr.gradientStop2.value = '100';
      if (ctr.gradientStop3) ctr.gradientStop3.value = '50';
      renderGradientColorSlots();
    }

    function reverseGradientStopsAndColors() {
      const settings = collectGradientSettings();
      const mode = settings.mode;
      if (mode === 'two') {
        const c1 = ctr.gradientColor1?.value;
        if (ctr.gradientColor1 && ctr.gradientColor2) { ctr.gradientColor1.value = ctr.gradientColor2.value; ctr.gradientColor2.value = c1; }
      } else if (mode === 'three') {
        const c1 = ctr.gradientColor1?.value;
        if (ctr.gradientColor1 && ctr.gradientColor3) { ctr.gradientColor1.value = ctr.gradientColor3.value; ctr.gradientColor3.value = c1; }
      }
      if (ctr.gradientStop1) ctr.gradientStop1.value = String(Math.round((1 - settings.stops[1]) * 100));
      if (ctr.gradientStop2) ctr.gradientStop2.value = String(Math.round((1 - settings.stops[0]) * 100));
      if (mode === 'three' && ctr.gradientStop3) ctr.gradientStop3.value = String(Math.round((1 - settings.stops[2]) * 100));
      renderGradientColorSlots();
    }

    function collectGradientSettings() {
      return {
        mode: ctr.gradientMode?.value || 'two',
        shape: ctr.gradientShape?.value || 'linear',
        existingPixelsOnly: Boolean(ctr.gradientExistingPixelsOnly?.checked),
        intensity: clamp(parseFloat(ctr.gradientIntensity?.value || '100'), 0, 100),
        stops: [
          clamp(parseFloat(ctr.gradientStop1?.value || '0') / 100, 0, 1),
          clamp(parseFloat(ctr.gradientStop2?.value || '100') / 100, 0, 1),
          clamp(parseFloat(ctr.gradientStop3?.value || '50') / 100, 0, 1)
        ],
        colors: [
          normalizeHex(ctr.gradientColor1?.value, '#ffffff'),
          normalizeHex(ctr.gradientColor2?.value, '#000000'),
          normalizeHex(ctr.gradientColor3?.value, '#ff00ff')
        ]
      };
    }

    function applyGradientSettings(data = {}) {
      if (data.mode && ctr.gradientMode) ctr.gradientMode.value = data.mode;
      if (data.shape && ctr.gradientShape) ctr.gradientShape.value = data.shape;
      if (ctr.gradientExistingPixelsOnly) ctr.gradientExistingPixelsOnly.checked = Boolean(data.existingPixelsOnly);
      if (ctr.gradientIntensity) ctr.gradientIntensity.value = String(clamp(parseFloat(data.intensity ?? '100'), 0, 100));
      if (ctr.gradientIntensityValue) ctr.gradientIntensityValue.textContent = `${Math.round(clamp(parseFloat(ctr.gradientIntensity?.value || '100'), 0, 100))}%`;
      const stops = Array.isArray(data.stops) ? data.stops : [];
      if (ctr.gradientStop1) ctr.gradientStop1.value = String(Math.round(clamp(parseFloat(stops[0] ?? 0), 0, 1) * 100));
      if (ctr.gradientStop2) ctr.gradientStop2.value = String(Math.round(clamp(parseFloat(stops[1] ?? 1), 0, 1) * 100));
      if (ctr.gradientStop3) ctr.gradientStop3.value = String(Math.round(clamp(parseFloat(stops[2] ?? .5), 0, 1) * 100));
      const colors = Array.isArray(data.colors) ? data.colors : [];
      if (ctr.gradientColor1) ctr.gradientColor1.value = normalizeHex(colors[0], '#ffffff');
      if (ctr.gradientColor2) ctr.gradientColor2.value = normalizeHex(colors[1], '#000000');
      if (ctr.gradientColor3) ctr.gradientColor3.value = normalizeHex(colors[2], '#ff00ff');
      renderGradientColorSlots();
    }

    function gradientStops(settings) {
      const c1 = parseRgbColor(settings.colors[0]);
      const c2 = parseRgbColor(settings.colors[1]);
      const c3 = parseRgbColor(settings.colors[2]);
      const s = Array.isArray(settings.stops) ? settings.stops : [0, 1, .5];
      let stops;
      if (settings.mode === 'eraser') {
        const maxAlpha = Math.round(255 * clamp((settings.intensity ?? 100) / 100, 0, 1));
        stops = [{ t: s[0] ?? 0, c: { r: 255, g: 255, b: 255 }, a: maxAlpha }, { t: s[1] ?? 1, c: { r: 255, g: 255, b: 255 }, a: 0 }];
      } else if (settings.mode === 'colorTransparent') {
        stops = [{ t: s[0] ?? 0, c: c1, a: 255 }, { t: s[1] ?? 1, c: c1, a: 0 }];
      } else if (settings.mode === 'three') {
        stops = [{ t: s[0] ?? 0, c: c1, a: 255 }, { t: s[2] ?? .5, c: c2, a: 255 }, { t: s[1] ?? 1, c: c3, a: 255 }];
      } else {
        stops = [{ t: s[0] ?? 0, c: c1, a: 255 }, { t: s[1] ?? 1, c: c2, a: 255 }];
      }
      return stops.map((stop) => ({ ...stop, t: clamp(parseFloat(stop.t), 0, 1) })).sort((a, b) => a.t - b.t);
    }

    function interpolateStops(stops, t) {
      t = clamp(t, 0, 1);
      let a = stops[0];
      let b = stops[stops.length - 1];
      for (let i = 0; i < stops.length - 1; i++) {
        if (t >= stops[i].t && t <= stops[i + 1].t) {
          a = stops[i];
          b = stops[i + 1];
          break;
        }
      }
      const span = Math.max(0.00001, b.t - a.t);
      const local = clamp((t - a.t) / span, 0, 1);
      return {
        r: Math.round(a.c.r + (b.c.r - a.c.r) * local),
        g: Math.round(a.c.g + (b.c.g - a.c.g) * local),
        b: Math.round(a.c.b + (b.c.b - a.c.b) * local),
        a: Math.round(a.a + (b.a - a.a) * local),
      };
    }

    function gradientTForPoint(x, y, start, end, shape) {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const len = Math.max(1, Math.hypot(dx, dy));
      const ux = dx / len;
      const uy = dy / len;
      const px = x - start.x;
      const py = y - start.y;
      if (shape === 'radial') return Math.hypot(px, py) / len;
      if (shape === 'angular') {
        const base = Math.atan2(dy, dx);
        let a = Math.atan2(py, px) - base;
        while (a < 0) a += Math.PI * 2;
        while (a >= Math.PI * 2) a -= Math.PI * 2;
        return a / (Math.PI * 2);
      }
      if (shape === 'reflected') return Math.abs((px * ux + py * uy) / len);
      if (shape === 'diamond') return (Math.abs(px) + Math.abs(py)) / len;
      return (px * ux + py * uy) / len;
    }

    function createGradientCanvas(start, end, preview = false) {
      const settings = collectGradientSettings();
      const out = document.createElement('canvas');
      out.width = artCanvas.width;
      out.height = artCanvas.height;
      const octx = out.getContext('2d', { willReadFrequently: true });
      const img = octx.createImageData(out.width, out.height);
      const data = img.data;
      const stops = gradientStops(settings);
      const maskCtx = hasClosedSelection() ? activeSelection.mask.getContext('2d', { willReadFrequently: true }) : null;
      const maskData = maskCtx ? maskCtx.getImageData(0, 0, out.width, out.height).data : null;
      let existingData = null;
      if (settings.existingPixelsOnly) {
        const layer = activeLayer();
        if (layer) {
          const off = layerOffset(layer);
          try {
            existingData = layer.context.getImageData(off.x, off.y, out.width, out.height).data;
          } catch (error) {
            existingData = null;
          }
        }
      }
      for (let y = 0; y < out.height; y++) {
        for (let x = 0; x < out.width; x++) {
          const i = (y * out.width + x) * 4;
          const maskAlpha = maskData ? maskData[i + 3] : 255;
          if (maskAlpha <= 0) continue;
          const existingAlpha = existingData ? existingData[i + 3] : 255;
          if (existingData && existingAlpha <= 0) continue;
          const t = gradientTForPoint(x, y, start, end, settings.shape);
          const c = interpolateStops(stops, t);
          data[i] = c.r;
          data[i + 1] = c.g;
          data[i + 2] = c.b;
          data[i + 3] = Math.round(c.a * (maskAlpha / 255) * (existingAlpha / 255) * (preview ? 0.72 : 1));
        }
      }
      octx.putImageData(img, 0, 0);
      return out;
    }

    function beginGradient(point) {
      if (!activeLayer()) {
        toast('Select an active layer first.');
        return;
      }
      gradientDrawing = true;
      gradientStart = point;
      gradientCurrent = point;
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    }

    function updateGradient(point) {
      if (!gradientDrawing || !gradientStart) return;
      gradientCurrent = point;
      const now = performance.now();
      if (now - lastGradientPreviewAt < 90) return;
      lastGradientPreviewAt = now;
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      const grad = createGradientCanvas(gradientStart, gradientCurrent, true);
      previewCtx.drawImage(grad, 0, 0);
      previewCtx.save();
      previewCtx.strokeStyle = 'rgba(255,255,255,.85)';
      previewCtx.lineWidth = Math.max(1, 1.5 / Math.max(zoom, 0.3));
      previewCtx.beginPath();
      previewCtx.moveTo(gradientStart.x, gradientStart.y);
      previewCtx.lineTo(gradientCurrent.x, gradientCurrent.y);
      previewCtx.stroke();
      previewCtx.restore();
      drawLassoOverlay();
    }

    function endGradient() {
      if (!gradientDrawing || !gradientStart || !gradientCurrent) return;
      const layer = activeLayer();
      if (!layer) return;
      const alphaSource = layerTransparencyLocked(layer) ? cloneCanvas(layer.canvas) : null;
      pushHistoryState();
      const grad = createGradientCanvas(gradientStart, gradientCurrent, false);
      const off = layerOffset(layer);
      const settings = collectGradientSettings();
      if (settings.mode === 'eraser') {
        layer.context.save();
        layer.context.globalCompositeOperation = 'destination-out';
        layer.context.drawImage(grad, off.x, off.y);
        layer.context.restore();
      } else {
        layer.context.drawImage(grad, off.x, off.y);
      }
      gradientDrawing = false;
      gradientStart = null;
      gradientCurrent = null;
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      applyTransparencyLock(layer, alphaSource);
      scheduleComposite();
      drawSelectionOverlay();
      toast('Gradient applied.');
    }

    async function refreshGradientPresets(selected = '') {
      try {
        const res = await fetch('/generative_paint_projects/api/gradients?_=' + Date.now());
        if (!res.ok) throw new Error('gradients not found');
        const data = await res.json();
        serverGradients = data.items || [];
      } catch (error) {
        console.warn(error);
        serverGradients = [];
      }
      if (ctr.serverGradientSelect) {
        ctr.serverGradientSelect.innerHTML = '';
        const empty = document.createElement('option');
        empty.value = '';
        empty.textContent = '— choose a gradient —';
        ctr.serverGradientSelect.appendChild(empty);
        serverGradients.forEach((item) => {
          const opt = document.createElement('option');
          opt.value = item.name;
          opt.textContent = item.label || item.name;
          ctr.serverGradientSelect.appendChild(opt);
        });
        if (selected && serverGradients.some((item) => item.name === selected)) ctr.serverGradientSelect.value = selected;
      }
    }

    async function saveGradientPreset() {
      const name = cleanFileName(ctr.serverGradientName?.value || 'gradient', 'gradient');
      const gradient = { label: name, ...collectGradientSettings() };
      try {
        const res = await fetch('/generative_paint_projects/api/gradient', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, gradient_data: gradient })
        });
        const data = await res.json();
        await refreshGradientPresets(name);
        toast(data.ok ? `Gradient saved : ${name}` : 'Gradient save error.');
      } catch (error) {
        console.error(error);
        toast('Gradient save error.');
      }
    }

    async function loadGradientPreset(name = ctr.serverGradientSelect?.value) {
      name = String(name || '').trim();
      if (!name) return;
      try {
        const res = await fetch(`/generative_paint_projects/api/gradient?name=${encodeURIComponent(name)}&_=${Date.now()}`);
        if (!res.ok) throw new Error('gradient not found');
        const data = await res.json();
        applyGradientSettings(data.gradient_data || {});
        if (ctr.serverGradientName) ctr.serverGradientName.value = name;
        toast(`Gradient loaded : ${name}`);
      } catch (error) {
        console.error(error);
        toast('Gradient not found.');
      }
    }

    async function deleteGradientPreset(name = ctr.serverGradientSelect?.value || ctr.serverGradientName?.value) {
      name = String(name || '').trim();
      if (!name) return;
      if (!confirm(`Delete gradient “${name}” ?`)) return;
      try {
        const res = await fetch(`/generative_paint_projects/api/gradient?name=${encodeURIComponent(name)}`, { method: 'DELETE' });
        const data = await res.json();
        await refreshGradientPresets('');
        if (ctr.serverGradientName) ctr.serverGradientName.value = 'gradient';
        toast(data.ok ? `Gradient deleted : ${name}` : 'Gradient delete error.');
      } catch (error) {
        console.error(error);
        toast('Gradient delete error.');
      }
    }

    function closeEffectsPanel() {
      if (effectsPopover) {
        effectsPopover.remove();
        effectsPopover = null;
        ctr.blurToolButton?.classList.remove('active');
      }
    }

    function toggleEffectsPanel() {
      if (effectsPopover) {
        closeEffectsPanel();
        return;
      }
      effectsPopover = document.createElement('div');
      effectsPopover.className = 'gp-effects-popover';
      effectsPopover.id = 'gpEffectsPopover';
      effectsPopover.innerHTML = `
        <div class="popover-head"><strong>Blur effects</strong><button id="gpEffectsClose" type="button">×</button></div>
        <div class="group"><label>Gaussian blur<input id="gpGaussianRadius" type="number" min="0" max="200" step="1" value="12"></label></div>
        <div class="panel-actions"><button id="gpApplyGaussian" class="primary" type="button">Apply Gaussian</button></div>
        <div class="group"><label>Motion blur — distance<input id="gpMotionDistance" type="number" min="1" max="400" step="1" value="32"></label></div>
        <div class="group"><label>Motion blur — angle<input id="gpMotionAngle" type="number" min="-360" max="360" step="1" value="0"></label></div>
        <div class="panel-actions"><button id="gpApplyMotion" class="primary" type="button">Apply motion blur</button></div>
        <p class="mini">The effect is applied to the active layer. If a selection exists, it remains constrained to that selection.</p>
      `;
      document.body.appendChild(effectsPopover);
      effectsPopover.querySelector('#gpEffectsClose')?.addEventListener('click', closeEffectsPanel);
      effectsPopover.querySelector('#gpApplyGaussian')?.addEventListener('click', () => applyBlurEffect('gaussian'));
      effectsPopover.querySelector('#gpApplyMotion')?.addEventListener('click', () => applyBlurEffect('motion'));
      ctr.blurToolButton?.classList.add('active');
    }

    function extractEffectSource(layer) {
      const bounds = hasClosedSelection() ? getSelectionBoundsForActiveLayer(true) : getLayerBounds(layer);
      if (!bounds) return null;
      if (hasClosedSelection()) return clippedSelectionCanvas(layer, bounds);
      const off = layerOffset(layer);
      const rawX = Math.floor(bounds.x + off.x);
      const rawY = Math.floor(bounds.y + off.y);
      const w = Math.max(1, Math.ceil(bounds.w));
      const h = Math.max(1, Math.ceil(bounds.h));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d', { willReadFrequently: true }).drawImage(layer.canvas, rawX, rawY, w, h, 0, 0, w, h);
      return { canvas, rawX, rawY, w, h, x: bounds.x, y: bounds.y };
    }

    function maskEffectToSelection(canvas, x, y, w, h) {
      if (!hasClosedSelection()) return canvas;
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const octx = out.getContext('2d', { willReadFrequently: true });
      octx.drawImage(canvas, 0, 0);
      octx.globalCompositeOperation = 'destination-in';
      octx.drawImage(activeSelection.mask, x, y, w, h, 0, 0, w, h);
      octx.globalCompositeOperation = 'source-over';
      return out;
    }

    function applyBlurEffect(kind) {
      const layer = activeLayer();
      if (!layer) {
        toast('Select an active layer first.');
        return;
      }
      const source = extractEffectSource(layer);
      if (!source) {
        toast('No pixels to blur.');
        return;
      }
      const alphaSource = layerTransparencyLocked(layer) ? cloneCanvas(layer.canvas) : null;
      pushHistoryState();
      const out = document.createElement('canvas');
      out.width = source.w;
      out.height = source.h;
      const octx = out.getContext('2d', { willReadFrequently: true });
      if (kind === 'gaussian') {
        const radius = clamp(parseFloat(document.getElementById('gpGaussianRadius')?.value || ctr.gpGaussianRadiusPanel?.value || '12'), 0, 200);
        octx.filter = `blur(${radius}px)`;
        octx.drawImage(source.canvas, 0, 0);
        octx.filter = 'none';
      } else {
        const distance = clamp(parseFloat(document.getElementById('gpMotionDistance')?.value || ctr.gpMotionDistancePanel?.value || '32'), 1, 400);
        const angle = (parseFloat(document.getElementById('gpMotionAngle')?.value || ctr.gpMotionAnglePanel?.value || '0') || 0) * Math.PI / 180;
        const samples = Math.max(3, Math.min(80, Math.ceil(distance / 2)));
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance;
        octx.globalAlpha = 1 / samples;
        for (let i = 0; i < samples; i++) {
          const t = samples === 1 ? 0 : (i / (samples - 1) - 0.5);
          octx.drawImage(source.canvas, dx * t, dy * t);
        }
        octx.globalAlpha = 1;
      }
      const masked = maskEffectToSelection(out, source.x, source.y, source.w, source.h);
      layer.context.save();
      if (hasClosedSelection()) {
        layer.context.globalCompositeOperation = 'destination-out';
        layer.context.drawImage(source.canvas, source.rawX, source.rawY);
        layer.context.globalCompositeOperation = 'source-over';
      } else {
        layer.context.clearRect(source.rawX - 4, source.rawY - 4, source.w + 8, source.h + 8);
      }
      layer.context.drawImage(masked, source.rawX, source.rawY);
      layer.context.restore();
      applyTransparencyLock(layer, alphaSource);
      scheduleComposite();
      drawSelectionOverlay();
      toast(kind === 'gaussian' ? 'Gaussian blur applied.' : 'Motion blur applied.');
    }

    function selectedEffectScript() {
      const id = ctr.effectScriptSelect?.value || '';
      return effectScripts.find((item) => item.id === id) || null;
    }

    function normalizeParamSchema(params) {
      return Array.isArray(params) ? params.filter((item) => item && typeof item === 'object') : [];
    }

    function renderEffectParams(script = selectedEffectScript(), runtimeParams = null) {
      const container = ctr.effectParamsContainer;
      if (!container) return;
      container.innerHTML = '';
      const schema = normalizeParamSchema(runtimeParams || script?.params || []);
      schema.forEach((param) => {
        const name = String(param.name || param.id || '').trim();
        if (!name) return;
        const row = document.createElement('div');
        row.className = 'effect-param-row';
        const label = document.createElement('label');
        label.textContent = param.label || name;
        label.htmlFor = `gpEffectParam_${name}`;
        let input;
        const type = String(param.type || 'number').toLowerCase();
        if (type === 'select' && Array.isArray(param.options)) {
          input = document.createElement('select');
          param.options.forEach((option) => {
            const opt = document.createElement('option');
            if (typeof option === 'object') {
              opt.value = option.value;
              opt.textContent = option.label || option.value;
            } else {
              opt.value = option;
              opt.textContent = option;
            }
            input.appendChild(opt);
          });
        } else {
          input = document.createElement('input');
          input.type = type === 'boolean' || type === 'checkbox' ? 'checkbox' : (type === 'color' ? 'color' : (type === 'text' || type === 'string' ? 'text' : 'number'));
          if (param.min !== undefined) input.min = param.min;
          if (param.max !== undefined) input.max = param.max;
          if (param.step !== undefined) input.step = param.step;
        }
        input.id = `gpEffectParam_${name}`;
        input.dataset.effectParam = name;
        if (input.type === 'checkbox') input.checked = Boolean(param.default ?? param.value);
        else input.value = param.default ?? param.value ?? (input.type === 'color' ? '#ffffff' : '0');
        if (param.description) input.title = param.description;
        row.append(label, input);
        container.appendChild(row);
      });
      if (ctr.effectJsonParams && (!ctr.effectJsonParams.value || ctr.effectJsonParams.value.trim() === '{}')) {
        const defaults = {};
        schema.forEach((param) => {
          const name = String(param.name || param.id || '').trim();
          if (name) defaults[name] = param.default ?? param.value ?? (String(param.type).toLowerCase() === 'boolean' ? false : 0);
        });
        ctr.effectJsonParams.value = JSON.stringify(defaults, null, 2);
      }
    }

    function collectEffectParams() {
      let params = {};
      if (ctr.effectJsonParams?.value?.trim()) {
        try {
          params = JSON.parse(ctr.effectJsonParams.value);
          if (!params || typeof params !== 'object' || Array.isArray(params)) params = {};
        } catch (error) {
          toast('Effect JSON parameters are invalid.');
          throw error;
        }
      }
      $$('[data-effect-param]', ctr.effectParamsContainer || document).forEach((input) => {
        const name = input.dataset.effectParam;
        if (!name) return;
        if (input.type === 'checkbox') params[name] = input.checked;
        else if (input.type === 'number' || input.type === 'range') params[name] = parseFloat(input.value || '0');
        else params[name] = input.value;
      });
      return params;
    }

    async function refreshEffectScripts(selected = null) {
      if (!ctr.effectScriptSelect) return;
      try {
        const res = await fetch('/generative_paint_projects/api/effects?_=' + Date.now());
        if (!res.ok) throw new Error('effects not found');
        const data = await res.json();
        effectScripts = Array.isArray(data.items) ? data.items : [];
        const before = selected || ctr.effectScriptSelect.value;
        ctr.effectScriptSelect.innerHTML = '';
        const empty = document.createElement('option');
        empty.value = '';
        empty.textContent = effectScripts.length ? '— choose an effect script —' : 'No effect scripts found';
        ctr.effectScriptSelect.appendChild(empty);
        effectScripts.forEach((item) => {
          const option = document.createElement('option');
          option.value = item.id;
          option.textContent = `${item.label || item.name} · ${item.type}`;
          ctr.effectScriptSelect.appendChild(option);
        });
        ctr.effectScriptSelect.value = effectScripts.some((item) => item.id === before) ? before : '';
        updateEffectScriptUI();
      } catch (error) {
        console.error(error);
        if (ctr.effectScriptBadge) ctr.effectScriptBadge.textContent = 'Unable to read effect scripts.';
      }
    }

    function updateEffectScriptUI() {
      const script = selectedEffectScript();
      if (ctr.effectScriptBadge) {
        ctr.effectScriptBadge.textContent = script ? `${script.file} · ${script.scope} · ${script.type}` : 'No script loaded';
      }
      if (ctr.effectHelp) {
        ctr.effectHelp.textContent = script?.description || 'Drop effect_*.js, effect_*.py, *.gp_effect.js or *.gp_effect.py files in the custom node root, or in effects/.';
      }
      if (ctr.effectJsonParams) ctr.effectJsonParams.value = '{}';
      renderEffectParams(script);
    }

    async function loadJavascriptEffect(script) {
      if (!script) return null;
      if (loadedJsEffects.has(script.id)) return loadedJsEffects.get(script.id);
      const res = await fetch(`/generative_paint_projects/api/effect/script?name=${encodeURIComponent(script.id)}&_=${Date.now()}`);
      if (!res.ok) throw new Error('JavaScript effect not found');
      const source = await res.text();
      const module = { exports: {} };
      const exports = module.exports;
      const registered = [];
      const GP = {
        registerEffect(effect) { registered.push(effect); },
        utils: { clamp, normalizeHex, hexToRgb }
      };
      const fn = new Function('module', 'exports', 'GP', 'ImageData', 'HTMLCanvasElement', `${source}\n;return module.exports && Object.keys(module.exports).length ? module.exports : (registered[0] || null);`);
      let effect = fn(module, exports, GP, ImageData, HTMLCanvasElement);
      if (effect?.default) effect = effect.default;
      if (!effect || typeof effect.apply !== 'function') throw new Error('JavaScript effect must export { apply(...) } or call GP.registerEffect(...)');
      loadedJsEffects.set(script.id, effect);
      if (effect.params) renderEffectParams(script, effect.params);
      return effect;
    }

    function commitEffectCanvas(layer, source, outputCanvas, message = 'Effect applied.') {
      if (!layer || !source || !outputCanvas) return;
      const alphaSource = layerTransparencyLocked(layer) ? cloneCanvas(layer.canvas) : null;
      pushHistoryState();
      const masked = maskEffectToSelection(outputCanvas, source.x, source.y, source.w, source.h);
      layer.context.save();
      if (hasClosedSelection()) {
        layer.context.globalCompositeOperation = 'destination-out';
        layer.context.drawImage(source.canvas, source.rawX, source.rawY);
        layer.context.globalCompositeOperation = 'source-over';
      } else {
        layer.context.clearRect(source.rawX - 4, source.rawY - 4, source.w + 8, source.h + 8);
      }
      layer.context.drawImage(masked, source.rawX, source.rawY);
      layer.context.restore();
      applyTransparencyLock(layer, alphaSource);
      scheduleComposite();
      renderLayerList();
      drawSelectionOverlay();
      toast(message);
    }

    async function applyScriptEffect() {
      const script = selectedEffectScript();
      if (!script) {
        toast('Choose an effect script first.');
        return;
      }
      const layer = activeLayer();
      if (!layer) {
        toast('Select an active layer first.');
        return;
      }
      const source = extractEffectSource(layer);
      if (!source) {
        toast('No pixels to process.');
        return;
      }
      let params;
      try { params = collectEffectParams(); }
      catch (error) { return; }
      try {
        if (script.type === 'python') {
          const res = await fetch('/generative_paint_projects/api/effect/python', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: script.id, params, image_data: source.canvas.toDataURL('image/png') })
          });
          const data = await res.json();
          if (!res.ok || !data.ok) throw new Error(data.error || 'Python effect failed');
          const img = await loadImage(data.image_data);
          const out = document.createElement('canvas');
          out.width = source.w;
          out.height = source.h;
          out.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, source.w, source.h);
          commitEffectCanvas(layer, source, out, `${script.label || script.name} applied.`);
          return;
        }
        const effect = await loadJavascriptEffect(script);
        const work = cloneCanvas(source.canvas);
        const wctx = work.getContext('2d', { willReadFrequently: true });
        const imageData = wctx.getImageData(0, 0, work.width, work.height);
        const result = await effect.apply({
          canvas: work,
          ctx: wctx,
          imageData,
          width: work.width,
          height: work.height,
          params,
          selection: hasClosedSelection() ? activeSelection : null,
          utils: { clamp, normalizeHex, hexToRgb, toast }
        });
        let out = work;
        if (result instanceof ImageData) {
          wctx.putImageData(result, 0, 0);
        } else if (result instanceof HTMLCanvasElement) {
          out = result;
        } else if (result && result.data && result.width && result.height) {
          wctx.putImageData(new ImageData(result.data, result.width, result.height), 0, 0);
        } else if (result === undefined || result === null) {
          wctx.putImageData(imageData, 0, 0);
        }
        commitEffectCanvas(layer, source, out, `${effect.label || script.label || script.name} applied.`);
      } catch (error) {
        console.error(error);
        toast(error.message || 'Effect failed.');
      }
    }

    async function saveProjectToServer(closeAfter = false) {
      const name = cleanFileName(ctr.projectFileName?.value || 'project', 'project');
      try {
        const imageData = window.GenerativePaintComfyAPI.exportCompositeDataURL({ includeBackground: !isTransparentCanvas() });
        const res = await fetch('/generative_paint_projects/api/project', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, project_data: currentProjectJSON(), image_data: imageData })
        });
        const data = await res.json();
        toast(data.ok ? `Project saved : ${name}` : 'Save error.');
        if (closeAfter && data.ok) {
          setTimeout(() => {
            window.close();
            setTimeout(() => {
              if (!window.closed) toast('Project saved. Close this browser tab manually if the browser blocks auto-close.');
            }, 250);
          }, 250);
        }
      } catch (error) {
        console.error(error);
        toast('Save error.');
      }
    }


    function placeImportedImageInActiveLayer() {
      const layer = activeLayer();
      if (!layer || !importedImageObject) {
        toast('Select a layer and an image.');
        return;
      }
      const alphaSource = layerTransparencyLocked(layer) ? cloneCanvas(layer.canvas) : null;
      pushHistoryState();
      const mode = ctr.placeImageMode?.value || 'crop';
      const sourceImage = importedImageObject;
      const iw = sourceImage.width || sourceImage.naturalWidth || 1;
      const ih = sourceImage.height || sourceImage.naturalHeight || 1;
      const cw = artCanvas.width;
      const ch = artCanvas.height;
      let scale = 1;
      if (mode === 'crop') scale = Math.max(cw / iw, ch / ih);
      else if (mode === 'fitWidth') scale = cw / iw;
      else if (mode === 'fitHeight') scale = ch / ih;
      else scale = Math.min(cw / iw, ch / ih);
      const w = iw * scale;
      const h = ih * scale;
      const x = (cw - w) / 2 + (layer.offsetX || 0);
      const y = (ch - h) / 2 + (layer.offsetY || 0);
      const mapMode = selectedColorMapMode();
      const useMap = mapMode !== 'none';
      const imgToPlace = useMap ? getMappedImportedImage(chooseColor(false), w, h, mapMode) : sourceImage;
      if (useMap) layer.context.drawImage(imgToPlace, x, y);
      else layer.context.drawImage(imgToPlace, x, y, w, h);
      applyTransparencyLock(layer, alphaSource);
      scheduleComposite();
      renderLayerList();
      toast('Image placed into active layer.');
    }

    function drawPolygon(targetCtx, radius, sides, startAngle = -Math.PI / 2) {
      if (sides < 3) return;
      targetCtx.moveTo(radius * Math.cos(startAngle), radius * Math.sin(startAngle));
      for (let i = 1; i <= sides; i++) {
        const a = startAngle + (i * 2 * Math.PI) / sides;
        targetCtx.lineTo(radius * Math.cos(a), radius * Math.sin(a));
      }
      targetCtx.closePath();
    }

    function drawStar(targetCtx, radius) {
      const inner = radius / 2.55;
      const points = 5;
      let angle = -Math.PI / 2;
      targetCtx.moveTo(radius * Math.cos(angle), radius * Math.sin(angle));
      for (let i = 1; i <= points * 2; i++) {
        const r = i % 2 === 0 ? radius : inner;
        angle = -Math.PI / 2 + i * Math.PI / points;
        targetCtx.lineTo(r * Math.cos(angle), r * Math.sin(angle));
      }
      targetCtx.closePath();
    }

    function drawShapeInstance(targetCtx, opts, color) {
      const z = opts.shapeSize;
      const radius = z / 2;
      const shape = opts.shapeType;
      if (shape === 'importedImage') {
        if (!importedImageObject || !importedImageObject.complete) return;
        const sourceImage = importedImageObject;
        const srcW = sourceImage.width || sourceImage.naturalWidth || 1;
        const srcH = sourceImage.height || sourceImage.naturalHeight || 1;
        const ratio = srcH / srcW || 1;
        const width = z;
        const height = z * ratio;
        const mapMode = selectedColorMapMode();
        const useMap = mapMode !== 'none';
        const imgToDraw = useMap ? getMappedImportedImage(color, width, height, mapMode) : sourceImage;
        if (useMap) targetCtx.drawImage(imgToDraw, -width / 2, -height / 2);
        else targetCtx.drawImage(imgToDraw, -width / 2, -height / 2, width, height);
        return;
      }
      if (shape === 'text') {
        const txt = ctr.textShapeInput.value || 'Art';
        const fontFamily = ctr.textFontFamily.value || 'system-ui, sans-serif';
        targetCtx.font = `700 ${z}px ${fontFamily}`;
        targetCtx.textAlign = 'center';
        targetCtx.textBaseline = 'middle';
        targetCtx.fillStyle = color;
        targetCtx.fillText(txt, 0, 0);
        return;
      }

      const w = Math.max(1, opts.shapeWidth || z);
      const h = Math.max(1, opts.shapeHeight || z);
      targetCtx.beginPath();
      if (shape === 'rectangle' || shape === 'rectFill') targetCtx.rect(-w / 2, -h / 2, w, h);
      else if (shape === 'circle' || shape === 'circleFill') targetCtx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
      else if (shape === 'line') { targetCtx.moveTo(-z / 2, 0); targetCtx.lineTo(z / 2, 0); }
      else if (shape === 'triangle') {
        const h = z;
        const s = (2 * h) / Math.sqrt(3);
        targetCtx.moveTo(0, -h * 2 / 3);
        targetCtx.lineTo(s / 2, h / 3);
        targetCtx.lineTo(-s / 2, h / 3);
        targetCtx.closePath();
      }
      else if (shape === 'star') drawStar(targetCtx, radius);
      else if (shape === 'hexagon') drawPolygon(targetCtx, radius, 6);
      else if (shape === 'octagon') drawPolygon(targetCtx, radius, 8, Math.PI / 8);
      if (shape === 'rectFill' || shape === 'circleFill' || ((shape === 'circle' || shape === 'rectangle') && opts.shapeStyle === 'fill')) {
        targetCtx.fillStyle = color;
        targetCtx.fill();
      } else {
        targetCtx.strokeStyle = color;
        targetCtx.lineWidth = Math.max(1, opts.lineWidth);
        targetCtx.lineCap = 'round';
        targetCtx.lineJoin = 'round';
        targetCtx.stroke();
      }
    }

    function drawBaseAtPoint(targetCtx, x, y, color, opts) {
      targetCtx.save();
      targetCtx.globalAlpha = opts.opacity;
      if (activeTool === 'erase' && targetCtx !== previewCtx) targetCtx.globalCompositeOperation = 'destination-out';
      targetCtx.translate(x, y);
      for (let i = 0; i < opts.branches; i++) {
        targetCtx.save();
        targetCtx.rotate(i * 2 * Math.PI / opts.branches + opts.rotate);
        targetCtx.translate(opts.offset, 0);
        drawShapeInstance(targetCtx, opts, color);
        targetCtx.restore();
      }
      targetCtx.restore();
    }

    function symmetryPoints(x, y) {
      const sym = ctr.symmetryMode.value;
      const cX = artCanvas.width / 2;
      const cY = artCanvas.height / 2;
      const points = [{ x, y }];
      if (sym === 'horizontal') points.push({ x, y: 2 * cY - y });
      else if (sym === 'vertical') points.push({ x: 2 * cX - x, y });
      else if (sym === 'bothAxes') {
        points.push({ x: 2 * cX - x, y });
        points.push({ x, y: 2 * cY - y });
        points.push({ x: 2 * cX - x, y: 2 * cY - y });
      }
      return points;
    }

    function drawStamp(x, y, pressure = 1.0) {
      const layer = activeLayer();
      if (!layer) return;
      if (ctr.shapeType.value === 'importedImage' && !importedImageObject) {
        toast('Import or select an image first.');
        return;
      }
      const pt = snapPoint({ x, y });
      const opts = currentStampOptions(false, pressure);
      const color = chooseColor(false);
      const off = layerOffset(layer);
      symmetryPoints(pt.x, pt.y).forEach((p) => drawBaseAtPoint(layer.context, p.x + off.x, p.y + off.y, color, opts));
      scheduleComposite();
    }

    function drawInterpolatedStamp(toX, toY, targetPressure = 1.0) {
      const opts = currentStampOptions(true, targetPressure);
      const smoothAmount = Math.max(0, Math.min(95, opts.smoothing || 0)) / 100;
      if (smoothX === null || smoothY === null) {
        smoothX = toX;
        smoothY = toY;
      }
      const follow = 1 - smoothAmount;
      smoothX += (toX - smoothX) * follow;
      smoothY += (toY - smoothY) * follow;
      const targetX = smoothX;
      const targetY = smoothY;
      const step = Math.max(1, opts.step || 1);
      const dx = targetX - lastX;
      const dy = targetY - lastY;
      const dist = Math.hypot(dx, dy);
      if (dist < step) return;
      const count = Math.floor(dist / step);
      const pressureDelta = targetPressure - lastPressure;
      let stampedX = lastX;
      let stampedY = lastY;
      for (let i = 1; i <= count; i++) {
        const t = (i * step) / dist;
        stampedX = lastX + dx * t;
        stampedY = lastY + dy * t;
        drawStamp(stampedX, stampedY, lastPressure + pressureDelta * t);
      }
      lastX = stampedX;
      lastY = stampedY;
      lastPressure = targetPressure;
    }

    function drawPreview(x, y) {
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      if (drawing || isPanning || manualPan || spacePan) return;
      if (ctr.shapeType.value === 'importedImage' && !importedImageObject) return;
      const pt = snapPoint({ x, y });
      const opts = currentStampOptions(true, currentPressure);
      const color = chooseColor(true);
      symmetryPoints(pt.x, pt.y).forEach((p) => drawBaseAtPoint(previewCtx, p.x, p.y, color, opts));
      if (hasClosedSelection()) drawLassoOverlay();
    }

    function pointerToCanvas(event) {
      const rect = artCanvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) / zoom,
        y: (event.clientY - rect.top) / zoom
      };
    }

    function updateTransform() {
      const transform = `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`;
      artCanvas.style.transform = transform;
      previewCanvas.style.transform = transform;
      if (gridOverlay) gridOverlay.style.transform = transform;
      artboardShadow.style.transform = transform;
      artboardShadow.style.width = `${artCanvas.width}px`;
      artboardShadow.style.height = `${artCanvas.height}px`;
      updateGridOverlay();
      if (isTransformTool(activeTool) || transformPanelMode || hasClosedSelection()) drawSelectionOverlay();
      updateStatus();
    }

    function fitCanvasToScreen() {
      const cW = container.clientWidth;
      const cH = container.clientHeight;
      if (!cW || !cH || !artCanvas.width || !artCanvas.height) return;
      const zoomX = (cW - 48) / artCanvas.width;
      const zoomY = (cH - 48) / artCanvas.height;
      zoom = clamp(Math.min(zoomX, zoomY), 0.02, 5);
      offsetX = (cW - artCanvas.width * zoom) / 2;
      offsetY = (cH - artCanvas.height * zoom) / 2;
      updateTransform();
    }

    function zoomAtScreenPoint(clientX, clientY, factor) {
      const rect = container.getBoundingClientRect();
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      const canvasX = (localX - offsetX) / zoom;
      const canvasY = (localY - offsetY) / zoom;
      const nextZoom = clamp(zoom * factor, 0.03, 8);
      offsetX = localX - canvasX * nextZoom;
      offsetY = localY - canvasY * nextZoom;
      zoom = nextZoom;
      updateTransform();
    }

    function zoomAtContainerCenter(factor) {
      const rect = container.getBoundingClientRect();
      zoomAtScreenPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, factor);
    }

    async function resizeLayerCanvas(layer, width, height, preserve = true) {
      let snapshot = null;
      if (preserve && layer.canvas.width && layer.canvas.height) snapshot = createViewportCanvasFromLayer(layer).toDataURL('image/png');
      layer.canvas.width = Math.max(64, width) * WORKSPACE_MULTIPLIER;
      layer.canvas.height = Math.max(64, height) * WORKSPACE_MULTIPLIER;
      layer.context = layer.canvas.getContext('2d', { willReadFrequently: true });
      layer.offsetX = Math.max(64, width);
      layer.offsetY = Math.max(64, height);
      layer.history = [];
      layer.redoStack = [];
      if (snapshot) {
        try {
          const img = await loadImage(snapshot);
          layer.context.drawImage(img, layer.offsetX, layer.offsetY, width, height);
        } catch (error) {
          console.warn(error);
        }
      }
    }

    async function setCanvasRes(preserve = true) {
      const [width, height] = CANVAS_SIZES[ctr.canvasRatio.value] || CANVAS_SIZES['1:1'];
      artCanvas.width = width;
      artCanvas.height = height;
      previewCanvas.width = width;
      previewCanvas.height = height;
      if (gridOverlay) { gridOverlay.style.width = `${width}px`; gridOverlay.style.height = `${height}px`; }
      updateCanvasAppearance();
      if (!layers.length) addLayer('Layer 1');
      else {
        for (const layer of layers) await resizeLayerCanvas(layer, width, height, preserve);
      }
      previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
      scheduleComposite();
      fitCanvasToScreen();
      renderLayerList();
      updateStatus();
    }

    function initPalette() {
      try {
        const stored = localStorage.getItem('generativePaintV2Palette');
        if (stored) {
          const arr = JSON.parse(stored);
          if (Array.isArray(arr)) userPalette = Array(PALETTE_SIZE).fill(null).map((_, i) => arr[i] || null);
        }
      } catch (error) {
        console.warn(error);
      }
      try {
        const storedGradient = localStorage.getItem('generativePaintV2GradientPalette');
        if (storedGradient) {
          const arr = JSON.parse(storedGradient);
          if (Array.isArray(arr)) gradientPalette = Array(PALETTE_SIZE).fill(null).map((_, i) => arr[i] || null);
        } else {
          gradientPalette = userPalette.slice();
        }
      } catch (error) {
        console.warn(error);
      }
      renderPalette();
    }

    function savePalette(source = 'color') {
      try {
        if (source === 'gradient') {
          localStorage.setItem('generativePaintV2GradientPalette', JSON.stringify(gradientPalette));
        } else {
          localStorage.setItem('generativePaintV2Palette', JSON.stringify(userPalette));
        }
      } catch (error) { console.warn(error); }
    }

    function activePaletteForSource(source = 'color') {
      return source === 'gradient' ? gradientPalette : userPalette;
    }

    function setPaletteForSource(source = 'color', colors = []) {
      const next = Array(PALETTE_SIZE).fill(null).map((_, i) => colors[i] ? normalizeHex(colors[i], null) : null);
      if (source === 'gradient') gradientPalette = next;
      else userPalette = next;
      savePalette(source);
      renderPalette();
    }

    function renderPaletteContainer(container, source = 'color') {
      if (!container) return;
      const forGradient = source === 'gradient';
      const palette = activePaletteForSource(source);
      container.innerHTML = '';
      palette.forEach((color, i) => {
        const s = document.createElement('div');
        s.className = `swatch${color ? '' : ' empty'}`;
        if (color) s.style.backgroundColor = color;
        s.title = color || 'Slot vide';
        s.addEventListener('click', (event) => {
          if (event.shiftKey) {
            const sourceColor = forGradient
              ? normalizeHex(gradientSlotInput(activeGradientColorSlot)?.value, '#ffffff')
              : normalizeHex(ctr.fixedColor.value, '#ffffff');
            palette[i] = sourceColor;
            savePalette(source);
            renderPalette();
            return;
          }
          if (palette[i]) {
            if (forGradient) {
              setGradientColor(activeGradientColorSlot, palette[i]);
            } else {
              setFixedColor(palette[i]);
              ctr.colorMode.value = 'fixed';
            }
          }
        });
        s.addEventListener('contextmenu', (event) => {
          event.preventDefault();
          palette[i] = null;
          savePalette(source);
          renderPalette();
        });
        container.appendChild(s);
      });
    }

    function renderPalette() {
      renderPaletteContainer(ctr.colorPalette, 'color');
      renderPaletteContainer(ctr.gradientColorPalette, 'gradient');
    }

    function setFixedColor(value) {
      const hex = normalizeHex(value, '#ffffff');
      ctr.fixedColor.value = hex;
      ctr.fixedColorText.value = hex;
    }

    function setBgColor(value) {
      const hex = normalizeHex(value, '#050816');
      ctr.bgColor.value = hex;
      ctr.bgColorText.value = hex;
      updateCanvasAppearance();
    }

    function isTransparentCanvas() {
      return Boolean(ctr.bgTransparent?.checked);
    }

    function updateCanvasAppearance() {
      const transparent = isTransparentCanvas();
      artCanvas.style.background = transparent ? 'transparent' : ctr.bgColor.value;
      if (artboardShadow) {
        artboardShadow.style.backgroundColor = transparent ? '#555b6a' : 'transparent';
        artboardShadow.style.backgroundImage = transparent ? 'conic-gradient(#7b8190 25%, #4b5563 0 50%, #7b8190 0 75%, #4b5563 0)' : 'none';
        artboardShadow.style.backgroundSize = transparent ? '32px 32px' : 'auto';
        artboardShadow.style.backgroundPosition = '0 0';
      }
    }

    function setTransparentCanvas(value) {
      if (ctr.bgTransparent) ctr.bgTransparent.checked = Boolean(value);
      updateCanvasAppearance();
    }

    function paletteSelectControls(source = 'all') {
      if (source === 'color') return [ctr.serverPaletteSelect].filter(Boolean);
      if (source === 'gradient') return [ctr.gradientServerPaletteSelect].filter(Boolean);
      return [ctr.serverPaletteSelect, ctr.gradientServerPaletteSelect].filter(Boolean);
    }

    function paletteNameControl(source = 'color') {
      return source === 'gradient' ? (ctr.gradientServerPaletteName || ctr.serverPaletteName) : (ctr.serverPaletteName || ctr.gradientServerPaletteName);
    }

    async function refreshPalettePresets(selected = '', source = 'all') {
      try {
        const res = await fetch('/generative_paint_projects/api/palettes?_=' + Date.now());
        if (!res.ok) throw new Error('palettes not found');
        const data = await res.json();
        serverPalettes = data.items || [];
      } catch (error) {
        console.warn(error);
        serverPalettes = [];
      }
      const options = ['<option value="">— choose a palette —</option>'].concat(serverPalettes.map((item) => `<option value="${item.name}">${item.label || item.name}</option>`)).join('');
      const targetControls = new Set(paletteSelectControls(source));
      paletteSelectControls('all').forEach((select) => {
        const before = select.value;
        select.innerHTML = options;
        const hasSelected = selected && Array.from(select.options).some((opt) => opt.value === selected);
        const hasBefore = before && Array.from(select.options).some((opt) => opt.value === before);
        if (hasSelected && (source === 'all' || targetControls.has(select))) select.value = selected;
        else if (hasBefore) select.value = before;
      });
    }

    async function loadPalettePreset(name, source = 'color') {
      const selected = name || paletteNameControl(source)?.value || '';
      if (!selected) { toast('Choose a palette to import.'); return; }
      try {
        const res = await fetch('/generative_paint_projects/api/palette?name=' + encodeURIComponent(selected) + '&_=' + Date.now());
        if (!res.ok) throw new Error('load palette failed');
        const data = await res.json();
        const colors = data.palette_data?.colors || data.colors || [];
        setPaletteForSource(source, colors);
        await refreshPalettePresets(selected, source);
        const nameCtl = paletteNameControl(source);
        if (nameCtl) nameCtl.value = selected;
        toast(source === 'gradient' ? 'Gradient palette imported.' : 'Color palette imported.');
      } catch (error) {
        console.error(error);
        toast('Unable to load this palette.');
      }
    }

    async function savePalettePreset(source = 'color') {
      const input = paletteNameControl(source);
      const name = cleanFileName(input?.value || 'palette', 'palette').replace(/\.json$/i, '');
      const palette = activePaletteForSource(source);
      try {
        const res = await fetch('/generative_paint_projects/api/palette', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, palette_data: { label: name, colors: palette.filter(Boolean) } })
        });
        if (!res.ok) throw new Error('save palette failed');
        await refreshPalettePresets(name, source);
        if (input) input.value = name;
        toast(source === 'gradient' ? 'Gradient palette saved.' : 'Color palette saved.');
      } catch (error) {
        console.error(error);
        toast('Unable to save the palette.');
      }
    }

    async function deletePalettePreset(name, source = 'color') {
      const selected = name || paletteNameControl(source)?.value || '';
      if (!selected) { toast('Choose a palette to delete.'); return; }
      if (!confirm(`Delete palette “${selected}” ?`)) return;
      try {
        const res = await fetch('/generative_paint_projects/api/palette?name=' + encodeURIComponent(selected), { method: 'DELETE' });
        if (!res.ok) throw new Error('delete palette failed');
        await refreshPalettePresets('');
        toast('Palette deleted.');
      } catch (error) {
        console.error(error);
        toast('Unable to delete this palette.');
      }
    }

    function exportPalette() {
      const name = cleanFileName(ctr.paletteExportName?.value || 'color_palette', 'color_palette');
      downloadText(`${name}.json`, JSON.stringify(userPalette.filter(Boolean), null, 2));
    }

    function importPalette() {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,application/json';
      input.addEventListener('change', () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(reader.result);
            if (!Array.isArray(parsed)) throw new Error('Invalid palette');
            userPalette = Array(PALETTE_SIZE).fill(null).map((_, i) => parsed[i] ? normalizeHex(parsed[i], null) : null);
            savePalette();
            renderPalette();
            toast('Palette imported.');
          } catch (error) {
            alert('Invalid palette file.');
          }
        };
        reader.readAsText(file);
      });
      input.click();
    }

    function renderImageLibrary() {
      if (!ctr.imageLibrary) return;
      ctr.imageLibrary.innerHTML = '';
      imageLibraryStorage.forEach((entry, i) => {
        const slot = document.createElement('div');
        slot.className = `image-slot${entry ? '' : ' empty'}`;
        if (entry?.src) {
          const img = document.createElement('img');
          img.src = entry.src;
          slot.appendChild(img);
        }
        slot.addEventListener('click', (event) => {
          if (event.shiftKey && !entry && importedImageObject) {
            imageLibraryStorage[i] = { src: importedImageObject.src };
            renderImageLibrary();
            toast('Image added to the library.');
            return;
          }
          if (entry?.src) setImportedImageFromSrc(entry.src);
        });
        slot.addEventListener('contextmenu', (event) => {
          event.preventDefault();
          imageLibraryStorage[i] = null;
          renderImageLibrary();
        });
        ctr.imageLibrary.appendChild(slot);
      });
    }

    async function setImportedImageFromSrc(src) {
      try {
        importedImageObject = await loadImage(src);
        mappedImageCache = { source: null, color: null, mode: null, sizeKey: null, canvas: null };
        if (ctr.importedImagePreview) {
          ctr.importedImagePreview.src = src;
          ctr.importedImagePreview.style.display = 'block';
        }
        ctr.shapeType.value = 'importedImage';
        updateShapeModeUI();
        toast('Image selected.');
      } catch (error) {
        alert('Unable to load this image.');
      }
    }

    function processImageFile(file) {
      return new Promise((resolve) => {
        if (!file || !file.type.startsWith('image/')) {
          toast('Drop a PNG, JPG, or WebP image.');
          resolve(false);
          return;
        }
        const reader = new FileReader();
        reader.onload = async () => {
          await setImportedImageFromSrc(reader.result);
          resolve(true);
        };
        reader.onerror = () => resolve(false);
        reader.readAsDataURL(file);
      });
    }

    function openImageFile() {
      return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/png,image/jpeg,image/webp';
        input.addEventListener('change', async () => resolve(await processImageFile(input.files?.[0])), { once: true });
        input.click();
      });
    }

    function clearActiveImage() {
      importedImageObject = null;
      mappedImageCache = { source: null, color: null, mode: null, sizeKey: null, canvas: null };
      if (ctr.importedImagePreview) {
        ctr.importedImagePreview.removeAttribute('src');
        ctr.importedImagePreview.style.display = 'none';
      }
      toast('Active image deselected.');
    }

    async function fetchUserServerImages() {
      try {
        const res = await fetch('/generative_paint_projects/api/user_images?_=' + Date.now());
        if (!res.ok) throw new Error('user_images not found');
        const data = await res.json();
        userServerImages = data.items || [];
      } catch (error) {
        console.warn(error);
        userServerImages = [];
      }
      renderUserServerImages();
    }

    function renderUserServerImages() {
      if (ctr.userImageSelect) {
        ctr.userImageSelect.innerHTML = '';
        const empty = document.createElement('option');
        empty.value = '';
        empty.textContent = '— choose an image —';
        ctr.userImageSelect.appendChild(empty);
        userServerImages.forEach((item) => {
          const opt = document.createElement('option');
          opt.value = item.url;
          opt.textContent = item.name;
          ctr.userImageSelect.appendChild(opt);
        });
      }
      if (ctr.userImagesGrid) {
        ctr.userImagesGrid.innerHTML = '';
        userServerImages.forEach((item) => {
          const slot = document.createElement('button');
          slot.type = 'button';
          slot.className = 'image-slot';
          slot.title = item.name;
          const img = document.createElement('img');
          img.src = item.url;
          img.alt = item.name;
          slot.appendChild(img);
          slot.addEventListener('click', async () => {
            if (ctr.userImageSelect) ctr.userImageSelect.value = item.url;
            await setImportedImageFromSrc(item.url);
            ctr.shapeType.value = 'importedImage';
            updateShapeModeUI();
          });
          ctr.userImagesGrid.appendChild(slot);
        });
      }
    }

    function updateShapeModeUI() {
      const shape = ctr.shapeType.value;
      const stampToolsVisible = activeTool === 'draw' || activeTool === 'erase';
      if (ctr.textInputGroup) ctr.textInputGroup.style.display = stampToolsVisible && shape === 'text' ? 'block' : 'none';
      if (ctr.imageImportGroup) ctr.imageImportGroup.style.display = stampToolsVisible && shape === 'importedImage' ? 'block' : 'none';
      if (ctr.imageLibraryGroup) ctr.imageLibraryGroup.style.display = stampToolsVisible && shape === 'importedImage' ? 'block' : 'none';
      if (ctr.shapeSizeLabel) ctr.shapeSizeLabel.textContent = shape === 'text' ? 'Font size' : shape === 'importedImage' ? 'Image size' : 'Size';
      const disableLineWidth = shape === 'text' || shape === 'importedImage' || ((shape === 'circle' && ctr.circleDrawMode?.value === 'fill') || (shape === 'rectangle' && ctr.rectangleDrawMode?.value === 'fill'));
      const circleVisible = stampToolsVisible && shape === 'circle';
      const rectangleVisible = stampToolsVisible && shape === 'rectangle';
      const circleParametricVisible = circleVisible && shapeBehaviorFor('circle') === 'parametric';
      const rectangleParametricVisible = rectangleVisible && shapeBehaviorFor('rectangle') === 'parametric';
      if (ctr.circleToolGroup) ctr.circleToolGroup.style.display = circleVisible ? 'block' : 'none';
      if (ctr.rectangleToolGroup) ctr.rectangleToolGroup.style.display = rectangleVisible ? 'block' : 'none';
      if (ctr.circleParametricOptions) ctr.circleParametricOptions.style.display = circleParametricVisible ? 'block' : 'none';
      if (ctr.rectangleParametricOptions) ctr.rectangleParametricOptions.style.display = rectangleParametricVisible ? 'block' : 'none';
      if (ctr.circleToolWidth) ctr.circleToolWidth.disabled = false;
      if (ctr.circleToolHeight) ctr.circleToolHeight.disabled = false;
      if (ctr.rectangleToolWidth) ctr.rectangleToolWidth.disabled = false;
      if (ctr.rectangleToolHeight) ctr.rectangleToolHeight.disabled = false;
      if (ctr.lineWidth) ctr.lineWidth.disabled = disableLineWidth;
      if (ctr.lineWidthNumberInput) ctr.lineWidthNumberInput.disabled = disableLineWidth;
      const lineRandom = document.querySelector('.rand-btn[data-param="lineWidth"]');
      if (lineRandom) lineRandom.disabled = disableLineWidth;
      if (disableLineWidth && randEnabled.lineWidth) {
        randEnabled.lineWidth = false;
        lineRandom?.classList.remove('active');
        ctr.lineWidthRandomRange?.classList.remove('active');
      }
    }

    function initFonts() {
      ctr.textFontFamily.innerHTML = '';
      SYSTEM_FONTS.forEach(([label, value]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = label;
        ctr.textFontFamily.appendChild(option);
      });
    }

    function setupParamControls() {
      const paramBody = document.getElementById('paramControls');
      if (paramBody && !document.getElementById('penPressureSize')) {
        const tabletGroup = document.createElement('div');
        tabletGroup.className = 'group';
        tabletGroup.innerHTML = `
          <div class="label-row"><label>Stylus pressure</label></div>
          <div class="row wrap" style="margin-top:4px;">
            <label class="mini" style="display:flex;gap:6px;align-items:center;margin-top:0;">
              <input type="checkbox" id="penPressureSize" checked> Affect size
            </label>
            <label class="mini" style="display:flex;gap:6px;align-items:center;margin-top:0;">
              <input type="checkbox" id="penPressureOpacity"> Affect opacity
            </label>
          </div>
        `;
        paramBody.prepend(tabletGroup);
      }

      Object.keys(PARAMS).forEach((p) => {
        randEnabled[p] = false;
        const range = ctr[p];
        const input = ctr[`${p}NumberInput`];
        if (!range || !input) return;
        const syncFromRange = () => updateDisplays();
        const syncFromInput = () => {
          const min = parseFloat(range.min);
          const max = parseFloat(range.max);
          const step = parseFloat(range.step || '1');
          let v = parseFloat(input.value);
          if (!Number.isFinite(v)) v = parseFloat(range.value);
          v = clamp(v, min, max);
          v = Math.round(v / step) * step;
          range.value = String(v);
          updateDisplays();
        };
        range.addEventListener('input', syncFromRange);
        input.addEventListener('change', syncFromInput);
      });

      $$('.rand-btn').forEach((btn) => {
        const p = btn.dataset.param;
        btn.addEventListener('click', () => {
          if (btn.disabled) return;
          randEnabled[p] = !randEnabled[p];
          btn.classList.toggle('active', randEnabled[p]);
          ctr[`${p}RandomRange`]?.classList.toggle('active', randEnabled[p]);
        });
      });
    }

    function applyPresetData(preset, label = 'preset') {
      if (!preset || typeof preset !== 'object') return;
      if (preset.palette || preset.colors) {
        const colors = preset.palette || preset.colors || [];
        userPalette = Array(PALETTE_SIZE).fill(null).map((_, i) => colors[i] || null);
        savePalette();
        renderPalette();
      }
      if (preset.shapeType) ctr.shapeType.value = sanitizeStampShape(preset.shapeType);
      if (preset.colorMode) ctr.colorMode.value = preset.colorMode;
      if (preset.shapeTools) applyShapeToolSettings(preset.shapeTools);
      if (preset.colorMapMode && ctr.colorMapMode) ctr.colorMapMode.value = preset.colorMapMode;
      if (preset.symmetryMode) ctr.symmetryMode.value = preset.symmetryMode;
      if (preset.fixedColor) setFixedColor(preset.fixedColor);
      Object.entries(preset.values || {}).forEach(([p, value]) => {
        if (ctr[p]) ctr[p].value = value;
        if (ctr[`${p}NumberInput`]) ctr[`${p}NumberInput`].value = value;
      });
      Object.keys(PARAMS).forEach((p) => {
        const active = Boolean(preset.random?.[p]);
        randEnabled[p] = active;
        const btn = document.querySelector(`.rand-btn[data-param="${p}"]`);
        btn?.classList.toggle('active', active);
        ctr[`${p}RandomRange`]?.classList.toggle('active', active);
        if (active && Array.isArray(preset.random[p])) {
          if (ctr[`${p}MinRandom`]) ctr[`${p}MinRandom`].value = preset.random[p][0];
          if (ctr[`${p}MaxRandom`]) ctr[`${p}MaxRandom`].value = preset.random[p][1];
        }
      });
      updateDisplays();
      updateShapeModeUI();
      ctr.shapeType?.dispatchEvent(new Event('change', { bubbles: true }));
      ctr.colorMode?.dispatchEvent(new Event('change', { bubbles: true }));
      ctr.symmetryMode?.dispatchEvent(new Event('change', { bubbles: true }));
      toast(`Preset applied : ${label}`);
    }

    function applyPreset(name) {
      const preset = PRESETS[name];
      if (!preset) return;
      applyPresetData(preset, name);
    }

    function resetActiveLayer() {
      const layer = activeLayer();
      if (!layer) return;
      saveLayerState();
      layer.context.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
      pivotPoint = null;
      scheduleComposite();
      drawSelectionOverlay();
    }

    function createExportCanvas() {
      compositeLayers();
      const scale = ctr.exportRes.value === 'preview' ? 0.5 : ctr.exportRes.value === 'double' ? 2 : 1;
      const out = document.createElement('canvas');
      out.width = Math.max(1, Math.round(artCanvas.width * scale));
      out.height = Math.max(1, Math.round(artCanvas.height * scale));
      const outCtx = out.getContext('2d');
      if (ctr.exportBg.value === 'canvasColor') {
        outCtx.fillStyle = ctr.bgColor.value;
        outCtx.fillRect(0, 0, out.width, out.height);
      }
      outCtx.imageSmoothingEnabled = true;
      outCtx.imageSmoothingQuality = 'high';
      outCtx.drawImage(artCanvas, 0, 0, out.width, out.height);
      return out;
    }

    function exportPNG() {
      const canvas = createExportCanvas();
      const date = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      const name = cleanFileName(ctr.exportName.value, 'generative_paint_v2');
      downloadCanvas(canvas, `${name}_${date}.png`);
    }

    function currentProjectJSON() {
      const params = {};
      const randomParams = {};
      const randomRanges = {};
      Object.keys(PARAMS).forEach((p) => {
        params[p] = parseFloat(ctr[p].value);
        randomParams[p] = Boolean(randEnabled[p]);
        randomRanges[p] = {
          min: parseFloat(ctr[`${p}MinRandom`]?.value || 0),
          max: parseFloat(ctr[`${p}MaxRandom`]?.value || 0)
        };
      });
      return {
        app: 'Generative Paint',
        version: '3.3',
        savedAt: new Date().toISOString(),
        canvasRatio: ctr.canvasRatio.value,
        canvas: { width: artCanvas.width, height: artCanvas.height, background: ctr.bgColor.value, transparent: isTransparentCanvas() },
        settings: {
          bgColor: ctr.bgColor.value,
          transparentCanvas: isTransparentCanvas(),
          fixedColor: ctr.fixedColor.value,
          colorMode: ctr.colorMode.value,
          shapeType: sanitizeStampShape(ctr.shapeType.value),
          shapeTools: collectShapeToolSettings(),
          colorMapMode: selectedColorMapMode(),
          gradient: collectGradientSettings(),
          textShapeInput: ctr.textShapeInput.value,
          textFontFamily: ctr.textFontFamily.value,
          symmetryMode: ctr.symmetryMode.value,
          penPressure: {
            size: Boolean(document.getElementById('penPressureSize')?.checked),
            opacity: Boolean(document.getElementById('penPressureOpacity')?.checked)
          },
          params,
          randomParams,
          randomRanges,
          hslHue,
          pivotPoint,
          grid: {
            enabled: Boolean(ctr.gridEnabled?.checked),
            size: parseInt(ctr.gridSize?.value || '32', 10),
            major: parseInt(ctr.gridMajor?.value || '8', 10),
            opacity: parseFloat(ctr.gridOpacity?.value || '0.35'),
            snap: Boolean(ctr.gridSnap?.checked)
          }
        },
        palette: userPalette,
        gradientPalette,
        imageLibrary: imageLibraryStorage,
        importedImage: importedImageObject ? { src: importedImageObject.src } : null,
        activeLayerIndex,
        activeGroupId,
        selectedLayerIds: [...selectedLayerIds],
        layerGroups: [],
        layers: layers.map((layer) => ({
          id: layer.id,
          name: layer.name,
          visible: layer.visible,
          opacity: layer.opacity,
          blendMode: layer.blendMode,
          lockTransparency: Boolean(layer.lockTransparency),
          png: createViewportCanvasFromLayer(layer).toDataURL('image/png')
        }))
      };
    }

    function exportProject() {
      try {
        const name = cleanFileName(ctr.projectFileName.value, 'generative_paint_project');
        downloadText(`${name}.gpaint.json`, JSON.stringify(currentProjectJSON(), null, 2));
        toast('Complete project saved.');
      } catch (error) {
        console.error(error);
        alert('Project too large or export failed. Try reducing the number of layers or the resolution.');
      }
    }


    async function importLegacySettings(sObj) {
      setBgColor(sObj.bgColor || '#050816');
      setTransparentCanvas(Boolean(sObj.transparentCanvas));
      setFixedColor(sObj.fixedColor || '#ffffff');
      ctr.colorMode.value = sObj.colorMode || 'fixed';
      ctr.shapeType.value = sanitizeStampShape(sObj.shapeType || 'line');
      ctr.textShapeInput.value = sObj.textShapeInput || 'Art';
      if (sObj.textFontFamily) ctr.textFontFamily.value = sObj.textFontFamily;
      ctr.symmetryMode.value = sObj.symmetryMode || 'none';
      Object.entries(sObj.sliderParams || {}).forEach(([p, value]) => { if (ctr[p]) ctr[p].value = value; });
      Object.keys(PARAMS).forEach((p) => {
        const active = Boolean(sObj.randomParams?.[p]);
        randEnabled[p] = active;
        const btn = document.querySelector(`.rand-btn[data-param="${p}"]`);
        btn?.classList.toggle('active', active);
        ctr[`${p}RandomRange`]?.classList.toggle('active', active);
        if (sObj.randomRanges?.[p]) {
          ctr[`${p}MinRandom`].value = sObj.randomRanges[p].min;
          ctr[`${p}MaxRandom`].value = sObj.randomRanges[p].max;
        }
      });
      if (Array.isArray(sObj.userPalette)) {
        userPalette = Array(PALETTE_SIZE).fill(null).map((_, i) => sObj.userPalette[i] || null);
        savePalette('color');
      }
      if (Array.isArray(sObj.gradientPalette)) {
        gradientPalette = Array(PALETTE_SIZE).fill(null).map((_, i) => sObj.gradientPalette[i] || null);
        savePalette('gradient');
      }
      if (Array.isArray(sObj.userPalette) || Array.isArray(sObj.gradientPalette)) renderPalette();
      await setCanvasRes(false);
      layers = [];
      nextLayerId = 1;
      if (Array.isArray(sObj.layers) && sObj.layers.length) {
        sObj.layers.forEach((legacyLayer) => {
          const layer = createLayer(legacyLayer.name || `Layer ${nextLayerId}`);
          layer.visible = legacyLayer.isVisible !== false;
          layers.push(layer);
        });
      } else {
        layers.push(createLayer('Layer 1'));
      }
      activeLayerIndex = clamp(sObj.activeLayerIndex ?? layers.length - 1, 0, layers.length - 1);
      updateDisplays();
      renderLayerList();
      scheduleComposite();
      fitCanvasToScreen();
      toast('V1 settings imported. Old layer pixels were not stored in the V1 file.');
    }

    async function importProjectObject(project) {
      if (!project) {
        alert('Invalid project.');
        return;
      }
      if (project.version === '1.0') {
        await importLegacySettings(project);
        return;
      }
      const projectVersion = String(project.version || '').trim();
      const isSupportedVersion = projectVersion === '2.0' || /^3(?:\.\d+){0,2}$/.test(projectVersion);
      if (!isSupportedVersion) {
        alert('Invalid or unsupported project. This version expects a .gpaint.json file in version 2.0 or any 3.x version.');
        return;
      }
      if (project.canvasRatio && CANVAS_SIZES[project.canvasRatio]) ctr.canvasRatio.value = project.canvasRatio;
      const settings = project.settings || {};
      setBgColor(settings.bgColor || project.canvas?.background || '#050816');
      setTransparentCanvas(Boolean(settings.transparentCanvas ?? project.canvas?.transparent));
      setFixedColor(settings.fixedColor || '#ffffff');
      ctr.colorMode.value = settings.colorMode || 'fixed';
      ctr.shapeType.value = sanitizeStampShape(settings.shapeType || 'line');
      applyShapeToolSettings(settings.shapeTools || {});
      if (settings.colorMapMode && ctr.colorMapMode) ctr.colorMapMode.value = settings.colorMapMode;
      if (settings.gradient) applyGradientSettings(settings.gradient);
      ctr.textShapeInput.value = settings.textShapeInput || 'Art';
      if (settings.textFontFamily) ctr.textFontFamily.value = settings.textFontFamily;
      ctr.symmetryMode.value = settings.symmetryMode || 'none';
      const penPressureSize = document.getElementById('penPressureSize');
      const penPressureOpacity = document.getElementById('penPressureOpacity');
      if (penPressureSize) penPressureSize.checked = settings.penPressure?.size !== false;
      if (penPressureOpacity) penPressureOpacity.checked = Boolean(settings.penPressure?.opacity);
      hslHue = Number(settings.hslHue || 0);
      if (settings.grid) {
        if (ctr.gridEnabled) ctr.gridEnabled.checked = Boolean(settings.grid.enabled);
        if (ctr.gridSize) ctr.gridSize.value = String(settings.grid.size || 32);
        if (ctr.gridMajor) ctr.gridMajor.value = String(settings.grid.major || 8);
        if (ctr.gridOpacity) ctr.gridOpacity.value = String(settings.grid.opacity || 0.35);
        if (ctr.gridSnap) ctr.gridSnap.checked = Boolean(settings.grid.snap);
        updateGridOverlay();
      }

      Object.entries(settings.params || {}).forEach(([p, value]) => { if (ctr[p]) ctr[p].value = value; });
      Object.keys(PARAMS).forEach((p) => {
        const active = Boolean(settings.randomParams?.[p]);
        randEnabled[p] = active;
        const btn = document.querySelector(`.rand-btn[data-param="${p}"]`);
        btn?.classList.toggle('active', active);
        ctr[`${p}RandomRange`]?.classList.toggle('active', active);
        if (settings.randomRanges?.[p]) {
          ctr[`${p}MinRandom`].value = settings.randomRanges[p].min;
          ctr[`${p}MaxRandom`].value = settings.randomRanges[p].max;
        }
      });

      userPalette = Array(PALETTE_SIZE).fill(null).map((_, i) => project.palette?.[i] || null);
      gradientPalette = Array(PALETTE_SIZE).fill(null).map((_, i) => (project.gradientPalette || project.palette || [])[i] || null);
      savePalette('color');
      savePalette('gradient');
      renderPalette();
      imageLibraryStorage = Array(IMAGE_LIBRARY_SIZE).fill(null).map((_, i) => project.imageLibrary?.[i] || null);
      renderImageLibrary();
      if (project.importedImage?.src) await setImportedImageFromSrc(project.importedImage.src);
      else clearActiveImage();

      // Existing projects must keep the canvas size saved inside the .gpaint.json.
      // The Comfy node format is only a creation default for new projects, not a resize target.
      const savedCanvas = project.canvas || {};
      const savedWidth = Number(savedCanvas.width);
      const savedHeight = Number(savedCanvas.height);
      const fallbackSize = (COMFY_BOOT.enabled && CANVAS_SIZES.comfy)
        ? CANVAS_SIZES.comfy
        : (CANVAS_SIZES[ctr.canvasRatio.value] || CANVAS_SIZES['1:1']);
      const width = Math.max(64, Math.floor(Number.isFinite(savedWidth) && savedWidth > 0 ? savedWidth : fallbackSize[0]));
      const height = Math.max(64, Math.floor(Number.isFinite(savedHeight) && savedHeight > 0 ? savedHeight : fallbackSize[1]));
      artCanvas.width = width;
      artCanvas.height = height;
      previewCanvas.width = width;
      previewCanvas.height = height;
      if (gridOverlay) { gridOverlay.style.width = `${width}px`; gridOverlay.style.height = `${height}px`; }
      pivotPoint = null;

      layers = [];
      layerGroups = [];
      activeGroupId = null;
      selectedLayerIds = new Set();
      nextLayerId = 1;
      const projectLayers = Array.isArray(project.layers) && project.layers.length ? project.layers : [{ name: 'Layer 1' }];
      for (const item of projectLayers) {
        const layer = createLayer(item.name || `Layer ${nextLayerId}`);
        layer.visible = item.visible !== false;
        layer.opacity = typeof item.opacity === 'number' ? clamp(item.opacity, 0, 1) : 1;
        layer.blendMode = item.blendMode || 'source-over';
        layer.lockTransparency = Boolean(item.lockTransparency || item.lockAlpha || item.alphaLocked);
        if (item.png) {
          try {
            const img = await loadImage(item.png);
            layer.context.drawImage(img, layer.offsetX || 0, layer.offsetY || 0, width, height);
          } catch (error) {
            console.warn('Layer not loaded', error);
          }
        }
        layers.push(layer);
      }
      layerGroups = [];
      activeLayerIndex = clamp(project.activeLayerIndex ?? layers.length - 1, 0, layers.length - 1);
      activeGroupId = null;
      cleanupGroups(false);
      if (settings.pivotPoint) pivotPoint = settings.pivotPoint;
      updateDisplays();
      updateTransform();
      renderLayerList();
      scheduleComposite();
      fitCanvasToScreen();
      toast('Project loaded.');
    }

    function importProject() {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,.gpaint.json,application/json';
      input.addEventListener('change', () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const project = JSON.parse(reader.result);
            await importProjectObject(project);
          } catch (error) {
            console.error(error);
            alert('Unable to read this project JSON.');
          }
        };
        reader.readAsText(file);
      });
      input.click();
    }


    function selectedFixedRgb() {
      const rgb = hexToRgb(chooseColor(false));
      return rgb || { r: 255, g: 255, b: 255 };
    }

    function applyFillToolAt() {
      const layer = activeLayer();
      if (!layer) {
        toast('Select an active layer first.');
        return;
      }
      const alphaSource = layerTransparencyLocked(layer) ? cloneCanvas(layer.canvas) : null;
      saveLayerState();
      const off = layerOffset(layer);
      const w = artCanvas.width;
      const h = artCanvas.height;
      const mode = ctr.fillMode?.value || 'entire';
      const rgb = selectedFixedRgb();
      const data = layer.context.getImageData(off.x, off.y, w, h);
      const arr = data.data;
      const maskData = hasClosedSelection()
        ? activeSelection.mask.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data
        : null;
      for (let i = 0; i < arr.length; i += 4) {
        if (maskData && maskData[i + 3] <= 0) continue;
        const alpha = arr[i + 3];
        if (mode === 'entire') {
          arr[i] = rgb.r; arr[i + 1] = rgb.g; arr[i + 2] = rgb.b; arr[i + 3] = 255;
        } else if (mode === 'existing' && alpha > 0) {
          arr[i] = rgb.r; arr[i + 1] = rgb.g; arr[i + 2] = rgb.b;
        } else if (mode === 'transparent' && alpha === 0) {
          arr[i] = rgb.r; arr[i + 1] = rgb.g; arr[i + 2] = rgb.b; arr[i + 3] = 255;
        }
      }
      layer.context.putImageData(data, off.x, off.y);
      applyTransparencyLock(layer, alphaSource);
      scheduleComposite();
      renderLayerList();
      drawSelectionOverlay();
    }

    function isTypingInInput(event) {
      const el = event?.target || document.activeElement;
      if (!el) return false;
      const tag = String(el.tagName || '').toLowerCase();
      return tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(el.isContentEditable);
    }

    function bindEvents() {
      ctr.canvasRatio.addEventListener('change', () => setCanvasRes(true));
      ctr.zoomIn.addEventListener('click', () => { zoomAtContainerCenter(1.18); });
      ctr.zoomOut.addEventListener('click', () => { zoomAtContainerCenter(1 / 1.18); });
      ctr.fitToScreenButton.addEventListener('click', fitCanvasToScreen);
      ctr.centerPixelsButton?.addEventListener('click', centerPixelsInCanvas);
      ctr.scaleToolButton?.addEventListener('click', () => setActiveTool('scale'));
      ctr.scaleToolButton?.addEventListener('dblclick', (event) => { event.preventDefault(); toggleTransformPanel('scale'); });
      ctr.drawToolButton?.addEventListener('click', () => setActiveTool('draw'));
      ctr.eraseToolButton?.addEventListener('click', () => setActiveTool('erase'));
      ctr.fillToolButton?.addEventListener('click', () => setActiveTool('fill'));
      ctr.moveToolButton?.addEventListener('click', () => setActiveTool('move'));
      ctr.moveToolButton?.addEventListener('dblclick', (event) => { event.preventDefault(); toggleTransformPanel('move'); });
      ctr.rotateToolButton?.addEventListener('click', () => setActiveTool('rotate'));
      ctr.rotateToolButton?.addEventListener('dblclick', (event) => { event.preventDefault(); toggleTransformPanel('rotate'); });
      ctr.lassoToolButton?.addEventListener('click', () => {
        if (activeTool === 'lasso' && hasClosedSelection()) clearSelection();
        else setActiveTool('lasso');
      });
      ctr.lassoToolButton?.addEventListener('dblclick', (event) => {
        event.preventDefault();
        if (hasClosedSelection()) clearSelection();
      });
      ctr.ellipseSelectToolButton?.addEventListener('click', () => {
        if (activeTool === 'ellipseSelect' && hasClosedSelection()) clearSelection();
        else setActiveTool('ellipseSelect');
      });
      ctr.rectSelectToolButton?.addEventListener('click', () => {
        if (activeTool === 'rectSelect' && hasClosedSelection()) clearSelection();
        else setActiveTool('rectSelect');
      });
      ctr.paramsTopButton?.addEventListener('click', () => {
        if (paramsPopover) closeParamsPanel();
        else openParamsPanel();
      });
      ctr.blurToolButton?.addEventListener('click', () => { setActiveTool('blur'); activateToolPanel('panel-effects'); });
      ctr.gradientToolButton?.addEventListener('click', () => setActiveTool('gradient'));
      ctr.effectScriptSelect?.addEventListener('change', updateEffectScriptUI);
      ctr.refreshEffectsButton?.addEventListener('click', () => refreshEffectScripts(ctr.effectScriptSelect?.value));
      ctr.applyScriptEffectButton?.addEventListener('click', applyScriptEffect);
      ctr.gpApplyGaussianPanel?.addEventListener('click', () => {
        const src = document.getElementById('gpGaussianRadius');
        if (src && ctr.gpGaussianRadiusPanel) src.value = ctr.gpGaussianRadiusPanel.value;
        applyBlurEffect('gaussian');
      });
      ctr.gpApplyMotionPanel?.addEventListener('click', () => {
        const dist = document.getElementById('gpMotionDistance');
        const angle = document.getElementById('gpMotionAngle');
        if (dist && ctr.gpMotionDistancePanel) dist.value = ctr.gpMotionDistancePanel.value;
        if (angle && ctr.gpMotionAnglePanel) angle.value = ctr.gpMotionAnglePanel.value;
        applyBlurEffect('motion');
      });
      ctr.saveCloseButton?.addEventListener('click', () => saveProjectToServer(true));
      ctr.panButton.addEventListener('click', () => {
        setActiveTool(activeTool === 'pan' ? 'draw' : 'pan');
      });

      ctr.bgColor.addEventListener('input', () => setBgColor(ctr.bgColor.value));
      ctr.bgColorText.addEventListener('change', () => setBgColor(ctr.bgColorText.value));
      ctr.bgTransparent?.addEventListener('change', () => updateCanvasAppearance());
      ctr.gridEnabled?.addEventListener('change', updateGridOverlay);
      ctr.gridSize?.addEventListener('change', updateGridOverlay);
      ctr.gridMajor?.addEventListener('change', updateGridOverlay);
      ctr.gridOpacity?.addEventListener('input', updateGridOverlay);
      ctr.gridSnap?.addEventListener('change', updateGridOverlay);
      ctr.fixedColor.addEventListener('input', () => setFixedColor(ctr.fixedColor.value));
      ctr.fixedColorText.addEventListener('change', () => setFixedColor(ctr.fixedColorText.value));
      [ctr.gradientColorSlot1, ctr.gradientColorSlot2, ctr.gradientColorSlot3].forEach((slot, index) => {
        slot?.addEventListener('click', (event) => {
          event.preventDefault();
          selectGradientColorSlot(index);
          if (event.detail >= 2) openGradientColorPicker(index);
        });
        slot?.addEventListener('dblclick', (event) => {
          event.preventDefault();
          event.stopPropagation();
          selectGradientColorSlot(index);
          openGradientColorPicker(index);
        });
      });
      [ctr.gradientColor1, ctr.gradientColor2, ctr.gradientColor3].forEach((input, index) => {
        input?.addEventListener('input', () => { activeGradientColorSlot = index; renderGradientColorSlots(); });
      });
      ctr.gradientMode?.addEventListener('change', renderGradientColorSlots);
      [ctr.gradientShape, ctr.gradientExistingPixelsOnly].forEach((control) => control?.addEventListener('change', renderGradientColorSlots));
      [ctr.gradientShape, ctr.gradientStop1, ctr.gradientStop2, ctr.gradientStop3, ctr.gradientExistingPixelsOnly].forEach((control) => control?.addEventListener('input', renderGradientColorSlots));
      [ctr.gradientStop1, ctr.gradientStop2, ctr.gradientStop3].forEach((control) => control?.addEventListener('change', renderGradientColorSlots));
      ctr.gradientIntensity?.addEventListener('input', () => { if (ctr.gradientIntensityValue) ctr.gradientIntensityValue.textContent = `${Math.round(clamp(parseFloat(ctr.gradientIntensity.value || '100'), 0, 100))}%`; renderGradientColorSlots(); });
      ctr.gradientReverseButton?.addEventListener('click', reverseGradientStopsAndColors);
      ctr.gradientResetStopsButton?.addEventListener('click', resetGradientStops);
      ctr.shapeType.addEventListener('change', updateToolOptionsUI);
      ctr.importImageButton.addEventListener('click', openImageFile);
      ctr.fillMode?.addEventListener('change', updateToolOptionsUI);
      ctr.clearActiveImageButton.addEventListener('click', clearActiveImage);
      ctr.colorMapMode?.addEventListener('change', () => { mappedImageCache = { source: null, color: null, mode: null, sizeKey: null, canvas: null }; });
      [ctr.circleBehavior, ctr.rectangleBehavior, ctr.circleDrawMode, ctr.rectangleDrawMode, ctr.circleParametric, ctr.rectangleParametric, ctr.circlePerfect, ctr.circleParametricBrush, ctr.rectangleParametricBrush, ctr.circleToolWidth, ctr.circleToolHeight, ctr.rectangleToolWidth, ctr.rectangleToolHeight].forEach((control) => {
        control?.addEventListener('input', () => { updateShapeModeUI(); if (shapeToolState.isDrawingShape) drawShapeToolPreview(); });
        control?.addEventListener('change', () => { updateShapeModeUI(); if (shapeToolState.isDrawingShape) drawShapeToolPreview(); });
      });
      ctr.circleToolWidth?.addEventListener('input', () => { if (ctr.circlePerfect?.checked && ctr.circleToolHeight) ctr.circleToolHeight.value = ctr.circleToolWidth.value; });
      ctr.circlePerfect?.addEventListener('change', () => { if (ctr.circlePerfect.checked && ctr.circleToolHeight && ctr.circleToolWidth) ctr.circleToolHeight.value = ctr.circleToolWidth.value; });
      ctr.placeImportedImageButton?.addEventListener('click', placeImportedImageInActiveLayer);
      ctr.userImageSelect?.addEventListener('change', async () => { if (ctr.userImageSelect.value) { await setImportedImageFromSrc(ctr.userImageSelect.value); ctr.shapeType.value = 'importedImage'; updateShapeModeUI(); } });
      ctr.refreshUserImagesButton?.addEventListener('click', fetchUserServerImages);
      ctr.exportPaletteButton?.addEventListener('click', exportPalette);
      ctr.importPaletteButton?.addEventListener('click', importPalette);
      ctr.serverPaletteSelect?.addEventListener('change', () => { if (ctr.serverPaletteSelect.value && ctr.serverPaletteName) ctr.serverPaletteName.value = ctr.serverPaletteSelect.value; });
      ctr.gradientServerPaletteSelect?.addEventListener('change', () => { if (ctr.gradientServerPaletteSelect.value && ctr.gradientServerPaletteName) ctr.gradientServerPaletteName.value = ctr.gradientServerPaletteSelect.value; });
      ctr.serverLoadPaletteButton?.addEventListener('click', () => loadPalettePreset(ctr.serverPaletteSelect?.value, 'color'));
      ctr.serverSavePaletteButton?.addEventListener('click', () => savePalettePreset('color'));
      ctr.serverDeletePaletteButton?.addEventListener('click', () => deletePalettePreset(ctr.serverPaletteSelect?.value || ctr.serverPaletteName?.value, 'color'));
      ctr.gradientServerLoadPaletteButton?.addEventListener('click', () => loadPalettePreset(ctr.gradientServerPaletteSelect?.value, 'gradient'));
      ctr.gradientServerSavePaletteButton?.addEventListener('click', () => savePalettePreset('gradient'));
      ctr.gradientServerDeletePaletteButton?.addEventListener('click', () => deletePalettePreset(ctr.gradientServerPaletteSelect?.value || ctr.gradientServerPaletteName?.value, 'gradient'));
      ctr.serverGradientSelect?.addEventListener('change', () => {
        if (ctr.serverGradientSelect.value && ctr.serverGradientName) ctr.serverGradientName.value = ctr.serverGradientSelect.value;
      });
      ctr.serverLoadGradientButton?.addEventListener('click', () => loadGradientPreset(ctr.serverGradientSelect?.value));
      ctr.serverSaveGradientButton?.addEventListener('click', saveGradientPreset);
      ctr.serverDeleteGradientButton?.addEventListener('click', () => deleteGradientPreset(ctr.serverGradientSelect?.value || ctr.serverGradientName?.value));

      ctr.undoButton.addEventListener('click', undo);
      ctr.redoButton.addEventListener('click', redo);
      ctr.mandalaButton.addEventListener('click', () => {
        if (!activeLayer()) return;
        beginAlphaLockedEdit(activeLayer());
        saveLayerState();
        drawStamp(artCanvas.width / 2, artCanvas.height / 2);
        finalizeAlphaLockedEdit(activeLayer());
      });
      ctr.resetButton.addEventListener('click', resetActiveLayer);
      ctr.quickExportButton.addEventListener('click', exportPNG);
      ctr.exportButton.addEventListener('click', exportPNG);
      ctr.exportSettingsButton.addEventListener('click', exportProject);
      ctr.importSettingsButton.addEventListener('click', importProject);

      ctr.addLayerButton.addEventListener('click', () => addLayer());
      ctr.duplicateLayerButton?.addEventListener('click', duplicateActiveLayer);
      ctr.deleteLayerButton.addEventListener('click', deleteSelectedLayer);
      ctr.moveLayerUpButton.addEventListener('click', () => moveLayer('up'));
      ctr.moveLayerDownButton.addEventListener('click', () => moveLayer('down'));
      ctr.mergeLayersButton?.addEventListener('click', mergeCheckedLayers);
      ctr.activeLayerOpacity.addEventListener('input', () => {
        const layer = activeLayer();
        if (!layer) return;
        layer.opacity = parseFloat(ctr.activeLayerOpacity.value);
        renderLayerList();
        scheduleComposite();
      });
      ctr.activeLayerBlendMode.addEventListener('change', () => {
        const layer = activeLayer();
        if (!layer) return;
        layer.blendMode = ctr.activeLayerBlendMode.value;
        renderLayerList();
        scheduleComposite();
      });

      $$('.preset').forEach((button) => button.addEventListener('click', () => applyPreset(button.dataset.preset)));

      container.addEventListener('contextmenu', (event) => {
        if (hasClosedSelection()) event.preventDefault();
      });

      container.style.touchAction = 'none';

      container.addEventListener('pointerdown', (event) => {
        updatePointerPressure(event);
        lastPressure = currentPressure;
        if (event.pointerId !== undefined) {
          try { container.setPointerCapture(event.pointerId); } catch (error) {}
        }
        if (event.button === 2) {
          const p = snapPoint(pointerToCanvas(event));
          if (beginSelectionMove(p, event)) return;
          return;
        }
        if (event.button !== 0) return;
        const isSelectionToolClick = activeTool === 'lasso' || activeTool === 'ellipseSelect' || activeTool === 'rectSelect';
        if (!isSelectionToolClick || !hasClosedSelection() || !hasSelectionCombinationModifier(event)) {
          previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
        }
        if (zoomTool && !manualPan && !spacePan && activeTool !== 'pan') {
          event.preventDefault();
          zoomAtScreenPoint(event.clientX, event.clientY, (event.altKey || altDown) ? 1 / 1.22 : 1.22);
          return;
        }
        if (manualPan || spacePan || activeTool === 'pan') {
          isPanning = true;
          panStartX = event.clientX - offsetX;
          panStartY = event.clientY - offsetY;
          container.style.cursor = 'grabbing';
          return;
        }
        const p = snapPoint(pointerToCanvas(event));
        if (activeTool === 'lasso') {
          event.preventDefault();
          beginLasso(p, event);
          return;
        }
        if (activeTool === 'ellipseSelect' || activeTool === 'rectSelect') {
          event.preventDefault();
          beginShapeSelection(p, event, activeTool);
          return;
        }
        if (activeTool === 'gradient') {
          event.preventDefault();
          beginGradient(p);
          return;
        }
        if (activeTool === 'fill') {
          applyFillToolAt();
          return;
        }
        if (isShapeDrawingTool(activeTool)) {
          beginShapeTool(event, p);
          return;
        }
        if (!targetLayers().length && isTransformTool(activeTool)) {
          toast('Select a layer in the Layers panel.');
          return;
        }
        if (activeTool === 'move') {
          const hit = hitTestSelection(p, 'move');
          if (hit.type === 'inside') startLayerTransform('move', event, hit.type);
          return;
        }
        if (activeTool === 'rotate') {
          const hit = hitTestSelection(p, 'rotate');
          if (hit.type === 'inside') startLayerTransform('rotate', event, hit.type);
          return;
        }
        if (activeTool === 'scale') {
          const hit = hitTestSelection(p, 'scale');
          if (hit.type === 'corner') startLayerTransform('scale', event, hit.corner);
          else if (hit.type === 'inside') toast('Scale: use one of the 4 handles.');
          return;
        }
        drawing = true;
        beginAlphaLockedEdit(activeLayer());
        saveLayerState();
        lastX = p.x;
        lastY = p.y;
        smoothX = p.x;
        smoothY = p.y;
        drawStamp(p.x, p.y, currentPressure);
      });

      window.addEventListener('pointermove', (event) => {
        updatePointerPressure(event);
        if (isPanning) {
          offsetX = event.clientX - panStartX;
          offsetY = event.clientY - panStartY;
          updateTransform();
          previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
          return;
        }
        if (isTransformingLayer) {
          updateLayerTransform(event);
          return;
        }
        if (selectionMoveDragging) {
          const p = snapPoint(pointerToCanvas(event));
          updateSelectionMove(p);
          return;
        }
        if (!container.matches(':hover') && !drawing && !shapeToolState.isDrawingShape && !shapeSelectionDrawing) return;
        const p = snapPoint(pointerToCanvas(event));
        if (lassoDrawing) {
          updateLasso(p);
          return;
        }
        if (shapeSelectionDrawing) {
          updateShapeSelection(p, event);
          return;
        }
        if (gradientDrawing) {
          updateGradient(p);
          return;
        }
        if (shapeToolState.isDrawingShape) {
          updateShapeTool(p);
          return;
        }
        if (drawing) {
          drawInterpolatedStamp(p.x, p.y, currentPressure);
        } else if (drawShapeHoverPreview(p)) {
          return;
        } else if (activeTool === 'draw' || activeTool === 'erase') {
          drawPreview(p.x, p.y);
        } else {
          previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
          if (isTransformTool(activeTool) || transformPanelMode || hasClosedSelection()) drawSelectionOverlay();
        }
      });

      window.addEventListener('pointerup', (event) => {
        const wasDrawing = drawing;
        if (lassoDrawing) endLasso();
        if (shapeSelectionDrawing) endShapeSelection(event);
        if (selectionMoveDragging) endSelectionMove();
        if (gradientDrawing) endGradient();
        if (shapeToolState.isDrawingShape) endShapeTool();
        if (wasDrawing) finalizeAlphaLockedEdit(activeLayer());
        drawing = false;
        resetPointerPressure();
        smoothX = null;
        smoothY = null;
        isPanning = false;
        if (event.pointerId !== undefined) {
          try { container.releasePointerCapture(event.pointerId); } catch (error) {}
        }
        endLayerTransform();
        updateCanvasCursor();
      });
      window.addEventListener('pointercancel', () => {
        if (drawing) finalizeAlphaLockedEdit(activeLayer());
        drawing = false;
        resetPointerPressure();
        smoothX = null;
        smoothY = null;
        isPanning = false;
        endLayerTransform();
        updateCanvasCursor();
      });
      container.addEventListener('mouseleave', () => {
        if (!drawing) {
          previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
          if (isTransformTool(activeTool) || transformPanelMode || hasClosedSelection()) drawSelectionOverlay();
        }
      });


      container.addEventListener('wheel', (event) => {
        event.preventDefault();
        const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
        zoomAtScreenPoint(event.clientX, event.clientY, factor);
      }, { passive: false });

      container.addEventListener('dragover', (event) => {
        event.preventDefault();
        container.classList.add('dragover');
      });
      container.addEventListener('dragleave', () => container.classList.remove('dragover'));
      container.addEventListener('drop', (event) => {
        event.preventDefault();
        container.classList.remove('dragover');
        processImageFile(event.dataTransfer.files?.[0]);
      });

      const updateModifierStateFromKeyboardEvent = (event, isDown) => {
        const key = String(event.key || '');
        const code = String(event.code || '');
        if (key === 'Alt' || key === 'AltGraph' || code === 'AltLeft' || code === 'AltRight') altDown = isDown;
        if (key === 'Control' || code === 'ControlLeft' || code === 'ControlRight') ctrlDown = isDown;
        if (key === 'Meta' || code === 'MetaLeft' || code === 'MetaRight') metaDown = isDown;
        if (key === 'Shift' || code === 'ShiftLeft' || code === 'ShiftRight') shiftDown = isDown;
      };
      document.addEventListener('keydown', (event) => {
        updateModifierStateFromKeyboardEvent(event, true);
        if (event.key === 'Alt' || event.code === 'AltLeft' || event.code === 'AltRight') event.preventDefault();
      }, true);
      document.addEventListener('keyup', (event) => {
        updateModifierStateFromKeyboardEvent(event, false);
        if (event.key === 'Alt' || event.code === 'AltLeft' || event.code === 'AltRight') event.preventDefault();
      }, true);

      window.addEventListener('keydown', (event) => {
        updateModifierStateFromKeyboardEvent(event, true);
        if (isTypingInInput(event)) return;
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'c') { copySelectionToClipboard(); event.preventDefault(); return; }
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'v') { pasteClipboardAsLayer(); event.preventDefault(); return; }
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'x') { cutSelectionToClipboard(); event.preventDefault(); return; }
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'd') { clearSelection(); event.preventDefault(); return; }
        if (event.ctrlKey && event.key.toLowerCase() === 'z') { undo(); event.preventDefault(); return; }
        if (event.ctrlKey && event.key.toLowerCase() === 'y') { redo(); event.preventDefault(); return; }
        if ((event.key === 'b' || event.key === 'B')) { event.preventDefault(); setActiveTool('draw'); }
        if ((event.key === 'g' || event.key === 'G')) { event.preventDefault(); setActiveTool('erase'); }
        if ((event.key === 'f' || event.key === 'F')) { event.preventDefault(); setActiveTool('fill'); }
        if ((event.key === 'v' || event.key === 'V')) { event.preventDefault(); setActiveTool('move'); }
        if ((event.key === 'r' || event.key === 'R')) { event.preventDefault(); setActiveTool('rotate'); }
        if ((event.key === 'l' || event.key === 'L')) { event.preventDefault(); setActiveTool('lasso'); }
        if (event.code === 'Space' && !manualPan) { event.preventDefault(); spacePan = true; updateCanvasCursor(); }
        if (event.key === 'Alt') { event.preventDefault(); altDown = true; updateCanvasCursor(); }
        if (event.key === 'Control') { ctrlDown = true; updateCanvasCursor(); }
        if (event.key === 'Meta') { metaDown = true; updateCanvasCursor(); }
        if (event.key === 'Shift') { shiftDown = true; updateCanvasCursor(); }
        if (event.key.toLowerCase() === 'z' && !event.ctrlKey && !event.metaKey && !ctrlDown && !metaDown) { event.preventDefault(); zoomTool = true; updateCanvasCursor(); }
        if (event.key.toLowerCase() === 'm') { ctr.mandalaButton.click(); event.preventDefault(); }
        if (event.key.toLowerCase() === 'e') { ctr.resetButton.click(); event.preventDefault(); }
        if (event.key === 'Escape') { clearSelection(); event.preventDefault(); }
        if (event.key === 'Delete' || event.key === 'Backspace' || event.key === 'Del' || event.code === 'Delete') { if (hasClosedSelection()) clearSelectedPixels(); else deleteSelectedLayer(); event.preventDefault(); }
      });
      window.addEventListener('keyup', (event) => {
        updateModifierStateFromKeyboardEvent(event, false);
        if (isTypingInInput(event)) return;
        if (event.code === 'Space' && !manualPan) { spacePan = false; updateCanvasCursor(); }
        if (event.key === 'Alt') { event.preventDefault(); altDown = false; updateCanvasCursor(); }
        if (event.key === 'Control') { ctrlDown = false; updateCanvasCursor(); }
        if (event.key === 'Meta') { metaDown = false; updateCanvasCursor(); }
        if (event.key === 'Shift') { shiftDown = false; updateCanvasCursor(); }
        if (event.key.toLowerCase() === 'z') { zoomTool = false; updateCanvasCursor(); }
      });
      window.addEventListener('blur', () => {
        altDown = false;
        ctrlDown = false;
        metaDown = false;
        shiftDown = false;
        zoomTool = false;
        if (!isPanning && !selectionMoveDragging) updateCanvasCursor();
      });
      window.addEventListener('resize', fitCanvasToScreen);
      ctr.mobileMenu?.addEventListener('click', () => ctr.controls.classList.toggle('open'));
    }

    async function init() {
      initFonts();
      setupToolPanels();
      setupParamControls();
      initPalette();
      await refreshPalettePresets('');
      await refreshGradientPresets('');
      await fetchUserServerImages();
      renderImageLibrary();
      bindEvents();
      setBgColor(ctr.bgColor.value);
      setFixedColor(ctr.fixedColor.value);
      renderGradientColorSlots();
      if (ctr.gradientIntensityValue) ctr.gradientIntensityValue.textContent = `${Math.round(clamp(parseFloat(ctr.gradientIntensity?.value || '100'), 0, 100))}%`;
      await setCanvasRes(false);
      updateDisplays();
      setActiveTool('draw');
      updateCanvasCursor();
      toast('Generative Paint V3.2.0 Projects ready.');
    }


    window.GenerativePaintComfyAPI = {
      buildProject: () => currentProjectJSON(),
      createExportCanvas: (options = {}) => {
        compositeLayers();
        const includeBackground = options.includeBackground !== false;
        const out = document.createElement('canvas');
        out.width = artCanvas.width;
        out.height = artCanvas.height;
        const outCtx = out.getContext('2d');
        if (includeBackground) {
          outCtx.fillStyle = normalizeHex(ctr.bgColor?.value, '#050816');
          outCtx.fillRect(0, 0, out.width, out.height);
        }
        outCtx.drawImage(artCanvas, 0, 0);
        return out;
      },
      exportCompositeDataURL: (options = {}) => {
        return window.GenerativePaintComfyAPI.createExportCanvas(options).toDataURL('image/png');
      },
      getCanvasSize: () => ({ width: artCanvas.width, height: artCanvas.height }),
      loadProjectObject: async (project) => importProjectObject(project),
      setProjectName: (name) => {
        const safeName = String(name || '').trim();
        if (ctr.projectFileName) ctr.projectFileName.value = safeName;
        if (ctr.exportName && safeName) ctr.exportName.value = safeName;
      },
      getProjectName: () => ctr.projectFileName?.value || '',
      getCurrentSettings: () => currentProjectJSON().settings,
      getPalette: () => userPalette.filter(Boolean),
      isTransparentCanvas,
      setPalette: (colors = []) => {
        userPalette = Array(PALETTE_SIZE).fill(null).map((_, i) => colors[i] ? normalizeHex(colors[i], null) : null);
        savePalette();
        renderPalette();
        toast('Palette applied.');
      },
      applyExternalPreset: (preset) => {
        applyPresetData(preset, preset?.label || 'server');
      },
      getGradientSettings: collectGradientSettings,
      applyExternalGradient: applyGradientSettings,
      saveProjectToServer,
      toast
    };

    init().catch((error) => {
      console.error(error);
      alert('Error while launching Generative Paint V3.2.0. See the console.');
    });
  });
})();
