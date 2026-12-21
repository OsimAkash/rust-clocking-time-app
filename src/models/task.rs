use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{Project, User};

#[model]
pub struct Task {
    pub id: u64,
    pub project_id: u64,
    pub created_by: u64,
    pub assigned_to: Option<u64>,
    pub title: String,
    pub description: Option<String>,
    #[default]
    pub priority: String,
    #[default]
    pub status: String,
    pub due_at: Option<Timestamp>,
    #[default]
    pub estimated_minutes: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,
    #[belongs_to(foreign_key = "assigned_to")]
    pub assignee: BelongsTo<Option<User>>,
}
