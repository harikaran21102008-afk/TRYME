use crate::store::CustomRules;
use fancy_regex::Regex;
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};
use std::sync::OnceLock;

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PillarDef {
    pub id: String,
    pub title: String,
    pub short_title: String,
    pub description: String,
    pub missing_risk: String,
    pub missing_question: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawConfirmedRule {
    pillar: String,
    priority: i32,
    pattern: String,
    case_insensitive: bool,
    label_template: String,
    explanation_template: String,
    deliverable_template: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawUnclearRule {
    pillar: String,
    priority: i32,
    risk: String,
    pattern: String,
    case_insensitive: bool,
    label_template: String,
    explanation_template: String,
    question_template: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RawRulesConfig {
    pillars: Vec<PillarDef>,
    negation_pattern: String,
    confirmed_rules: Vec<RawConfirmedRule>,
    unclear_rules: Vec<RawUnclearRule>,
}

struct ConfirmedRule {
    pillar: String,
    priority: i32,
    regex: Regex,
    label_template: String,
    explanation_template: String,
    deliverable_template: Option<String>,
}

struct UnclearRule {
    pillar: String,
    priority: i32,
    risk: String,
    regex: Regex,
    label_template: String,
    explanation_template: String,
    question_template: String,
}

struct CompiledConfig {
    pillars: Vec<PillarDef>,
    negation_regex: Regex,
    confirmed_rules: Vec<ConfirmedRule>,
    unclear_rules: Vec<UnclearRule>,
}

fn compile_regex(pattern: &str, case_insensitive: bool) -> Regex {
    let full = if case_insensitive {
        format!("(?i){pattern}")
    } else {
        pattern.to_string()
    };
    Regex::new(&full).expect("Invalid regex in src/data/rules.json")
}

fn get_config() -> &'static CompiledConfig {
    static CONFIG: OnceLock<CompiledConfig> = OnceLock::new();
    CONFIG.get_or_init(|| {
        let raw: RawRulesConfig = serde_json::from_str(include_str!("../../src/data/rules.json"))
            .expect("Failed to parse src/data/rules.json");
        CompiledConfig {
            pillars: raw.pillars,
            negation_regex: compile_regex(&raw.negation_pattern, true),
            confirmed_rules: raw
                .confirmed_rules
                .into_iter()
                .map(|r| ConfirmedRule {
                    pillar: r.pillar,
                    priority: r.priority,
                    regex: compile_regex(&r.pattern, r.case_insensitive),
                    label_template: r.label_template,
                    explanation_template: r.explanation_template,
                    deliverable_template: r.deliverable_template,
                })
                .collect(),
            unclear_rules: raw
                .unclear_rules
                .into_iter()
                .map(|r| UnclearRule {
                    pillar: r.pillar,
                    priority: r.priority,
                    risk: r.risk,
                    regex: compile_regex(&r.pattern, r.case_insensitive),
                    label_template: r.label_template,
                    explanation_template: r.explanation_template,
                    question_template: r.question_template,
                })
                .collect(),
        }
    })
}

#[derive(Debug, Clone, Serialize)]
pub struct SentenceSpan {
    pub text: String,
    pub start: usize,
    pub end: usize,
}

#[derive(Debug, Clone, Serialize)]
pub struct AuditSpan {
    pub id: String,
    pub start: usize,
    pub end: usize,
    #[serde(skip_serializing)]
    byte_start: usize,
    #[serde(skip_serializing)]
    byte_end: usize,
    pub quote: String,
    #[serde(rename = "type")]
    pub span_type: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub excluded: Option<bool>,
    pub pillar: String,
    pub priority: i32,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub risk: Option<String>,
    pub label: String,
    pub explanation: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub deliverable: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub question: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PillarAuditEntry {
    pub id: String,
    pub title: String,
    pub short_title: String,
    pub description: String,
    pub missing_risk: String,
    pub missing_question: String,
    pub status: String,
    pub confirmed: Vec<AuditSpan>,
    pub unclear: Vec<AuditSpan>,
    pub findings: Vec<AuditSpan>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DraftBrief {
    pub overview: String,
    pub deliverables: String,
    pub functional_scope: String,
    pub timeline: String,
    pub content_ownership: String,
    pub budget_constraints: String,
    pub acceptance_criteria: String,
    pub out_of_scope: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct DeliverableItem {
    pub id: String,
    pub label: String,
    pub quote: Option<String>,
    pub checked: bool,
    pub status: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ClarificationQuestion {
    pub id: String,
    pub risk: String,
    pub pillar: String,
    pub source_quote: Option<String>,
    pub question: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AnalysisStats {
    pub confirmed_count: usize,
    pub unclear_count: usize,
    pub missing_pillars_count: usize,
    pub confirmed_pillars_count: usize,
    pub unclear_pillars_count: usize,
    pub total_pillars: usize,
    pub readiness_score: u32,
    pub clarity_score: u32,
    pub ambiguity_rate: u32,
    pub risk_level: String,
    pub high_risk_count: usize,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AnalysisResult {
    pub is_empty: bool,
    pub text: String,
    pub sentences: Vec<SentenceSpan>,
    pub spans: Vec<AuditSpan>,
    pub pillar_audit: Vec<PillarAuditEntry>,
    pub draft_brief: DraftBrief,
    pub deliverables_checklist: Vec<DeliverableItem>,
    pub questions: Vec<ClarificationQuestion>,
    pub stats: AnalysisStats,
}

fn format_template(template: &str, m: &str) -> String {
    template
        .replace("{matchCap}", &capitalize_first(m))
        .replace("{match}", m)
}

fn sentence_regex() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| Regex::new(r"[^\s][\s\S]*?(?:[.!?]+(?=\s|$)|[\r\n]+|$)").unwrap())
}

fn utf8_to_utf16_offset(text: &str, byte_idx: usize) -> usize {
    text[..byte_idx].encode_utf16().count()
}

fn capitalize_first(s: &str) -> String {
    let mut chars = s.chars();
    match chars.next() {
        None => String::new(),
        Some(first) => first.to_uppercase().collect::<String>() + chars.as_str(),
    }
}

fn escape_regex(s: &str) -> String {
    let mut out = String::with_capacity(s.len() * 2);
    for ch in s.chars() {
        if "\\.*+?^${}()|[]".contains(ch) {
            out.push('\\');
        }
        out.push(ch);
    }
    out
}

pub fn segment_sentences(text: &str) -> Vec<(SentenceSpan, usize, usize)> {
    if text.is_empty() {
        return Vec::new();
    }
    let mut out = Vec::new();
    for mat in sentence_regex().find_iter(text).flatten() {
        let raw = mat.as_str();
        let trimmed = raw.trim_end();
        if trimmed.is_empty() {
            continue;
        }
        let b_start = mat.start();
        let b_end = b_start + trimmed.len();
        out.push((
            SentenceSpan {
                text: text[b_start..b_end].to_string(),
                start: utf8_to_utf16_offset(text, b_start),
                end: utf8_to_utf16_offset(text, b_end),
            },
            b_start,
            b_end,
        ));
    }
    out
}

fn find_sentence_byte_start(sentences: &[(SentenceSpan, usize, usize)], byte_idx: usize) -> usize {
    for (_, b_start, b_end) in sentences {
        if byte_idx >= *b_start && byte_idx <= *b_end {
            return *b_start;
        }
    }
    0
}

fn get_negated_byte_start(text: &str, match_byte_start: usize, sentence_byte_start: usize) -> Option<usize> {
    let mut floor = match_byte_start.saturating_sub(32).max(sentence_byte_start);
    while floor < match_byte_start && !text.is_char_boundary(floor) {
        floor += 1;
    }
    let lookback = &text[floor..match_byte_start];
    get_config()
        .negation_regex
        .find(lookback)
        .ok()
        .flatten()
        .map(|m| match_byte_start - m.as_str().len())
}

fn resolve_overlaps(mut candidates: Vec<AuditSpan>) -> Vec<AuditSpan> {
    candidates.sort_by(|a, b| {
        b.priority
            .cmp(&a.priority)
            .then_with(|| (b.byte_end - b.byte_start).cmp(&(a.byte_end - a.byte_start)))
            .then_with(|| a.byte_start.cmp(&b.byte_start))
    });

    let mut accepted: Vec<AuditSpan> = Vec::new();
    for cand in candidates {
        let overlaps = accepted
            .iter()
            .any(|item| !(cand.byte_end <= item.byte_start || cand.byte_start >= item.byte_end));
        if !overlaps {
            accepted.push(cand);
        }
    }

    accepted.sort_by_key(|a| a.byte_start);
    accepted
}

pub fn analyze_request(raw_text: &str, custom_rules: &CustomRules) -> AnalysisResult {
    if raw_text.trim().is_empty() {
        return build_empty_analysis();
    }

    let cfg = get_config();
    let sentences_with_bytes = segment_sentences(raw_text);
    let sentences: Vec<SentenceSpan> = sentences_with_bytes.iter().map(|(s, _, _)| s.clone()).collect();
    let mut candidates = Vec::new();
    let mut seq = 0usize;

    for rule in &cfg.confirmed_rules {
        for mat in rule.regex.find_iter(raw_text).flatten() {
            let s_start = find_sentence_byte_start(&sentences_with_bytes, mat.start());
            let negated = get_negated_byte_start(raw_text, mat.start(), s_start);
            let b_start = negated.unwrap_or_else(|| mat.start());
            let b_end = mat.end();
            let quote = &raw_text[b_start..b_end];
            let is_excluded = negated.is_some();
            seq += 1;

            let (label, explanation, deliverable) = if is_excluded {
                (
                    format!("Out of Scope: \"{quote}\""),
                    format!("Confirmed exclusion (\"{quote}\") — explicitly stated as NOT required in this scope."),
                    None,
                )
            } else {
                (
                    format_template(&rule.label_template, quote),
                    format_template(&rule.explanation_template, quote),
                    rule.deliverable_template
                        .as_deref()
                        .map(|tpl| format_template(tpl, quote)),
                )
            };

            candidates.push(AuditSpan {
                id: format!("span-{seq}"),
                start: utf8_to_utf16_offset(raw_text, b_start),
                end: utf8_to_utf16_offset(raw_text, b_end),
                byte_start: b_start,
                byte_end: b_end,
                quote: quote.to_string(),
                span_type: "confirmed".to_string(),
                excluded: Some(is_excluded),
                pillar: rule.pillar.to_string(),
                priority: if is_excluded { rule.priority + 3 } else { rule.priority },
                risk: None,
                label,
                explanation,
                deliverable,
                question: None,
            });
        }
    }

    for entry in &custom_rules.confirmed_keywords {
        let (keyword, pillar) = entry.normalized();
        if keyword.is_empty() {
            continue;
        }
        let pattern = format!(r"(?i)\b{}\b", escape_regex(&keyword));
        if let Ok(re) = Regex::new(&pattern) {
            for mat in re.find_iter(raw_text).flatten() {
                let s_start = find_sentence_byte_start(&sentences_with_bytes, mat.start());
                let negated = get_negated_byte_start(raw_text, mat.start(), s_start);
                let b_start = negated.unwrap_or_else(|| mat.start());
                let b_end = mat.end();
                let quote = &raw_text[b_start..b_end];
                let is_excluded = negated.is_some();
                seq += 1;

                candidates.push(AuditSpan {
                    id: format!("span-{seq}"),
                    start: utf8_to_utf16_offset(raw_text, b_start),
                    end: utf8_to_utf16_offset(raw_text, b_end),
                    byte_start: b_start,
                    byte_end: b_end,
                    quote: quote.to_string(),
                    span_type: "confirmed".to_string(),
                    excluded: Some(is_excluded),
                    pillar: pillar.clone(),
                    priority: if is_excluded { 99 } else { 97 },
                    risk: None,
                    label: if is_excluded {
                        format!("Out of Scope: \"{quote}\"")
                    } else {
                        format!("Custom deliverable: {quote}")
                    },
                    explanation: if is_excluded {
                        format!("Confirmed exclusion (\"{quote}\") matched from your custom dictionary.")
                    } else {
                        format!("Matched custom confirmed term \"{quote}\" from your dictionary.")
                    },
                    deliverable: if is_excluded { None } else { Some(capitalize_first(quote)) },
                    question: None,
                });
            }
        }
    }

    for rule in &cfg.unclear_rules {
        for mat in rule.regex.find_iter(raw_text).flatten() {
            let b_start = mat.start();
            let b_end = mat.end();
            let quote = &raw_text[b_start..b_end];
            let label = format_template(&rule.label_template, quote);
            let explanation = format_template(&rule.explanation_template, quote);
            let question = format_template(&rule.question_template, quote);
            seq += 1;

            candidates.push(AuditSpan {
                id: format!("span-{seq}"),
                start: utf8_to_utf16_offset(raw_text, b_start),
                end: utf8_to_utf16_offset(raw_text, b_end),
                byte_start: b_start,
                byte_end: b_end,
                quote: quote.to_string(),
                span_type: "unclear".to_string(),
                excluded: None,
                pillar: rule.pillar.to_string(),
                priority: rule.priority,
                risk: Some(rule.risk.to_string()),
                label,
                explanation,
                deliverable: None,
                question: Some(question),
            });
        }
    }

    for entry in &custom_rules.unclear_keywords {
        let (keyword, pillar) = entry.normalized();
        if keyword.is_empty() {
            continue;
        }
        let pattern = format!(r"(?i)\b{}\b", escape_regex(&keyword));
        if let Ok(re) = Regex::new(&pattern) {
            for mat in re.find_iter(raw_text).flatten() {
                let b_start = mat.start();
                let b_end = mat.end();
                let quote = &raw_text[b_start..b_end];
                seq += 1;

                candidates.push(AuditSpan {
                    id: format!("span-{seq}"),
                    start: utf8_to_utf16_offset(raw_text, b_start),
                    end: utf8_to_utf16_offset(raw_text, b_end),
                    byte_start: b_start,
                    byte_end: b_end,
                    quote: quote.to_string(),
                    span_type: "unclear".to_string(),
                    excluded: None,
                    pillar: pillar.clone(),
                    priority: 97,
                    risk: Some("Medium".to_string()),
                    label: format!("Custom vague term '{quote}'"),
                    explanation: format!("Flagged by your custom buzzword dictionary (\"{quote}\") — requires explicit client definition."),
                    deliverable: None,
                    question: Some(format!("You used the term \"{quote}\" — could you define the exact requirements or measurable criteria behind it?")),
                });
            }
        }
    }

    let spans = resolve_overlaps(candidates);

    let pillar_audit: Vec<PillarAuditEntry> = cfg
        .pillars
        .iter()
        .map(|p| {
            let findings: Vec<AuditSpan> = spans.iter().filter(|s| s.pillar == p.id).cloned().collect();
            let confirmed: Vec<AuditSpan> = findings.iter().filter(|s| s.span_type == "confirmed").cloned().collect();
            let unclear: Vec<AuditSpan> = findings.iter().filter(|s| s.span_type == "unclear").cloned().collect();
            let status = if !confirmed.is_empty() && unclear.is_empty() {
                "CONFIRMED"
            } else if !confirmed.is_empty() || !unclear.is_empty() {
                "UNCLEAR"
            } else {
                "MISSING"
            };
            PillarAuditEntry {
                id: p.id.clone(),
                title: p.title.clone(),
                short_title: p.short_title.clone(),
                description: p.description.clone(),
                missing_risk: p.missing_risk.clone(),
                missing_question: p.missing_question.clone(),
                status: status.to_string(),
                confirmed,
                unclear,
                findings,
            }
        })
        .collect();

    let by_pillar: HashMap<&str, &PillarAuditEntry> = pillar_audit.iter().map(|p| (p.id.as_str(), p)).collect();

    let format_confirmed_quotes = |pillar_id: &str| -> String {
        let items = &by_pillar.get(pillar_id).map(|p| &p.confirmed[..]).unwrap_or(&[]);
        if items.is_empty() {
            return "To be confirmed".to_string();
        }
        let mut seen = HashSet::new();
        let mut unique = Vec::new();
        for item in *items {
            let key = item.quote.to_lowercase();
            if seen.insert(key) {
                unique.push(format!("\"{}\"", item.quote));
            }
        }
        format!("Confirmed from request: {}.", unique.join(", "))
    };

    let scope_confirmed: Vec<&AuditSpan> = by_pillar
        .get("scope")
        .map(|p| {
            p.confirmed
                .iter()
                .filter(|c| !c.excluded.unwrap_or(false))
                .collect()
        })
        .unwrap_or_default();

    let excluded_items: Vec<&AuditSpan> = spans
        .iter()
        .filter(|s| s.excluded.unwrap_or(false))
        .collect();

    let draft_brief = DraftBrief {
        overview: if scope_confirmed.is_empty() {
            "To be confirmed".to_string()
        } else {
            let quotes: Vec<String> = scope_confirmed
                .iter()
                .take(3)
                .map(|c| format!("\"{}\"", c.quote))
                .collect();
            format!(
                "Project focused on {}. Unstated details remain To be confirmed.",
                quotes.join(", ")
            )
        },
        deliverables: format_confirmed_quotes("scope"),
        functional_scope: format_confirmed_quotes("features"),
        timeline: format_confirmed_quotes("timeline"),
        content_ownership: format_confirmed_quotes("content"),
        budget_constraints: format_confirmed_quotes("budget"),
        acceptance_criteria: format_confirmed_quotes("acceptance"),
        out_of_scope: if excluded_items.is_empty() {
            "None explicitly stated (To be confirmed)".to_string()
        } else {
            let quotes: Vec<String> = excluded_items
                .iter()
                .map(|e| format!("\"{}\"", e.quote))
                .collect();
            format!("Explicitly excluded by client: {}.", quotes.join(", "))
        },
    };

    let mut deliverables_checklist = Vec::new();
    let mut seen_deliv = HashSet::new();
    for span in &spans {
        if span.span_type == "confirmed" {
            if let Some(ref deliv) = span.deliverable {
                let norm = deliv.to_lowercase();
                if seen_deliv.insert(norm) {
                    deliverables_checklist.push(DeliverableItem {
                        id: format!("deliv-{}", span.id),
                        label: deliv.clone(),
                        quote: Some(span.quote.clone()),
                        checked: false,
                        status: "confirmed".to_string(),
                    });
                }
            }
        }
    }

    for p in &pillar_audit {
        if p.status == "MISSING" {
            deliverables_checklist.push(DeliverableItem {
                id: format!("tbc-{}", p.id),
                label: format!("[To be confirmed] Define {}", p.title),
                quote: None,
                checked: false,
                status: "tbc".to_string(),
            });
        } else if p.status == "UNCLEAR" && p.confirmed.is_empty() {
            let first_two: Vec<String> = p
                .unclear
                .iter()
                .take(2)
                .map(|u| format!("\"{}\"", u.quote))
                .collect();
            deliverables_checklist.push(DeliverableItem {
                id: format!("tbc-{}", p.id),
                label: format!("[To be confirmed] Clarify {} ({})", p.title, first_two.join(", ")),
                quote: p.unclear.first().map(|u| u.quote.clone()),
                checked: false,
                status: "tbc".to_string(),
            });
        }
    }

    let mut questions = Vec::new();
    let mut seen_questions = HashSet::new();

    for span in &spans {
        if span.span_type == "unclear" {
            if let Some(ref q) = span.question {
                let key = span.quote.to_lowercase();
                if seen_questions.insert(key) {
                    let pillar_short = by_pillar
                        .get(span.pillar.as_str())
                        .map(|p| p.short_title.as_str())
                        .unwrap_or(span.pillar.as_str());
                    questions.push(ClarificationQuestion {
                        id: format!("q-{}", span.id),
                        risk: span.risk.clone().unwrap_or_else(|| "Medium".to_string()),
                        pillar: pillar_short.to_string(),
                        source_quote: Some(span.quote.clone()),
                        question: q.clone(),
                    });
                }
            }
        }
    }

    for p in &pillar_audit {
        if p.status == "MISSING" {
            questions.push(ClarificationQuestion {
                id: format!("q-missing-{}", p.id),
                risk: p.missing_risk.to_string(),
                pillar: p.short_title.to_string(),
                source_quote: None,
                question: p.missing_question.to_string(),
            });
        }
    }

    questions.sort_by_key(|q| match q.risk.as_str() {
        "High" => 0,
        "Medium" => 1,
        "Low" => 2,
        _ => 9,
    });

    let confirmed_count = spans.iter().filter(|s| s.span_type == "confirmed").count();
    let unclear_count = spans.iter().filter(|s| s.span_type == "unclear").count();
    let missing_pillars_count = pillar_audit.iter().filter(|p| p.status == "MISSING").count();
    let confirmed_pillars_count = pillar_audit.iter().filter(|p| p.status == "CONFIRMED").count();
    let unclear_pillars_count = pillar_audit.iter().filter(|p| p.status == "UNCLEAR").count();

    let total_signals = confirmed_count + unclear_count;
    let ambiguity_rate = if total_signals > 0 {
        ((unclear_count as f64 / total_signals as f64) * 100.0).round() as u32
    } else {
        100
    };

    let total_pillars = cfg.pillars.len();
    let raw_clarity = (((confirmed_pillars_count as f64 + unclear_pillars_count as f64 * 0.35)
        / total_pillars as f64)
        * 100.0
        - (unclear_count * 2).min(25) as f64)
        .round();
    let clarity_score = raw_clarity.clamp(0.0, 100.0) as u32;

    let high_risk_count = questions.iter().filter(|q| q.risk == "High").count();
    let risk_level = if high_risk_count >= 3 || missing_pillars_count >= 3 {
        "High"
    } else if high_risk_count >= 1 || unclear_count >= 2 {
        "Moderate"
    } else {
        "Low"
    };

    AnalysisResult {
        is_empty: false,
        text: raw_text.to_string(),
        sentences,
        spans,
        pillar_audit,
        draft_brief,
        deliverables_checklist,
        questions,
        stats: AnalysisStats {
            confirmed_count,
            unclear_count,
            missing_pillars_count,
            confirmed_pillars_count,
            unclear_pillars_count,
            total_pillars,
            readiness_score: ((confirmed_pillars_count as f64 / total_pillars as f64) * 100.0).round() as u32,
            clarity_score,
            ambiguity_rate,
            risk_level: risk_level.to_string(),
            high_risk_count,
        },
    }
}

fn build_empty_analysis() -> AnalysisResult {
    let cfg = get_config();
    let total_pillars = cfg.pillars.len();
    AnalysisResult {
        is_empty: true,
        text: String::new(),
        sentences: Vec::new(),
        spans: Vec::new(),
        pillar_audit: cfg
            .pillars
            .iter()
            .map(|p| PillarAuditEntry {
                id: p.id.clone(),
                title: p.title.clone(),
                short_title: p.short_title.clone(),
                description: p.description.clone(),
                missing_risk: p.missing_risk.clone(),
                missing_question: p.missing_question.clone(),
                status: "MISSING".to_string(),
                confirmed: Vec::new(),
                unclear: Vec::new(),
                findings: Vec::new(),
            })
            .collect(),
        draft_brief: DraftBrief {
            overview: "To be confirmed".to_string(),
            deliverables: "To be confirmed".to_string(),
            functional_scope: "To be confirmed".to_string(),
            timeline: "To be confirmed".to_string(),
            content_ownership: "To be confirmed".to_string(),
            budget_constraints: "To be confirmed".to_string(),
            acceptance_criteria: "To be confirmed".to_string(),
            out_of_scope: "None explicitly stated (To be confirmed)".to_string(),
        },
        deliverables_checklist: Vec::new(),
        questions: Vec::new(),
        stats: AnalysisStats {
            confirmed_count: 0,
            unclear_count: 0,
            missing_pillars_count: total_pillars,
            confirmed_pillars_count: 0,
            unclear_pillars_count: 0,
            total_pillars,
            readiness_score: 0,
            clarity_score: 0,
            ambiguity_rate: 0,
            risk_level: "High".to_string(),
            high_risk_count: 0,
        },
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::store::CustomKeywordEntry;

    #[test]
    fn analyzes_confirmed_and_unclear_phrases() {
        let res = analyze_request(
            "Build a landing page with HubSpot integration. Budget $120/hr.",
            &CustomRules::default(),
        );
        assert!(!res.is_empty);
        assert_eq!(res.stats.confirmed_count, 3);
        assert_eq!(res.stats.unclear_count, 0);
    }

    #[test]
    fn handles_negation_as_out_of_scope() {
        let res = analyze_request(
            "Build a 5 pages marketing site. We don't need a blog.",
            &CustomRules::default(),
        );
        assert!(res.spans.iter().any(|s| s.excluded == Some(true) && s.quote.contains("blog")));
        assert!(res.draft_brief.out_of_scope.contains("blog"));
    }

    #[test]
    fn applies_custom_rules_and_utf16_offsets() {
        let text = "Let’s launch fast with WebSockets.";
        let rules = CustomRules {
            confirmed_keywords: vec![CustomKeywordEntry::Detailed {
                keyword: "WebSockets".to_string(),
                pillar: "features".to_string(),
            }],
            unclear_keywords: vec![],
        };
        let res = analyze_request(text, &rules);
        let ws = res.spans.iter().find(|s| s.quote == "WebSockets").unwrap();
        let utf16: Vec<u16> = text.encode_utf16().collect();
        let sliced = String::from_utf16(&utf16[ws.start..ws.end]).unwrap();
        assert_eq!(sliced, "WebSockets");
    }
}
