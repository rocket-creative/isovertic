-- Apply BEFORE deploying the code that writes visibility_answers.model.
alter table public.visibility_answers add column if not exists model text;
comment on column public.visibility_answers.model is 'Model version the provider reported for this answer, for the evidence trail.';
