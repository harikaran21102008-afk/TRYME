mod analyzer;
mod store;

use analyzer::analyze_request;
use axum::{
    body::Body,
    extract::{Path, State},
    http::{header, HeaderValue, Request, StatusCode},
    middleware::{self, Next},
    response::{Html, IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use chrono::Utc;
use serde::Deserialize;
use serde_json::{json, Value};
use std::{
    path::PathBuf,
    sync::Arc,
    time::Instant,
};
use store::{CustomRules, FileStore, HistoryEntry};
use tower_http::cors::CorsLayer;
use tower_http::services::ServeDir;

#[derive(Clone)]
struct AppState {
    store: Arc<FileStore>,
    started_at: Instant,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct AnalyzePayload {
    #[serde(default)]
    raw_text: String,
    custom_rules: Option<CustomRules>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct CreateHistoryPayload {
    id: Option<String>,
    title: Option<String>,
    raw_text: Option<String>,
    edited_sections: Option<Value>,
    checklist_items: Option<Vec<Value>>,
    client_answers: Option<Value>,
    clarity_score: Option<u32>,
    risk_level: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct PatchHistoryPayload {
    client_answers: Option<Value>,
    edited_sections: Option<Value>,
    checklist_items: Option<Vec<Value>>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct UpdateRulesPayload {
    custom_rules: Option<CustomRules>,
}

async fn health(State(state): State<AppState>) -> impl IntoResponse {
    Json(json!({
        "status": "ok",
        "service": "ScopeGuard API",
        "runtime": "rust-axum",
        "persistence": "file",
        "uptimeSec": state.started_at.elapsed().as_secs(),
        "timestamp": Utc::now().to_rfc3339(),
    }))
}

async fn analyze(
    State(state): State<AppState>,
    Json(payload): Json<AnalyzePayload>,
) -> impl IntoResponse {
    let active_rules = match payload.custom_rules {
        Some(rules) => rules,
        None => match state.store.read_db().await {
            Ok(db) => db.custom_rules,
            Err(e) => {
                return (
                    StatusCode::INTERNAL_SERVER_ERROR,
                    Json(json!({ "error": e })),
                )
                    .into_response();
            }
        },
    };

    let t0 = Instant::now();
    let analysis = analyze_request(&payload.raw_text, &active_rules);
    let server_time_ms = (t0.elapsed().as_secs_f64() * 1000.0).max(0.1);

    (
        StatusCode::OK,
        Json(json!({
            "analysis": analysis,
            "serverTimeMs": server_time_ms,
        })),
    )
        .into_response()
}

async fn get_history(State(state): State<AppState>) -> impl IntoResponse {
    match state.store.read_db().await {
        Ok(db) => (StatusCode::OK, Json(json!({ "items": db.history }))).into_response(),
        Err(e) => (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": e })),
        )
            .into_response(),
    }
}

async fn post_history(
    State(state): State<AppState>,
    Json(payload): Json<CreateHistoryPayload>,
) -> impl IntoResponse {
    let raw_text = match payload.raw_text {
        Some(t) if !t.trim().is_empty() => t,
        _ => {
            return (
                StatusCode::BAD_REQUEST,
                Json(json!({ "error": "rawText is required" })),
            )
                .into_response();
        }
    };

    let mut db = match state.store.read_db().await {
        Ok(d) => d,
        Err(e) => {
            return (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({ "error": e })),
            )
                .into_response();
        }
    };

    let safe_id = match payload.id {
        Some(ref id) if !id.trim().is_empty() && !db.history.iter().any(|h| h.id == id.trim()) => {
            id.trim().to_string()
        }
        _ => format!("hist-{}", Utc::now().timestamp_millis()),
    };

    let title = payload
        .title
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("Untitled Audit")
        .to_string();

    let entry = HistoryEntry {
        id: safe_id,
        title,
        raw_text,
        edited_sections: payload.edited_sections.unwrap_or_else(|| json!({})),
        checklist_items: payload.checklist_items.unwrap_or_default(),
        client_answers: payload.client_answers.unwrap_or_else(|| json!({})),
        clarity_score: payload.clarity_score.unwrap_or(0),
        risk_level: payload
            .risk_level
            .filter(|s| !s.trim().is_empty())
            .unwrap_or_else(|| "High".to_string()),
        saved_at: Utc::now().to_rfc3339(),
        updated_at: None,
    };

    db.history.insert(0, entry.clone());
    db.history.truncate(100);

    if let Err(e) = state.store.write_db(&db).await {
        return (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": e })),
        )
            .into_response();
    }

    (StatusCode::CREATED, Json(json!({ "item": entry }))).into_response()
}

async fn get_history_item(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> impl IntoResponse {
    if id.trim().is_empty() {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Invalid brief ID" })),
        )
            .into_response();
    }

    let db = match state.store.read_db().await {
        Ok(d) => d,
        Err(e) => {
            return (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({ "error": e })),
            )
                .into_response();
        }
    };

    let Some(item) = db.history.into_iter().find(|entry| entry.id == id) else {
        return (
            StatusCode::NOT_FOUND,
            Json(json!({ "error": "Brief not found" })),
        )
            .into_response();
    };

    let analysis = analyze_request(&item.raw_text, &db.custom_rules);
    (StatusCode::OK, Json(json!({ "item": item, "analysis": analysis }))).into_response()
}

async fn patch_history_item(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(payload): Json<PatchHistoryPayload>,
) -> impl IntoResponse {
    if id.trim().is_empty() {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Invalid brief ID" })),
        )
            .into_response();
    }

    let mut db = match state.store.read_db().await {
        Ok(d) => d,
        Err(e) => {
            return (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({ "error": e })),
            )
                .into_response();
        }
    };

    let Some(entry) = db.history.iter_mut().find(|item| item.id == id) else {
        return (
            StatusCode::NOT_FOUND,
            Json(json!({ "error": "Brief not found" })),
        )
            .into_response();
    };

    if let Some(ans) = payload.client_answers {
        if ans.is_object() {
            entry.client_answers = ans;
        }
    }
    if let Some(edits) = payload.edited_sections {
        if edits.is_object() {
            entry.edited_sections = edits;
        }
    }
    if let Some(items) = payload.checklist_items {
        entry.checklist_items = items;
    }
    entry.updated_at = Some(Utc::now().to_rfc3339());
    let updated = entry.clone();

    if let Err(e) = state.store.write_db(&db).await {
        return (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": e })),
        )
            .into_response();
    }

    (StatusCode::OK, Json(json!({ "item": updated }))).into_response()
}

async fn delete_history_item(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> impl IntoResponse {
    if id.trim().is_empty() {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Invalid brief ID" })),
        )
            .into_response();
    }

    let mut db = match state.store.read_db().await {
        Ok(d) => d,
        Err(e) => {
            return (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({ "error": e })),
            )
                .into_response();
        }
    };

    db.history.retain(|item| item.id != id);
    let remaining = db.history.len();

    if let Err(e) = state.store.write_db(&db).await {
        return (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": e })),
        )
            .into_response();
    }

    (
        StatusCode::OK,
        Json(json!({ "ok": true, "remaining": remaining })),
    )
        .into_response()
}

async fn get_rules(State(state): State<AppState>) -> impl IntoResponse {
    match state.store.read_db().await {
        Ok(db) => (
            StatusCode::OK,
            Json(json!({ "customRules": db.custom_rules })),
        )
            .into_response(),
        Err(e) => (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": e })),
        )
            .into_response(),
    }
}

async fn put_rules(
    State(state): State<AppState>,
    Json(payload): Json<UpdateRulesPayload>,
) -> impl IntoResponse {
    let Some(custom_rules) = payload.custom_rules else {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "customRules object is required" })),
        )
            .into_response();
    };

    let mut db = match state.store.read_db().await {
        Ok(d) => d,
        Err(e) => {
            return (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({ "error": e })),
            )
                .into_response();
        }
    };

    db.custom_rules = custom_rules.clone();
    if let Err(e) = state.store.write_db(&db).await {
        return (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "error": e })),
        )
            .into_response();
    }

    (
        StatusCode::OK,
        Json(json!({ "customRules": db.custom_rules })),
    )
        .into_response()
}

const PRIMARY_HOST: &str = "scopeguard.app";

fn is_preview_host(host: &str) -> bool {
    let bare = host.split(':').next().unwrap_or(host).to_ascii_lowercase();
    bare.ends_with(".vercel.app")
        || bare.ends_with(".pages.dev")
        || bare.ends_with(".workers.dev")
        || bare.ends_with(".netlify.app")
}

async fn seo_middleware(req: Request<Body>, next: Next) -> Response {
    let host = req
        .headers()
        .get(header::HOST)
        .and_then(|v| v.to_str().ok())
        .unwrap_or("")
        .to_ascii_lowercase();
    let proto = req
        .headers()
        .get("x-forwarded-proto")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    let uri = req.uri().path_and_query().map(|pq| pq.as_str()).unwrap_or("/");
    let bare_host = host.split(':').next().unwrap_or(&host);

    if bare_host == format!("www.{PRIMARY_HOST}") || (bare_host == PRIMARY_HOST && proto == "http") {
        let target = format!("https://{PRIMARY_HOST}{uri}");
        return (StatusCode::MOVED_PERMANENTLY, [(header::LOCATION, target)]).into_response();
    }

    let path = req.uri().path().to_string();
    let mut res = next.run(req).await;

    let env_mode = std::env::var("SCOPEGUARD_ENV").unwrap_or_default();
    let is_non_prod_env = !env_mode.is_empty() && env_mode != "production";
    if path.starts_with("/api") || is_preview_host(&host) || is_non_prod_env {
        res.headers_mut().insert(
            "x-robots-tag",
            HeaderValue::from_static("noindex, nofollow"),
        );
    }

    if let Some(ct) = res.headers().get(header::CONTENT_TYPE).and_then(|v| v.to_str().ok()) {
        if ct.starts_with("text/html") {
            res.headers_mut().insert(
                header::CACHE_CONTROL,
                HeaderValue::from_static("no-cache"),
            );
        }
    }

    res
}

async fn serve_html_file(path: PathBuf, status: StatusCode) -> Response {
    match tokio::fs::read_to_string(&path).await {
        Ok(html) => (status, Html(html)).into_response(),
        Err(_) => (StatusCode::NOT_FOUND, Html("<h1>404 - Page Not Found</h1>")).into_response(),
    }
}

fn build_router(state: AppState, dist_dir: Option<PathBuf>) -> Router {
    let api = Router::new()
        .route("/api/health", get(health))
        .route("/api/analyze", post(analyze))
        .route("/api/history", get(get_history).post(post_history))
        .route(
            "/api/history/{id}",
            get(get_history_item)
                .patch(patch_history_item)
                .delete(delete_history_item),
        )
        .route("/api/rules", get(get_rules).put(put_rules))
        .with_state(state);

    let router = if let Some(dir) = dist_dir {
        let not_found_path = dir.join("404.html");
        let features_path = dir.join("features").join("index.html");
        let samples_path = dir.join("samples").join("index.html");
        let how_path = dir.join("how-it-works").join("index.html");
        let workspace_path = dir.join("workspace").join("index.html");

        let serve_dir = ServeDir::new(dir).not_found_service(get({
            let p = not_found_path.clone();
            move || serve_html_file(p.clone(), StatusCode::NOT_FOUND)
        }));

        api.route(
            "/features",
            get({
                let p = features_path.clone();
                move || serve_html_file(p.clone(), StatusCode::OK)
            }),
        )
        .route(
            "/samples",
            get({
                let p = samples_path.clone();
                move || serve_html_file(p.clone(), StatusCode::OK)
            }),
        )
        .route(
            "/how-it-works",
            get({
                let p = how_path.clone();
                move || serve_html_file(p.clone(), StatusCode::OK)
            }),
        )
        .route(
            "/workspace",
            get({
                let p = workspace_path.clone();
                move || serve_html_file(p.clone(), StatusCode::OK)
            }),
        )
        .route(
            "/404",
            get({
                let p = not_found_path.clone();
                move || serve_html_file(p.clone(), StatusCode::NOT_FOUND)
            }),
        )
        .fallback_service(serve_dir)
    } else {
        api.fallback(|| async {
            (
                StatusCode::NOT_FOUND,
                Json(json!({ "error": "Not found" })),
            )
        })
    };

    router
        .layer(middleware::from_fn(seo_middleware))
        .layer(CorsLayer::permissive())
}

#[tokio::main]
async fn main() {
    let db_path = std::env::var("SCOPEGUARD_DB_PATH")
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from("server/data/db.json"));

    let dist_path = std::env::var("SCOPEGUARD_DIST_DIR")
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from("dist"));

    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|v| v.parse().ok())
        .unwrap_or(5173);

    let dist_opt = if dist_path.exists() {
        Some(dist_path)
    } else {
        None
    };

    let state = AppState {
        store: Arc::new(FileStore::new(db_path)),
        started_at: Instant::now(),
    };

    let app = build_router(state, dist_opt);
    let host = std::env::var("SCOPEGUARD_HOST").unwrap_or_else(|_| "0.0.0.0".to_owned());
    let addr = format!("{host}:{port}");
    let listener = tokio::net::TcpListener::bind(&addr)
        .await
        .expect("Failed to bind TCP listener");

    println!("ScopeGuard Rust (Axum) listening on http://localhost:{port}");
    axum::serve(listener, app).await.expect("Server error");
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::body::Body;
    use axum::http::{Method, Request};
    use http_body_util::BodyExt;
    use tower::ServiceExt;

    async fn send_json(
        app: &Router,
        method: Method,
        uri: &str,
        body: Option<Value>,
    ) -> (StatusCode, Value) {
        let req_builder = Request::builder()
            .method(method)
            .uri(uri)
            .header("content-type", "application/json");
        let req = match body {
            Some(v) => req_builder.body(Body::from(v.to_string())).unwrap(),
            None => req_builder.body(Body::empty()).unwrap(),
        };
        let res = app.clone().oneshot(req).await.unwrap();
        let status = res.status();
        let bytes = res.into_body().collect().await.unwrap().to_bytes();
        let json: Value = serde_json::from_slice(&bytes).unwrap_or(Value::Null);
        (status, json)
    }

    #[tokio::test]
    async fn rust_api_end_to_end() {
        let temp_dir = std::env::temp_dir().join(format!(
            "scopeguard-rust-test-{}",
            Utc::now().timestamp_nanos_opt().unwrap_or(1)
        ));
        let db_path = temp_dir.join("db.json");
        let state = AppState {
            store: Arc::new(FileStore::new(&db_path)),
            started_at: Instant::now(),
        };
        let app = build_router(state, None);

        let (status, health) = send_json(&app, Method::GET, "/api/health", None).await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(health["status"], "ok");
        assert_eq!(health["runtime"], "rust-axum");

        let (status, analyzed) = send_json(
            &app,
            Method::POST,
            "/api/analyze",
            Some(json!({
                "rawText": "Build a landing page with HubSpot integration. Budget $120/hr."
            })),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(analyzed["analysis"]["stats"]["confirmedCount"], 3);

        let (status, created) = send_json(
            &app,
            Method::POST,
            "/api/history",
            Some(json!({
                "title": "Rust API Test",
                "rawText": "Build a 5 pages website with Stripe.",
                "clarityScore": 45,
                "riskLevel": "Moderate"
            })),
        )
        .await;
        assert_eq!(status, StatusCode::CREATED);
        let id = created["item"]["id"].as_str().unwrap().to_string();

        let (status, fetched) =
            send_json(&app, Method::GET, &format!("/api/history/{id}"), None).await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(fetched["item"]["title"], "Rust API Test");

        let (status, patched) = send_json(
            &app,
            Method::PATCH,
            &format!("/api/history/{id}"),
            Some(json!({ "clientAnswers": { "q-1": "March 15" } })),
        )
        .await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(patched["item"]["clientAnswers"]["q-1"], "March 15");

        let (status, deleted) =
            send_json(&app, Method::DELETE, &format!("/api/history/{id}"), None).await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(deleted["remaining"], 0);

        let rules_payload = json!({
            "customRules": {
                "confirmedKeywords": [{ "keyword": "WebSockets", "pillar": "features" }],
                "unclearKeywords": [{ "keyword": "blazing fast", "pillar": "acceptance" }]
            }
        });
        let (status, _) = send_json(&app, Method::PUT, "/api/rules", Some(rules_payload)).await;
        assert_eq!(status, StatusCode::OK);

        let (status, rules_res) = send_json(&app, Method::GET, "/api/rules", None).await;
        assert_eq!(status, StatusCode::OK);
        assert_eq!(
            rules_res["customRules"]["confirmedKeywords"][0]["keyword"],
            "WebSockets"
        );

        let (status, not_found) = send_json(&app, Method::GET, "/does-not-exist", None).await;
        assert_eq!(status, StatusCode::NOT_FOUND);
        assert_eq!(not_found["error"], "Not found");

        let _ = std::fs::remove_dir_all(&temp_dir);
    }
}
