import ast
import base64
import importlib.util
import io
import json
import time
import traceback
import uuid
from pathlib import Path
from typing import Any, Dict, List, Tuple

import numpy as np
from PIL import Image
import torch

try:
    import folder_paths
except Exception:
    folder_paths = None

try:
    from server import PromptServer
except Exception:
    PromptServer = None

try:
    from aiohttp import web
except Exception:
    web = None

ROOT = Path(__file__).resolve().parent
WEB_DIR = ROOT / "web"
PROJECTS_DIR = ROOT / "projects"
PRESETS_DIR = ROOT / "presets"
PALETTES_DIR = ROOT / "palettes"
FONTS_DIR = ROOT / "fonts"
USER_IMAGES_DIR = ROOT / "user_images"
GRADIENTS_DIR = ROOT / "gradient"
EFFECTS_DIR = ROOT / "effects"

for directory in (PROJECTS_DIR, PRESETS_DIR, PALETTES_DIR, FONTS_DIR, USER_IMAGES_DIR, GRADIENTS_DIR, EFFECTS_DIR):
    directory.mkdir(parents=True, exist_ok=True)

FORMAT_PRESETS = {
    "1:1 — 2048x2048": (2048, 2048),
    "16:9 — 3840x2160": (3840, 2160),
    "9:16 — 2160x3840": (2160, 3840),
    "4:5 — 2160x2700": (2160, 2700),
    "3:2 — 3000x2000": (3000, 2000),
}


def safe_name(name: str, fallback: str = "project") -> str:
    raw = str(name or fallback).strip().replace(" ", "_")
    safe = "".join(c if c.isalnum() or c in "-_" else "_" for c in raw).strip("._-")[:96]
    return safe or fallback


def decode_data_url(data_url: str) -> bytes:
    if not isinstance(data_url, str) or "," not in data_url:
        raise ValueError("data URL invalide")
    return base64.b64decode(data_url.split(",", 1)[1])


def png_data_url(path: Path) -> str:
    raw = path.read_bytes()
    return "data:image/png;base64," + base64.b64encode(raw).decode("ascii")


def project_paths(name: str) -> Dict[str, Path]:
    stem = safe_name(name, "project")
    return {
        "png": PROJECTS_DIR / f"{stem}.png",
        "json": PROJECTS_DIR / f"{stem}.gpaint.json",
        "stem": stem,
    }


def resolve_target_size(format_mode: str, format_preset: str, width: int, height: int) -> Tuple[int, int]:
    if format_mode == "manual":
        return max(64, int(width)), max(64, int(height))
    return FORMAT_PRESETS.get(format_preset, (2048, 2048))


def read_json(path: Path, default=None):
    if default is None:
        default = {}
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def write_json(path: Path, data: Dict[str, Any]):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


def file_signature(path: Path) -> str:
    if not path.exists():
        return "missing"
    stat = path.stat()
    return f"{stat.st_size}:{stat.st_mtime_ns}"


def blank_rgba(width: int, height: int, bg: str) -> Image.Image:
    colors = {
        "transparent": (0, 0, 0, 0),
        "black": (0, 0, 0, 255),
        "white": (255, 255, 255, 255),
    }
    return Image.new("RGBA", (int(width), int(height)), colors.get(bg, (0, 0, 0, 255)))


def rgba_to_rgb(img: Image.Image, fallback_bg: str) -> Image.Image:
    rgba = img.convert("RGBA")
    bg_color = (255, 255, 255, 255) if fallback_bg == "white" else (0, 0, 0, 255)
    bg = Image.new("RGBA", rgba.size, bg_color)
    bg.alpha_composite(rgba)
    return bg.convert("RGB")


def pil_to_tensor(img: Image.Image) -> torch.Tensor:
    arr = np.asarray(img.convert("RGB")).astype(np.float32) / 255.0
    return torch.from_numpy(arr)[None,]


def pil_to_rgba_tensor(img: Image.Image) -> torch.Tensor:
    arr = np.asarray(img.convert("RGBA")).astype(np.float32) / 255.0
    return torch.from_numpy(arr)[None,]


def save_temp_preview(img: Image.Image, project_name: str) -> Dict[str, str]:
    filename = f"{safe_name(project_name)}_{uuid.uuid4().hex[:8]}.png"
    if folder_paths is not None:
        temp_dir = Path(folder_paths.get_temp_directory())
        subfolder = "orion4d_generative_paint_projects"
        target = temp_dir / subfolder
        target.mkdir(parents=True, exist_ok=True)
        img.save(target / filename)
        return {"filename": filename, "subfolder": subfolder, "type": "temp"}
    target = ROOT / "_temp_preview"
    target.mkdir(exist_ok=True)
    img.save(target / filename)
    return {"filename": filename, "subfolder": str(target), "type": "output"}


def list_project_names() -> List[str]:
    names = set()
    for path in PROJECTS_DIR.glob("*.gpaint.json"):
        names.add(path.stem.replace(".gpaint", ""))
    for path in PROJECTS_DIR.glob("*.png"):
        names.add(path.stem)
    return sorted(names, key=str.lower)


def project_choices() -> List[str]:
    return ["__new__"] + list_project_names()


def project_info(name: str) -> Dict[str, Any]:
    paths = project_paths(name)
    info = {
        "name": paths["stem"],
        "has_image": paths["png"].exists(),
        "has_json": paths["json"].exists(),
        "image_signature": file_signature(paths["png"]),
        "json_signature": file_signature(paths["json"]),
        "updated_at": None,
        "width": None,
        "height": None,
        "image_url": f"/generative_paint_projects/api/project/image?name={paths['stem']}",
    }
    mtimes = [p.stat().st_mtime for p in (paths["png"], paths["json"]) if p.exists()]
    if mtimes:
        info["updated_at"] = max(mtimes)
    if paths["png"].exists():
        try:
            with Image.open(paths["png"]) as img:
                info["width"], info["height"] = img.size
        except Exception:
            pass
    if (info["width"] is None or info["height"] is None) and paths["json"].exists():
        data = read_json(paths["json"], {})
        canvas = data.get("canvas", {}) if isinstance(data, dict) else {}
        info["width"] = canvas.get("width")
        info["height"] = canvas.get("height")
    return info


def list_projects() -> List[Dict[str, Any]]:
    return [project_info(name) for name in list_project_names()]


def list_preset_files() -> List[Dict[str, Any]]:
    items = []
    for path in sorted(PRESETS_DIR.glob("*.json")):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
            items.append({"name": path.stem, "file": path.name, "label": data.get("label", path.stem), "data": data})
        except Exception:
            continue
    return items



def normalize_palette_data(data: Any, name: str = "palette") -> Dict[str, Any]:
    if isinstance(data, list):
        colors = data
        label = name
    elif isinstance(data, dict):
        colors = data.get("colors", data.get("palette", []))
        label = data.get("label", name)
    else:
        colors = []
        label = name
    clean_colors = []
    for color in colors[:64]:
        if isinstance(color, str):
            value = color.strip()
            if len(value) in (4, 7) and value.startswith("#"):
                clean_colors.append(value)
    return {"label": label or name, "colors": clean_colors, "updatedAt": time.strftime("%Y-%m-%dT%H:%M:%S")}


def list_palette_files() -> List[Dict[str, Any]]:
    items = []
    for path in sorted(PALETTES_DIR.glob("*.json")):
        try:
            raw = json.loads(path.read_text(encoding="utf-8"))
            data = normalize_palette_data(raw, path.stem)
            items.append({"name": path.stem, "file": path.name, "label": data.get("label", path.stem), "colors": data.get("colors", [])})
        except Exception:
            continue
    return items


def normalize_gradient_data(data: Any, name: str = "gradient") -> Dict[str, Any]:
    if not isinstance(data, dict):
        data = {}
    allowed_modes = {"colorTransparent", "two", "three"}
    allowed_shapes = {"linear", "radial", "angular", "reflected", "diamond"}
    mode = data.get("mode", "two")
    shape = data.get("shape", "linear")
    colors = data.get("colors", [])
    if not isinstance(colors, list):
        colors = []
    clean_colors = []
    for color in colors[:3]:
        if isinstance(color, str):
            value = color.strip()
            if len(value) in (4, 7) and value.startswith("#"):
                clean_colors.append(value)
    while len(clean_colors) < 3:
        clean_colors.append(["#ffffff", "#000000", "#ff00ff"][len(clean_colors)])
    return {
        "label": data.get("label", name) or name,
        "mode": mode if mode in allowed_modes else "two",
        "shape": shape if shape in allowed_shapes else "linear",
        "colors": clean_colors[:3],
        "updatedAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
    }


def list_gradient_files() -> List[Dict[str, Any]]:
    items = []
    for path in sorted(GRADIENTS_DIR.glob("*.json")):
        try:
            data = normalize_gradient_data(json.loads(path.read_text(encoding="utf-8")), path.stem)
            items.append({
                "name": path.stem,
                "file": path.name,
                "label": data.get("label", path.stem),
                "mode": data.get("mode", "two"),
                "shape": data.get("shape", "linear"),
                "colors": data.get("colors", []),
            })
        except Exception:
            continue
    return items

def list_font_files() -> List[Dict[str, str]]:
    allowed = {".ttf", ".otf", ".woff", ".woff2"}
    items = []
    for path in sorted(FONTS_DIR.iterdir()):
        if path.is_file() and path.suffix.lower() in allowed:
            items.append({"file": path.name, "name": path.stem, "url": f"/generative_paint_projects/api/font/{path.name}"})
    return items

def list_user_images() -> List[Dict[str, str]]:
    allowed = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
    items = []
    for path in sorted(USER_IMAGES_DIR.iterdir()):
        if path.is_file() and path.suffix.lower() in allowed:
            items.append({
                "file": path.name,
                "name": path.stem,
                "url": f"/generative_paint_projects/api/user_image/{path.name}",
            })
    return items


EFFECT_SCRIPT_PATTERNS = (
    "*.gp_effect.js", "*.gp_effect.py",
    "*.gp-effect.js", "*.gp-effect.py",
    "effect_*.js", "effect_*.py",
    "gp_effect_*.js", "gp_effect_*.py",
)


def _effect_roots() -> List[Tuple[str, Path]]:
    # Root is intentionally supported because user effect scripts are meant to be easy to drop
    # next to this custom node. The effects/ subfolder is also supported for cleaner projects.
    return [("root", ROOT), ("effects", EFFECTS_DIR)]


def _dedupe_effect_paths(paths: List[Tuple[str, Path]]) -> List[Tuple[str, Path]]:
    seen = set()
    out = []
    for scope, path in paths:
        key = str(path.resolve())
        if key in seen:
            continue
        seen.add(key)
        out.append((scope, path))
    return out


def effect_script_paths() -> List[Tuple[str, Path]]:
    found = []
    for scope, base in _effect_roots():
        if not base.exists() or not base.is_dir():
            continue
        for pattern in EFFECT_SCRIPT_PATTERNS:
            found.extend((scope, path) for path in sorted(base.glob(pattern)) if path.is_file())
    return _dedupe_effect_paths(found)


def effect_id(scope: str, path: Path) -> str:
    return f"{scope}:{path.name}"


def resolve_effect_script(identifier: str, expected_suffix: str | None = None) -> Path:
    ident = str(identifier or "")
    for scope, path in effect_script_paths():
        if ident in {effect_id(scope, path), path.name, path.stem}:
            if expected_suffix and path.suffix.lower() != expected_suffix.lower():
                raise ValueError("Effect script type mismatch")
            return path
    raise FileNotFoundError("Effect script not found")


def _metadata_from_sidecar(path: Path) -> Dict[str, Any]:
    for sidecar in (path.with_suffix(path.suffix + ".json"), path.with_suffix(".json")):
        if sidecar.exists() and sidecar.is_file():
            try:
                data = json.loads(sidecar.read_text(encoding="utf-8"))
                return data if isinstance(data, dict) else {}
            except Exception:
                return {}
    return {}


def _metadata_from_python(path: Path) -> Dict[str, Any]:
    try:
        tree = ast.parse(path.read_text(encoding="utf-8"))
        for node in tree.body:
            if isinstance(node, ast.Assign):
                for target in node.targets:
                    if isinstance(target, ast.Name) and target.id in {"EFFECT", "GP_EFFECT", "METADATA"}:
                        value = ast.literal_eval(node.value)
                        return value if isinstance(value, dict) else {}
    except Exception:
        return {}
    return {}


def _metadata_from_javascript(path: Path) -> Dict[str, Any]:
    try:
        text = path.read_text(encoding="utf-8", errors="ignore")
    except Exception:
        return {}
    markers = ("// GP_EFFECT_META:", "// GP_EFFECT:", "/* GP_EFFECT_META:")
    for line in text.splitlines()[:40]:
        stripped = line.strip()
        for marker in markers:
            if stripped.startswith(marker):
                raw = stripped[len(marker):].strip()
                if raw.endswith("*/"):
                    raw = raw[:-2].strip()
                try:
                    data = json.loads(raw)
                    return data if isinstance(data, dict) else {}
                except Exception:
                    return {}
    return {}


def effect_metadata(path: Path) -> Dict[str, Any]:
    data = _metadata_from_sidecar(path)
    if not data and path.suffix.lower() == ".py":
        data = _metadata_from_python(path)
    if not data and path.suffix.lower() == ".js":
        data = _metadata_from_javascript(path)
    data = data if isinstance(data, dict) else {}
    return {
        "label": str(data.get("label") or data.get("name") or path.stem),
        "description": str(data.get("description") or ""),
        "params": data.get("params") if isinstance(data.get("params"), list) else [],
    }


def list_effect_files() -> List[Dict[str, Any]]:
    items = []
    for scope, path in effect_script_paths():
        meta = effect_metadata(path)
        items.append({
            "id": effect_id(scope, path),
            "name": path.stem,
            "file": path.name,
            "scope": scope,
            "type": "javascript" if path.suffix.lower() == ".js" else "python",
            "label": meta.get("label") or path.stem,
            "description": meta.get("description", ""),
            "params": meta.get("params", []),
        })
    return sorted(items, key=lambda item: (item["type"], item["label"].lower()))


def image_to_data_url(img: Image.Image) -> str:
    buffer = io.BytesIO()
    img.convert("RGBA").save(buffer, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode("ascii")


def _load_python_effect(path: Path):
    module_name = f"gp_effect_{safe_name(path.stem, 'effect')}_{abs(hash(str(path.resolve())))}"
    spec = importlib.util.spec_from_file_location(module_name, path)
    if spec is None or spec.loader is None:
        raise RuntimeError("Unable to load effect module")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def run_python_effect(path: Path, image_data: str, params: Dict[str, Any]) -> Image.Image:
    raw = decode_data_url(image_data)
    img = Image.open(io.BytesIO(raw)).convert("RGBA")
    module = _load_python_effect(path)
    apply_fn = getattr(module, "apply", None) or getattr(module, "apply_effect", None)
    if not callable(apply_fn):
        raise RuntimeError("Python effect must expose apply(image, params) or apply_effect(image, params)")
    result = apply_fn(img, params or {})
    if result is None:
        result = img
    if isinstance(result, Image.Image):
        return result.convert("RGBA")
    if isinstance(result, np.ndarray):
        return Image.fromarray(result.astype("uint8")).convert("RGBA")
    raise RuntimeError("Python effect must return a PIL.Image, numpy array, or None")


def mask_from_alpha(img: Image.Image) -> torch.Tensor:
    rgba = img.convert("RGBA")
    alpha = np.asarray(rgba.getchannel("A")).astype(np.float32) / 255.0
    mask = 1.0 - alpha
    return torch.from_numpy(mask)


def make_project_from_png(name: str, path: Path) -> Dict[str, Any]:
    with Image.open(path) as img:
        width, height = img.size
    return {
        "app": "Generative Paint",
        "version": "2.0",
        "savedAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
        "canvasRatio": "comfy",
        "canvas": {"width": width, "height": height, "background": "#050816"},
        "settings": {
            "bgColor": "#050816", "fixedColor": "#ffffff", "colorMode": "fixed", "shapeType": "rect",
            "textShapeInput": "Art", "textFontFamily": "system-ui, sans-serif", "symmetryMode": "none",
            "params": {}, "randomParams": {}, "randomRanges": {}, "hslHue": 0,
        },
        "palette": [],
        "imageLibrary": [],
        "importedImage": None,
        "activeLayerIndex": 0,
        "layers": [{"id": 1, "name": name, "visible": True, "opacity": 1, "blendMode": "source-over", "png": png_data_url(path)}],
    }


if PromptServer is not None and web is not None:
    routes = PromptServer.instance.routes

    @routes.get("/generative_paint_projects")
    async def generative_paint_index(request):
        return web.FileResponse(WEB_DIR / "generative_paint_comfy.html")

    @routes.get(r"/generative_paint_projects/static/{name}")
    async def generative_paint_static(request):
        name = request.match_info.get("name", "")
        path = WEB_DIR / name
        if not path.exists() or not path.is_file() or path.parent != WEB_DIR:
            raise web.HTTPNotFound()
        return web.FileResponse(path)

    @routes.get("/generative_paint_projects/api/projects")
    async def api_projects(request):
        return web.json_response({"items": list_projects()})

    @routes.get("/generative_paint_projects/api/project")
    async def api_project_get(request):
        name = safe_name(request.query.get("name", "project"), "project")
        paths = project_paths(name)
        data = None
        if paths["json"].exists():
            data = read_json(paths["json"], {})
        elif paths["png"].exists():
            data = make_project_from_png(name, paths["png"])
        return web.json_response({"ok": True, "name": paths["stem"], "project_data": data, "info": project_info(name)})

    @routes.post("/generative_paint_projects/api/project")
    async def api_project_save(request):
        payload = await request.json()
        name = safe_name(payload.get("name", "project"), "project")
        paths = project_paths(name)
        image_data = payload.get("image_data")
        project_data = payload.get("project_data")
        if image_data:
            raw = decode_data_url(image_data)
            img = Image.open(io.BytesIO(raw)).convert("RGBA")
            img.save(paths["png"])
        if project_data is not None:
            if isinstance(project_data, str):
                project_data = json.loads(project_data)
            if isinstance(project_data, dict):
                project_data.setdefault("app", "Generative Paint")
                project_data["savedAt"] = time.strftime("%Y-%m-%dT%H:%M:%S")
            write_json(paths["json"], project_data)
        return web.json_response({"ok": True, "name": name, "info": project_info(name), "projects": list_projects()})

    @routes.delete("/generative_paint_projects/api/project")
    async def api_project_delete(request):
        name = safe_name(request.query.get("name", ""), "project")
        paths = project_paths(name)
        deleted = []
        for key in ("png", "json"):
            if paths[key].exists():
                paths[key].unlink()
                deleted.append(key)
        return web.json_response({"ok": True, "name": name, "deleted": deleted, "projects": list_projects()})

    @routes.get("/generative_paint_projects/api/project/image")
    async def api_project_image(request):
        name = safe_name(request.query.get("name", "project"), "project")
        path = project_paths(name)["png"]
        if not path.exists():
            raise web.HTTPNotFound()
        return web.FileResponse(path)

    @routes.get("/generative_paint_projects/api/presets")
    async def api_presets(request):
        return web.json_response({"items": list_preset_files()})

    @routes.get("/generative_paint_projects/api/preset")
    async def api_preset_get(request):
        name = safe_name(request.query.get("name", ""), "preset")
        path = PRESETS_DIR / f"{name}.json"
        if not path.exists():
            raise web.HTTPNotFound()
        return web.json_response({"ok": True, "name": name, "preset_data": read_json(path, {})})

    @routes.post("/generative_paint_projects/api/preset")
    async def api_preset_save(request):
        payload = await request.json()
        name = safe_name(payload.get("name", "preset"), "preset")
        data = payload.get("preset_data", payload.get("data", {})) or {}
        if isinstance(data, str):
            data = json.loads(data)
        if isinstance(data, dict):
            data.setdefault("label", name)
            data["updatedAt"] = time.strftime("%Y-%m-%dT%H:%M:%S")
        write_json(PRESETS_DIR / f"{name}.json", data)
        return web.json_response({"ok": True, "name": name, "presets": list_preset_files()})

    @routes.delete("/generative_paint_projects/api/preset")
    async def api_preset_delete(request):
        name = safe_name(request.query.get("name", ""), "preset")
        path = PRESETS_DIR / f"{name}.json"
        deleted = False
        if path.exists():
            path.unlink()
            deleted = True
        return web.json_response({"ok": True, "name": name, "deleted": deleted, "presets": list_preset_files()})


    @routes.get("/generative_paint_projects/api/palettes")
    async def api_palettes(request):
        return web.json_response({"items": list_palette_files()})

    @routes.get("/generative_paint_projects/api/palette")
    async def api_palette_get(request):
        name = safe_name(request.query.get("name", ""), "palette")
        path = PALETTES_DIR / f"{name}.json"
        if not path.exists():
            raise web.HTTPNotFound()
        return web.json_response({"ok": True, "name": name, "palette_data": normalize_palette_data(read_json(path, {}), name)})

    @routes.post("/generative_paint_projects/api/palette")
    async def api_palette_save(request):
        payload = await request.json()
        name = safe_name(payload.get("name", "palette"), "palette")
        data = payload.get("palette_data", payload.get("colors", payload.get("data", [])))
        if isinstance(data, str):
            data = json.loads(data)
        palette = normalize_palette_data(data, name)
        write_json(PALETTES_DIR / f"{name}.json", palette)
        return web.json_response({"ok": True, "name": name, "palette": palette, "palettes": list_palette_files()})

    @routes.delete("/generative_paint_projects/api/palette")
    async def api_palette_delete(request):
        name = safe_name(request.query.get("name", ""), "palette")
        path = PALETTES_DIR / f"{name}.json"
        deleted = False
        if path.exists():
            path.unlink()
            deleted = True
        return web.json_response({"ok": True, "name": name, "deleted": deleted, "palettes": list_palette_files()})


    @routes.get("/generative_paint_projects/api/gradients")
    async def api_gradients(request):
        return web.json_response({"items": list_gradient_files()})

    @routes.get("/generative_paint_projects/api/gradient")
    async def api_gradient_get(request):
        name = safe_name(request.query.get("name", ""), "gradient")
        path = GRADIENTS_DIR / f"{name}.json"
        if not path.exists():
            raise web.HTTPNotFound()
        return web.json_response({"ok": True, "name": name, "gradient_data": normalize_gradient_data(read_json(path, {}), name)})

    @routes.post("/generative_paint_projects/api/gradient")
    async def api_gradient_save(request):
        payload = await request.json()
        name = safe_name(payload.get("name", "gradient"), "gradient")
        data = payload.get("gradient_data", payload.get("data", {})) or {}
        if isinstance(data, str):
            data = json.loads(data)
        gradient = normalize_gradient_data(data, name)
        write_json(GRADIENTS_DIR / f"{name}.json", gradient)
        return web.json_response({"ok": True, "name": name, "gradient": gradient, "gradients": list_gradient_files()})

    @routes.delete("/generative_paint_projects/api/gradient")
    async def api_gradient_delete(request):
        name = safe_name(request.query.get("name", ""), "gradient")
        path = GRADIENTS_DIR / f"{name}.json"
        deleted = False
        if path.exists():
            path.unlink()
            deleted = True
        return web.json_response({"ok": True, "name": name, "deleted": deleted, "gradients": list_gradient_files()})

    @routes.get("/generative_paint_projects/api/fonts")
    async def api_fonts(request):
        return web.json_response({"items": list_font_files()})

    @routes.get(r"/generative_paint_projects/api/font/{name}")
    async def api_font(request):
        name = request.match_info.get("name", "")
        path = FONTS_DIR / name
        if not path.exists() or not path.is_file() or path.parent != FONTS_DIR:
            raise web.HTTPNotFound()
        return web.FileResponse(path)

    @routes.get("/generative_paint_projects/api/user_images")
    async def api_user_images(request):
        return web.json_response({"items": list_user_images()})

    @routes.get(r"/generative_paint_projects/api/user_image/{name}")
    async def api_user_image(request):
        name = request.match_info.get("name", "")
        path = USER_IMAGES_DIR / name
        if not path.exists() or not path.is_file() or path.parent != USER_IMAGES_DIR:
            raise web.HTTPNotFound()
        return web.FileResponse(path)


    @routes.get("/generative_paint_projects/api/effects")
    async def api_effects(request):
        return web.json_response({"items": list_effect_files()})

    @routes.get("/generative_paint_projects/api/effect/script")
    async def api_effect_script(request):
        name = request.query.get("name", "")
        try:
            path = resolve_effect_script(name, ".js")
        except FileNotFoundError:
            raise web.HTTPNotFound()
        except ValueError:
            raise web.HTTPBadRequest(text="Effect script type mismatch")
        return web.FileResponse(path)

    @routes.post("/generative_paint_projects/api/effect/python")
    async def api_effect_python(request):
        try:
            payload = await request.json()
            name = payload.get("name", "")
            params = payload.get("params", {})
            if not isinstance(params, dict):
                params = {}
            image_data = payload.get("image_data", "")
            path = resolve_effect_script(name, ".py")
            out = run_python_effect(path, image_data, params)
            return web.json_response({"ok": True, "image_data": image_to_data_url(out), "effect": path.name})
        except FileNotFoundError:
            raise web.HTTPNotFound()
        except ValueError as error:
            raise web.HTTPBadRequest(text=str(error))
        except Exception as error:
            traceback.print_exc()
            return web.json_response({"ok": False, "error": str(error)}, status=500)


class Orion4DGenerativePaintProjects:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "project": (project_choices(), {"default": "__new__"}),
                "project_name": ("STRING", {"default": "project", "multiline": False}),
                "format_mode": (["preset", "manual"], {"default": "preset"}),
                "format_preset": (list(FORMAT_PRESETS.keys()), {"default": "1:1 — 2048x2048"}),
                "width": ("INT", {"default": 2048, "min": 64, "max": 8192, "step": 1}),
                "height": ("INT", {"default": 2048, "min": 64, "max": 8192, "step": 1}),
                "fallback_bg": (["black", "white", "transparent"], {"default": "black"}),
            }
        }

    RETURN_TYPES = ("IMAGE", "IMAGE", "MASK")
    RETURN_NAMES = ("image", "rgba", "mask")
    FUNCTION = "run"
    CATEGORY = "Orion4D_GenerativePaint"

    @staticmethod
    def effective_project(project: str, project_name: str) -> str:
        return safe_name(project_name if project in (None, "", "__new__") else project, "project")

    @classmethod
    def IS_CHANGED(cls, project, project_name, format_mode, format_preset, width, height, fallback_bg):
        # Existing projects are size-authoritative: changing the node format must not resize them.
        # The node format is only used while creating a brand-new project with no saved files yet.
        name = cls.effective_project(project, project_name)
        paths = project_paths(name)
        if paths["png"].exists():
            return f"{name}|{file_signature(paths['png'])}|{fallback_bg}"
        if paths["json"].exists():
            data = read_json(paths["json"], {})
            canvas = data.get("canvas", {}) if isinstance(data, dict) else {}
            jw = canvas.get("width", "?")
            jh = canvas.get("height", "?")
            return f"{name}|{file_signature(paths['json'])}|{jw}x{jh}|{fallback_bg}"
        tw, th = resolve_target_size(format_mode, format_preset, width, height)
        return f"{name}|new|{tw}x{th}|{fallback_bg}"

    def run(self, project, project_name, format_mode, format_preset, width, height, fallback_bg):
        name = self.effective_project(project, project_name)
        tw, th = resolve_target_size(format_mode, format_preset, width, height)
        paths = project_paths(name)
        png = paths["png"]
        if png.exists():
            img = Image.open(png).convert("RGBA")
        elif paths["json"].exists():
            data = read_json(paths["json"], {})
            canvas = data.get("canvas", {}) if isinstance(data, dict) else {}
            jw = canvas.get("width")
            jh = canvas.get("height")
            if isinstance(jw, (int, float)) and isinstance(jh, (int, float)) and jw > 0 and jh > 0:
                img = blank_rgba(int(jw), int(jh), fallback_bg)
            else:
                img = blank_rgba(tw, th, fallback_bg)
        else:
            img = blank_rgba(tw, th, fallback_bg)
        preview = save_temp_preview(img, name)
        rgb = rgba_to_rgb(img, fallback_bg)
        rgba = img.convert("RGBA")
        mask = mask_from_alpha(rgba)
        return {"ui": {"images": [preview]}, "result": (pil_to_tensor(rgb), pil_to_rgba_tensor(rgba), mask)}


NODE_CLASS_MAPPINGS = {
    "Orion4DGenerativePaintProjects": Orion4DGenerativePaintProjects,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "Orion4DGenerativePaintProjects": "Generative Paint Projects",
}
