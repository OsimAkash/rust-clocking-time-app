use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("shifts", |table| {
            table.foreign_id("project_id").nullable().references("projects").null_on_delete();
            table.foreign_id("task_id").nullable().references("tasks").null_on_delete();
            table.timestamp("paused_at").nullable();
            table.integer("paused_seconds").default(0);
            table.text("description").nullable();
            table.boolean("billable").default(true);
            table.string("status").default("completed");
            table.string("source").default("timer");
            table.timestamp("submitted_at").nullable();
        })
        .await
}
