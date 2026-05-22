import { app } from "/scripts/app.js";

const ROUTE = "/generative_paint_projects";
const PREVIEW_MIN_HEIGHT = 220;
const PREVIEW_MAX_HEIGHT = 800;

function widget(node, name) {
  return (node.widgets || []).find((w) => w.name === name);
}

function safeProjectName(name) {
  const raw = String(name || "project").trim().replace(/\s+/g, "_");
  const safe = raw.replace(/[^a-zA-Z0-9_-]/g, "_").replace(/^[_-]+|[_-]+$/g, "");
  return safe || "project";
}

function effectiveProject(node) {
  const project = widget(node, "project")?.value || "__new__";
  const projectName = widget(node, "project_name")?.value || "project";
  return safeProjectName(project === "__new__" ? projectName : project);
}

function appUrl(node) {
  const url = new URL(`${window.location.origin}${ROUTE}`);
  const project = widget(node, "project")?.value || "__new__";
  const projectName = String(widget(node, "project_name")?.value || "project").trim();
  if (project !== "__new__" || (projectName && projectName !== "project")) {
    url.searchParams.set("project", effectiveProject(node));
  }
  url.searchParams.set("node_id", node.id);
  url.searchParams.set("format_mode", widget(node, "format_mode")?.value || "preset");
  url.searchParams.set("format_preset", widget(node, "format_preset")?.value || "1:1 — 2048x2048");
  url.searchParams.set("width", widget(node, "width")?.value || 2048);
  url.searchParams.set("height", widget(node, "height")?.value || 2048);
  url.searchParams.set("_", Date.now().toString());
  return url.toString();
}

async function getProjects() {
  const res = await fetch(`${ROUTE}/api/projects?_=${Date.now()}`);
  if (!res.ok) throw new Error("Impossible de lire les projets");
  const data = await res.json();
  return data.items || [];
}

function setComboValues(combo, values) {
  if (!combo) return;
  combo.options = combo.options || {};
  combo.options.values = values.slice();
  combo.values = values.slice();
  combo._values = values.slice();
  if (typeof combo.options.values === "function") combo.options.values = values.slice();
}

async function refreshProjectDropdown(node, selected = null) {
  const projectWidget = widget(node, "project");
  if (!projectWidget) return;
  const before = selected || projectWidget.value;
  let items = [];
  try {
    items = await getProjects();
  } catch (error) {
    console.warn("Generative Paint: project refresh failed", error);
  }
  const values = ["__new__", ...items.map((item) => item.name)];
  setComboValues(projectWidget, values);
  projectWidget.options = projectWidget.options || {};
  projectWidget.options.values = values.slice();
  if (values.includes(before)) {
    projectWidget.value = before;
  } else if (before && before !== "__new__" && values.includes(safeProjectName(before))) {
    projectWidget.value = safeProjectName(before);
  } else {
    projectWidget.value = "__new__";
  }
  
  await loadPreview(node);
}

async function loadPreview(node) {
  if (node._gpLoadingPreview) return;
  node._gpLoadingPreview = true;

  const name = effectiveProject(node);
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    node._gpPreview = img;
    node._gpLoadingPreview = false;
    node.imgs = null; // Nettoie le cache d'images LiteGraph résiduel
    refreshLayout(node);
  };
  img.onerror = () => {
    node._gpLoadingPreview = false;
    refreshLayout(node);
  };
  img.src = `${ROUTE}/api/project/image?name=${encodeURIComponent(name)}&_=${Date.now()}`;
}

function refreshLayout(node) {
  if (!node._gpDOMWidget) return;
  
  const nodeW = Math.max(300, Math.floor(node.size?.[0] || 520));
  const w = Math.max(260, nodeW - 24);
  
  let aspect = 1.0; 
  if (node._gpPreview && node._gpPreview.naturalWidth) {
    aspect = node._gpPreview.naturalHeight / node._gpPreview.naturalWidth;
  }
  
  const h = Math.max(PREVIEW_MIN_HEIGHT, Math.min(PREVIEW_MAX_HEIGHT, Math.floor(w * aspect)));

  if (node._gpWrapper) {
    node._gpWrapper.style.width = `${w}px`;
    node._gpWrapper.style.height = `${h}px`;
  }
  if (node._gpCanvas) {
    node._gpCanvas.style.width = `${w}px`;
    node._gpCanvas.style.height = `${h}px`;
  }
  
  node._gpDOMWidget.computeSize = () => [w, h + 20];
  drawPreviewDOM(node);
  node.setDirtyCanvas?.(true, true);
}

function drawPreviewDOM(node) {
  const canvas = node._gpCanvas;
  if (!canvas || !canvas.isConnected) return;
  
  const rect = canvas.getBoundingClientRect();
  const cssW = Math.max(1, Math.round(rect.width || parseFloat(canvas.style.width)));
  const cssH = Math.max(1, Math.round(rect.height || parseFloat(canvas.style.height)));
  
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
  }
  
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);
  
  ctx.fillStyle = "#181b20";
  ctx.fillRect(0, 0, cssW, cssH);

  const img = node._gpPreview;
  if (!img || !img.complete || img.naturalWidth === 0) {
    ctx.fillStyle = "#8b949e";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillText("Prévisualisation indisponible", cssW / 2, cssH / 2);
    return;
  }

  const scale = Math.max(0.001, Math.min((cssW - 16) / img.width, (cssH - 32) / img.height, 1));
  const dw = Math.max(1, Math.round(img.width * scale));
  const dh = Math.max(1, Math.round(img.height * scale));
  const dx = (cssW - dw) / 2;
  const dy = (cssH - dh - 20) / 2;

  ctx.fillStyle = "#0f1115";
  ctx.fillRect(dx, dy, dw, dh);
  const cell = 12;
  for (let yy = 0; yy < dh; yy += cell) {
    for (let xx = 0; xx < dw; xx += cell) {
      ctx.fillStyle = ((Math.floor(xx / cell) + Math.floor(yy / cell)) % 2 === 0) ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.01)";
      ctx.fillRect(dx + xx, dy + yy, Math.min(cell, dw - xx), Math.min(cell, dh - yy));
    }
  }

  ctx.drawImage(img, dx, dy, dw, dh);
  
  ctx.fillStyle = "#edf2ff";
  ctx.font = "11px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.fillText(`${img.width} × ${img.height}`, cssW / 2, cssH - 6);
}

app.registerExtension({
  name: "orion4d.generative.paint.projects",
  async beforeRegisterNodeDef(nodeType, nodeData) {
    if (nodeData.name !== "Orion4DGenerativePaintProjects") return;

    const onNodeCreated = nodeType.prototype.onNodeCreated;
    nodeType.prototype.onNodeCreated = function () {
      const r = onNodeCreated?.apply(this, arguments);
      this.size = [Math.max(this.size?.[0] || 420, 520), Math.max(this.size?.[1] || 320, 560)];

      const projectWidget = widget(this, "project");
      const projectNameWidget = widget(this, "project_name");
      if (projectWidget) {
        projectWidget.callback = () => {
          if (projectWidget.value && projectWidget.value !== "__new__" && projectNameWidget) {
            projectNameWidget.value = projectWidget.value;
          }
          loadPreview(this);
        };
      }
      if (projectNameWidget) {
        projectNameWidget.callback = () => loadPreview(this);
      }

      this.addWidget("button", "Open App", null, () => {
        window.open(appUrl(this), "_blank");
      });

      this.addWidget("button", "Refresh Projects", null, async () => {
        await refreshProjectDropdown(this, effectiveProject(this));
      });

      this.addWidget("button", "New Project", null, () => {
        const projectW = widget(this, "project");
        const nameW = widget(this, "project_name");
        if (projectW) projectW.value = "__new__";
        if (nameW) nameW.value = `project_${new Date().toISOString().slice(0, 19).replace(/[T:]/g, "-")}`;
        this._gpPreview = null;
        this.imgs = null;
        refreshLayout(this);
      });

      const previewCanvas = document.createElement("canvas");
      previewCanvas.style.cssText = "display:block;background:#181b20;border-radius:6px;max-width:100%;touch-action:none;";

      const previewWrapper = document.createElement("div");
      previewWrapper.style.cssText = "width:100%;height:240px;overflow:hidden;box-sizing:border-box;margin-top:8px;padding:0;contain:layout paint size;display:flex;align-items:flex-start;justify-content:center;";
      previewWrapper.appendChild(previewCanvas);

      this._gpCanvas = previewCanvas;
      this._gpWrapper = previewWrapper;

      if (typeof this.addDOMWidget === "function") {
        this._gpDOMWidget = this.addDOMWidget("gp_preview_widget", "preview", previewWrapper, {
          serialize: false,
          hideOnZoom: false,
        });
        this._gpDOMWidget.serialize = false;
      }

      try {
        const channel = new BroadcastChannel("orion4d_gp_projects");
        channel.onmessage = (event) => {
          const data = event.data || {};
          if (data.type === "project_saved" || data.type === "project_deleted") {
            if (data.type === "project_saved" && projectNameWidget) projectNameWidget.value = data.name;
            refreshProjectDropdown(this, data.type === "project_saved" ? data.name : null);
          }
        };
        this._gpBroadcastChannel = channel;
      } catch (error) {
        console.warn("BroadcastChannel indisponible", error);
      }

      window.addEventListener("storage", (event) => {
        if (event.key !== "orion4d_gp_projects_event" || !event.newValue) return;
        try {
          const data = JSON.parse(event.newValue);
          if (data.type === "project_saved" || data.type === "project_deleted") {
            if (data.type === "project_saved" && projectNameWidget) projectNameWidget.value = data.name;
            refreshProjectDropdown(this, data.type === "project_saved" ? data.name : null);
          }
        } catch (error) {
          console.warn("Generative Paint: storage event invalide", error);
        }
      });

      window.addEventListener("focus", () => loadPreview(this));
      
      setTimeout(() => refreshProjectDropdown(this, effectiveProject(this)), 250);
      return r;
    };

    const onResize = nodeType.prototype.onResize;
    nodeType.prototype.onResize = function (size) {
      const ret = onResize?.apply(this, arguments);
      refreshLayout(this);
      return ret;
    };

    //  Empêche le système réactif d'affichage automatique de ComfyUI d'ajouter sa propre preview
    const onExecuted = nodeType.prototype.onExecuted;
    nodeType.prototype.onExecuted = function (message) {
      const ret = onExecuted?.apply(this, arguments);
      if (message?.images?.length) message.images.length = 0;
      if (message?.ui?.images?.length) message.ui.images.length = 0;
      this.imgs = null;
      loadPreview(this);
      return ret;
    };
  }
});