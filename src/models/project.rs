use laravel::auth::policy;
use laravel::model::{HasMany, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

use crate::models::{Task, User};

#[model]
pub struct Project {
    pub id: u64,
    pub owner_id: u64,
    pub name: String,
    pub description: Option<String>,
    pub deadline: Option<Timestamp>,
    pub budget: Decimal,
    #[default]
    pub estimated_minutes: i64,
    #[default]
    pub status: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub tasks: HasMany<Task>,
}

pub struct ProjectPolicy;

#[policy]
impl ProjectPolicy {
    pub fn view(user: &User, project: &Project) -> bool {
        user.id == project.owner_id || user.is_admin()
    }

    pub fn manage(user: &User, project: &Project) -> bool {
        user.id == project.owner_id || user.is_admin()
    }
}
