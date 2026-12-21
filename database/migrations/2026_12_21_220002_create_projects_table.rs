use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("projects", |table| {
            table.id();
            table.foreign_id("owner_id").references("users").cascade_on_delete();
            table.string("name").length(120);
            table.text("description").nullable();
            table.timestamp("deadline").nullable();
            table.decimal("budget", 12, 2);
            table.integer("estimated_minutes").default(0);
            table.string("status").default("active");
            table.timestamps();

            table.index(["owner_id", "status"]);
        })
        .await
}
