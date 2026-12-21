use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("activity_logs", |table| {
            table.id();
            table.foreign_id("user_id").nullable().references("users").null_on_delete();
            table.string("action");
            table.string("subject_type");
            table.big_integer("subject_id").nullable();
            table.text("description").nullable();
            table.timestamps();

            table.index(["user_id", "created_at"]);
            table.index(["subject_type", "subject_id"]);
        })
        .await
}
