-- +goose Up
-- +goose StatementBegin
-- Add index on aktivitaet_vorgangsbezug(vorgang_id) to speed up year-based queries
-- This index significantly improves performance when filtering vorgaenge by the year
-- of their first activity (used in gesetzgebung/by-year-details endpoint)
CREATE INDEX IF NOT EXISTS idx_aktivitaet_vorgangsbezug_vorgang_id ON aktivitaet_vorgangsbezug(vorgang_id);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP INDEX IF EXISTS idx_aktivitaet_vorgangsbezug_vorgang_id;
-- +goose StatementEnd
