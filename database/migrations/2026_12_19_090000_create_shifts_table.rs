use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("shifts", |table| {
            table.id();
            table.timestamp("clocked_in_at");
            table.timestamp("clocked_out_at").nullable();
            table.timestamps();

            table.index(["clocked_in_at", "clocked_out_at"]);
        })
        .await
}
