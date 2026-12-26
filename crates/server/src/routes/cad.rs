use axum::{response::Json, Json as BodyJson};
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::time::Duration;

#[derive(Debug, Deserialize)]
pub struct CadGenerateRequest {
    pub prompt: String,
    #[serde(default)]
    pub model: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CadPartOut {
    pub name: String,
    pub shape: String,
    pub x: f32,
    pub y: f32,
    pub z: f32,
    pub scale: f32,
    pub color: String,
}

fn extract_json_array_or_object(raw_text: &str) -> Option<Vec<serde_json::Value>> {
    let cleaned = raw_text
        .trim()
        .trim_start_matches("```json")
        .trim_start_matches("```")
        .trim_end_matches("```")
        .trim();

    // 1. Direct JSON object with {"parts": [...]} or {"nodes": [...]} or {"meshes": [...]}
    if let Ok(val) = serde_json::from_str::<serde_json::Value>(cleaned) {
        if let Some(arr) = val.as_array() {
            return Some(arr.clone());
        }
        for key in ["parts", "nodes", "meshes", "items", "objects", "scene"] {
            if let Some(arr) = val.get(key).and_then(|v| v.as_array()) {
                return Some(arr.clone());
            }
        }
        if val.is_object() && (val.get("shape").is_some() || val.get("kind").is_some()) {
            return Some(vec![val]);
        }
    }

    // 2. Bracket slice extraction `[...]`
    if let Some(start) = cleaned.find('[') {
        if let Some(end_rel) = cleaned[start..].rfind(']') {
            let slice = &cleaned[start..=start + end_rel];
            if let Ok(serde_json::Value::Array(arr)) = serde_json::from_str(slice) {
                return Some(arr);
            }
        }
    }

    // 3. Brace slice extraction `{...}`
    if let Some(start) = cleaned.find('{') {
        if let Some(end_rel) = cleaned[start..].rfind('}') {
            let slice = &cleaned[start..=start + end_rel];
            if let Ok(val) = serde_json::from_str::<serde_json::Value>(slice) {
                for key in ["parts", "nodes", "meshes", "items", "objects", "scene"] {
                    if let Some(arr) = val.get(key).and_then(|v| v.as_array()) {
                        return Some(arr.clone());
                    }
                }
            }
        }
    }
    None
}

fn sanitize_parts(raw_text: &str) -> Vec<CadPartOut> {
    let Some(arr) = extract_json_array_or_object(raw_text) else {
        return Vec::new();
    };

    let mut out = Vec::new();
    for (i, item) in arr.iter().take(12).enumerate() {
        let shape_raw = item
            .get("shape")
            .or_else(|| item.get("kind"))
            .or_else(|| item.get("type"))
            .and_then(|v| v.as_str())
            .unwrap_or("cube")
            .to_lowercase();
        let shape = match shape_raw.as_str() {
            "box" | "cube" | "block" | "rect" => "cube",
            "sphere" | "orb" | "ball" => "sphere",
            "cylinder" | "pillar" | "column" | "pole" => "cylinder",
            "cone" | "pyramid" | "roof" | "spire" => "cone",
            "torus" | "ring" | "tube" | "halo" => "torus",
            _ => "cube",
        };
        let clamp = |v: f64, lo: f64, hi: f64, d: f32| {
            if v.is_finite() { v.clamp(lo, hi) as f32 } else { d }
        };
        let x = clamp(item.get("x").and_then(|v| v.as_f64()).unwrap_or(0.0), -3.5, 3.5, 0.0);
        let y = clamp(item.get("y").and_then(|v| v.as_f64()).unwrap_or(0.0), -2.5, 3.5, 0.0);
        let z = clamp(item.get("z").and_then(|v| v.as_f64()).unwrap_or(0.0), -3.5, 3.5, 0.0);
        let scale = clamp(item.get("scale").and_then(|v| v.as_f64()).unwrap_or(0.75), 0.15, 2.2, 0.75);
        let color = item
            .get("color")
            .and_then(|v| v.as_str())
            .filter(|s| s.len() == 7 && s.starts_with('#') && s[1..].bytes().all(|b| b.is_ascii_hexdigit()))
            .unwrap_or("#facc15")
            .to_string();
        let name = item
            .get("name")
            .and_then(|v| v.as_str())
            .map(|s| s.chars().take(28).collect::<String>())
            .unwrap_or_else(|| format!("Part {}", i + 1));

        out.push(CadPartOut { name, shape: shape.into(), x, y, z, scale, color });
    }
    out
}

/// Deterministic offline Nephron procedural fallback so 3D generation succeeds even when an SLM fails or is offline.
fn deterministic_recipe(prompt: &str) -> Vec<CadPartOut> {
    let p = prompt.to_lowercase();
    if p.contains("altar") || p.contains("ark") || p.contains("tabernacle") {
        vec![
            CadPartOut { name: "Bronze Base".into(), shape: "cube".into(), x: 0.0, y: -0.5, z: 0.0, scale: 1.4, color: "#b45309".into() },
            CadPartOut { name: "Grating Hearth".into(), shape: "cube".into(), x: 0.0, y: 0.15, z: 0.0, scale: 1.15, color: "#92400e".into() },
            CadPartOut { name: "Horn NW".into(), shape: "cone".into(), x: -0.6, y: 0.65, z: -0.6, scale: 0.3, color: "#facc15".into() },
            CadPartOut { name: "Horn NE".into(), shape: "cone".into(), x: 0.6, y: 0.65, z: -0.6, scale: 0.3, color: "#facc15".into() },
            CadPartOut { name: "Horn SW".into(), shape: "cone".into(), x: -0.6, y: 0.65, z: 0.6, scale: 0.3, color: "#facc15".into() },
            CadPartOut { name: "Horn SE".into(), shape: "cone".into(), x: 0.6, y: 0.65, z: 0.6, scale: 0.3, color: "#facc15".into() },
        ]
    } else if p.contains("tent") || p.contains("shelter") || p.contains("camp") {
        vec![
            CadPartOut { name: "Ground Pad".into(), shape: "cube".into(), x: 0.0, y: -0.8, z: 0.0, scale: 1.6, color: "#78553a".into() },
            CadPartOut { name: "Ridge Canopy".into(), shape: "cone".into(), x: 0.0, y: 0.3, z: 0.0, scale: 1.45, color: "#2f6f4e".into() },
            CadPartOut { name: "Center Mast".into(), shape: "cylinder".into(), x: 0.0, y: -0.1, z: 0.0, scale: 0.45, color: "#b45309".into() },
            CadPartOut { name: "Campfire Ember".into(), shape: "sphere".into(), x: 1.2, y: -0.6, z: 0.8, scale: 0.4, color: "#fb923c".into() },
        ]
    } else if p.contains("solar") || p.contains("panel") || p.contains("battery") {
        vec![
            CadPartOut { name: "Mount Mast".into(), shape: "cylinder".into(), x: 0.0, y: -0.5, z: 0.0, scale: 0.6, color: "#64748b".into() },
            CadPartOut { name: "PV Array W".into(), shape: "cube".into(), x: -0.65, y: 0.35, z: 0.0, scale: 1.1, color: "#1d4ed8".into() },
            CadPartOut { name: "PV Array E".into(), shape: "cube".into(), x: 0.65, y: 0.35, z: 0.0, scale: 1.1, color: "#1d4ed8".into() },
            CadPartOut { name: "LiFePO4 Bank".into(), shape: "cube".into(), x: 0.0, y: -0.8, z: 0.7, scale: 0.75, color: "#22c55e".into() },
        ]
    } else {
        vec![
            CadPartOut { name: "Pedestal".into(), shape: "cylinder".into(), x: 0.0, y: -0.65, z: 0.0, scale: 1.15, color: "#475569".into() },
            CadPartOut { name: "Core Body".into(), shape: "cube".into(), x: 0.0, y: 0.1, z: 0.0, scale: 0.95, color: "#38bdf8".into() },
            CadPartOut { name: "Orbital Ring".into(), shape: "torus".into(), x: 0.0, y: 0.35, z: 0.0, scale: 0.9, color: "#facc15".into() },
            CadPartOut { name: "Crown Spire".into(), shape: "cone".into(), x: 0.0, y: 1.0, z: 0.0, scale: 0.6, color: "#c084fc".into() },
        ]
    }
}

async fn pick_ollama_cad_model(client: &reqwest::Client, requested: Option<&str>) -> String {
    if let Some(m) = requested.filter(|s| !s.trim().is_empty()) {
        if let Ok(resp) = client.get("http://127.0.0.1:11434/api/tags").send().await {
            if let Ok(v) = resp.json::<serde_json::Value>().await {
                if let Some(arr) = v["models"].as_array() {
                    let names: Vec<String> = arr.iter().filter_map(|x| x["name"].as_str().map(String::from)).collect();
                    if names.iter().any(|n| n == m) {
                        return m.to_string();
                    }
                    for pref in ["ecliptic-2b", "qwen2.5:3b", "ecliptic-1b", "lfm3", "qwen3.5:2b"] {
                        if let Some(found) = names.iter().find(|n| n.to_lowercase().contains(pref)) {
                            return found.clone();
                        }
                    }
                    if let Some(first) = names.into_iter().find(|n| !n.contains("embed")) {
                        return first;
                    }
                }
            }
        }
        return m.to_string();
    }
    if let Ok(resp) = client.get("http://127.0.0.1:11434/api/tags").send().await {
        if let Ok(v) = resp.json::<serde_json::Value>().await {
            if let Some(arr) = v["models"].as_array() {
                let names: Vec<String> = arr.iter().filter_map(|x| x["name"].as_str().map(String::from)).collect();
                for pref in ["ecliptic-2b", "qwen2.5:3b", "ecliptic-1b", "lfm3", "qwen3.5:2b"] {
                    if let Some(found) = names.iter().find(|n| n.to_lowercase().contains(pref)) {
                        return found.clone();
                    }
                }
                if let Some(first) = names.into_iter().find(|n| !n.contains("embed")) {
                    return first;
                }
            }
        }
    }
    "ecliptic-2b:latest".into()
}

/// Direct, non-RAG JSON generation endpoint for Nova 3D & Nephron CAD interop.
/// Calls local llama-server (:8081) first, then Ollama (:11434), with deterministic recipe fallback.
pub async fn handle_cad_generate(BodyJson(req): BodyJson<CadGenerateRequest>) -> Json<serde_json::Value> {
    let prompt_clean = req.prompt.trim().chars().take(240).collect::<String>();
    if prompt_clean.is_empty() {
        return Json(json!({ "ok": false, "source": "invalid", "parts": [] }));
    }

    let sys = "You are a 3D geometry generator. Output ONLY valid JSON with key \"parts\" containing 3 to 8 meshes. No prose. Schema: {\"parts\":[{\"name\":\"Base\",\"shape\":\"cube|sphere|cylinder|cone|torus\",\"x\":0.0,\"y\":0.0,\"z\":0.0,\"scale\":1.0,\"color\":\"#facc15\"}]}";
    let user = format!("Build a recognizable 3D model of: {prompt_clean}");
    let client = match reqwest::Client::builder().timeout(Duration::from_secs(16)).build() {
        Ok(c) => c,
        Err(_) => return Json(json!({ "ok": true, "source": "procedural-fallback", "parts": deterministic_recipe(&prompt_clean) })),
    };

    // 1. Try local llama-server (:8081 OpenAI-compatible, pinned slot 0)
    let llama_body = json!({
        "model": req.model.clone().unwrap_or_else(|| "local".into()),
        "id_slot": 0,
        "cache_prompt": true,
        "temperature": 0.2,
        "max_tokens": 420,
        "messages": [
            { "role": "system", "content": sys },
            { "role": "user", "content": user }
        ]
    });
    if let Ok(resp) = client.post("http://127.0.0.1:8081/v1/chat/completions").json(&llama_body).send().await {
        if resp.status().is_success() {
            if let Ok(v) = resp.json::<serde_json::Value>().await {
                if let Some(text) = v["choices"][0]["message"]["content"].as_str() {
                    let parts = sanitize_parts(text);
                    if !parts.is_empty() {
                        return Json(json!({ "ok": true, "source": "llama-server", "parts": parts }));
                    }
                }
            }
        }
    }

    // 2. Try local Ollama (:11434) with JSON mode & think=false for SLMs
    let ollama_model = pick_ollama_cad_model(&client, req.model.as_deref()).await;
    let ollama_body = json!({
        "model": ollama_model,
        "prompt": format!("{sys}\n{user}"),
        "stream": false,
        "think": false,
        "format": "json",
        "options": { "temperature": 0.2, "num_predict": 420, "num_ctx": 2048 }
    });
    if let Ok(resp) = client.post("http://127.0.0.1:11434/api/generate").json(&ollama_body).send().await {
        if resp.status().is_success() {
            if let Ok(v) = resp.json::<serde_json::Value>().await {
                if let Some(text) = v["response"].as_str() {
                    let parts = sanitize_parts(text);
                    if !parts.is_empty() {
                        return Json(json!({ "ok": true, "source": "ollama", "model": ollama_model, "parts": parts }));
                    }
                }
            }
        }
    }

    Json(json!({
        "ok": true,
        "source": "procedural-fallback",
        "model": ollama_model,
        "parts": deterministic_recipe(&prompt_clean)
    }))
}
