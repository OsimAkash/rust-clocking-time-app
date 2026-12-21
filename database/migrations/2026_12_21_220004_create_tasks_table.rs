use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("tasks", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.foreign_id("created_by").references("users").cascade_on_delete();
            table.foreign_id("assigned_to").nullable().references("users").null_on_delete();
            table.string("title").length(160);
            table.text("description").nullable();
            table.string("priority").default("medium");
            table.string("status").default("todo");
            table.timestamp("due_at").nullable();
            table.integer("estimated_minutes").default(0);
            table.timestamps();

            table.index(["project_id", "status"]);
            table.index(["assigned_to", "status"]);
        })
        .await
}
