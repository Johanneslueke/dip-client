-- +goose Up
-- +goose StatementBegin
-- Add indexes on vorgang relation tables to speed up JOINs and filter queries
CREATE INDEX IF NOT EXISTS idx_vorgang_initiative_vorgang_id ON vorgang_initiative(vorgang_id);
CREATE INDEX IF NOT EXISTS idx_vorgang_initiative_initiative ON vorgang_initiative(initiative);
CREATE INDEX IF NOT EXISTS idx_vorgang_sachgebiet_vorgang_id ON vorgang_sachgebiet(vorgang_id);
CREATE INDEX IF NOT EXISTS idx_vorgang_sachgebiet_sachgebiet ON vorgang_sachgebiet(sachgebiet);
CREATE INDEX IF NOT EXISTS idx_vorgang_deskriptor_vorgang_id ON vorgang_deskriptor(vorgang_id);
CREATE INDEX IF NOT EXISTS idx_drucksache_vorgangsbezug_vorgang_id ON drucksache_vorgangsbezug(vorgang_id);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP INDEX IF EXISTS idx_vorgang_initiative_vorgang_id;
DROP INDEX IF EXISTS idx_vorgang_initiative_initiative;
DROP INDEX IF EXISTS idx_vorgang_sachgebiet_vorgang_id;
DROP INDEX IF EXISTS idx_vorgang_sachgebiet_sachgebiet;
DROP INDEX IF EXISTS idx_vorgang_deskriptor_vorgang_id;
DROP INDEX IF EXISTS idx_drucksache_vorgangsbezug_vorgang_id;
-- +goose StatementEnd
