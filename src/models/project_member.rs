use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct ProjectMember {
    pub id: u64,
    pub project_id: u64,
    pub user_id: u64,
    #[default]
    pub role: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
