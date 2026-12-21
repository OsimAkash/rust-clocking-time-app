use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct ActivityLog {
    pub id: u64,
    pub user_id: Option<u64>,
    pub action: String,
    pub subject_type: String,
    pub subject_id: Option<u64>,
    pub description: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
