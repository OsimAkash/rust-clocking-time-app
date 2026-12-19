use laravel::prelude::*;

use crate::http::handlers::{clock_ins, clock_outs, shifts};

pub fn routes(route: &mut Router) {
    route.get("/", shifts::index);
    route.post("/clock-ins", clock_ins::store);
    route.post("/clock-outs", clock_outs::store);

    route.fallback(async || laravel::abort(404));
}
