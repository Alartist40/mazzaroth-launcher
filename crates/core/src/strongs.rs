//! Zero-latency Strong's Hebrew & Greek Lexicon lookup for RAG prompt injection.
//!
//! Lazily loads `resources/catalogs/strongs-lexicon.json` (8,674 entries) once via `OnceLock`.

use serde::{Deserialize, Serialize};
use std::path::Path;
use std::sync::OnceLock;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StrongEntry {
    pub strongs: String,
    #[serde(default)]
    pub language: String,
    #[serde(default)]
    pub lemma: String,
    #[serde(default)]
    pub transliteration: String,
    #[serde(default)]
    pub definition: String,
}

static STRONGS_CACHE: OnceLock<Vec<StrongEntry>> = OnceLock::new();

fn load_entries() -> Vec<StrongEntry> {
    let candidates = [
        "resources/catalogs/strongs-lexicon.json",
        "../resources/catalogs/strongs-lexicon.json",
        "../../resources/catalogs/strongs-lexicon.json",
    ];
    for p in candidates {
        if Path::new(p).exists() {
            if let Ok(raw) = std::fs::read_to_string(p) {
                if let Ok(list) = serde_json::from_str::<Vec<StrongEntry>>(&raw) {
                    return list;
                }
            }
        }
    }
    Vec::new()
}

pub fn lookup_for_query(query: &str, max_results: usize) -> Vec<&'static StrongEntry> {
    let entries = STRONGS_CACHE.get_or_init(load_entries);
    if entries.is_empty() || max_results == 0 {
        return Vec::new();
    }
    let ql = query.to_lowercase();
    let tokens: Vec<String> = ql
        .split(|c: char| !c.is_alphanumeric() && c != '\'')
        .filter(|t| t.len() >= 3)
        .map(|t| t.to_string())
        .collect();
    if tokens.is_empty() {
        return Vec::new();
    }

    let mut out = Vec::new();
    // 1. Exact Strong's ID match (e.g. G3056, H7965)
    for tok in &tokens {
        let up = tok.to_ascii_uppercase();
        if (up.starts_with('G') || up.starts_with('H')) && up[1..].chars().all(|c| c.is_ascii_digit()) {
            if let Some(hit) = entries.iter().find(|e| e.strongs.eq_ignore_ascii_case(&up)) {
                out.push(hit);
                if out.len() >= max_results {
                    return out;
                }
            }
        }
    }
    // 2. Transliteration / lemma match (and English definition match ONLY when explicitly asking lexical/Strong's questions)
    let is_lexical_intent = ["greek", "hebrew", "aramaic", "strong", "lexicon", "transliterat", "root", "original word", "ギリシャ語", "ヘブライ語"]
        .iter()
        .any(|kw| ql.contains(kw));
    let stop = ["the", "and", "for", "with", "what", "does", "mean", "this", "that", "from", "greek", "hebrew", "english", "explain", "verse", "word", "each", "strong", "strongs", "john", "psalm", "genesis", "give", "definition", "about", "into", "your", "replace"];
    for tok in &tokens {
        if stop.contains(&tok.as_str()) {
            continue;
        }
        for e in entries {
            if out.iter().any(|x| x.strongs == e.strongs) {
                continue;
            }
            let tl = e.transliteration.to_lowercase();
            let dl = e.definition.to_lowercase();
            if tl == *tok || (!e.lemma.is_empty() && query.contains(&e.lemma)) || (is_lexical_intent && tok.len() >= 5 && dl.contains(tok.as_str())) {
                out.push(e);
                if out.len() >= max_results {
                    return out;
                }
            }
        }
    }
    out
}

pub fn format_context_block(hits: &[&StrongEntry]) -> String {
    if hits.is_empty() {
        return String::new();
    }
    let mut s = String::from("\n[VERIFIED STRONG'S LEXICON ENTRIES]\n");
    for h in hits {
        s.push_str(&format!(
            "- {} ({}) {} [{}]: {}\n",
            h.strongs,
            h.language,
            h.lemma,
            h.transliteration,
            h.definition.trim()
        ));
    }
    s
}

/// Hierarchical context compressor: caps total snippet text to keep small local LLM windows fast.
pub fn compress_context(snippets: &[String], max_chars: usize) -> String {
    let mut out = String::new();
    let per_chunk = if snippets.is_empty() { 0 } else { (max_chars / snippets.len()).max(220) };
    for sn in snippets {
        let trimmed = sn.trim();
        if trimmed.is_empty() {
            continue;
        }
        let slice: String = trimmed.chars().take(per_chunk).collect();
        if out.len() + slice.len() + 2 > max_chars {
            break;
        }
        out.push_str(&slice);
        out.push_str("\n\n");
    }
    out
}
