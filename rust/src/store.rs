use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use tokio::sync::Mutex;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(untagged)]
pub enum CustomKeywordEntry {
    Simple(String),
    Detailed {
        keyword: String,
        #[serde(default = "default_pillar")]
        pillar: String,
    },
}

fn default_pillar() -> String {
    "scope".to_string()
}

impl CustomKeywordEntry {
    pub fn normalized(&self) -> (String, String) {
        match self {
            CustomKeywordEntry::Simple(s) => (s.trim().to_string(), "scope".to_string()),
            CustomKeywordEntry::Detailed { keyword, pillar } => {
                let p = if pillar.trim().is_empty() {
                    "scope".to_string()
                } else {
                    pillar.clone()
                };
                (keyword.trim().to_string(), p)
            }
        }
    }
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct CustomRules {
    #[serde(default)]
    pub confirmed_keywords: Vec<CustomKeywordEntry>,
    #[serde(default)]
    pub unclear_keywords: Vec<CustomKeywordEntry>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HistoryEntry {
    pub id: String,
    pub title: String,
    pub raw_text: String,
    #[serde(default)]
    pub edited_sections: serde_json::Value,
    #[serde(default)]
    pub checklist_items: Vec<serde_json::Value>,
    #[serde(default)]
    pub client_answers: serde_json::Value,
    #[serde(default)]
    pub clarity_score: u32,
    #[serde(default = "default_risk_level")]
    pub risk_level: String,
    pub saved_at: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub updated_at: Option<String>,
}

fn default_risk_level() -> String {
    "High".to_string()
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DbData {
    #[serde(default)]
    pub history: Vec<HistoryEntry>,
    #[serde(default)]
    pub custom_rules: CustomRules,
}

pub struct FileStore {
    path: PathBuf,
    lock: Mutex<()>,
}

impl FileStore {
    pub fn new(path: impl AsRef<Path>) -> Self {
        Self {
            path: path.as_ref().to_path_buf(),
            lock: Mutex::new(()),
        }
    }

    pub async fn read_db(&self) -> Result<DbData, String> {
        let _guard = self.lock.lock().await;
        match tokio::fs::read_to_string(&self.path).await {
            Ok(raw) => {
                let parsed: DbData = serde_json::from_str(&raw).unwrap_or_default();
                Ok(parsed)
            }
            Err(_) => {
                let seed = DbData::default();
                self.write_locked(&seed).await?;
                Ok(seed)
            }
        }
    }

    pub async fn write_db(&self, data: &DbData) -> Result<(), String> {
        let _guard = self.lock.lock().await;
        self.write_locked(data).await
    }

    async fn write_locked(&self, data: &DbData) -> Result<(), String> {
        if let Some(parent) = self.path.parent() {
            tokio::fs::create_dir_all(parent)
                .await
                .map_err(|e| format!("Failed to create db directory: {e}"))?;
        }
        let json = serde_json::to_string_pretty(data)
            .map_err(|e| format!("Failed to serialize db: {e}"))?;
        tokio::fs::write(&self.path, json)
            .await
            .map_err(|e| format!("Failed to write db: {e}"))
    }
}
