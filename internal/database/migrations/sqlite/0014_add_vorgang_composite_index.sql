-- +goose Up
-- +goose StatementBegin
-- Create composite index on vorgang table for efficient filtering by vorgangstyp and sorting by datum
-- This significantly improves query performance when listing Vorgänge with ORDER BY datum
CREATE INDEX IF NOT EXISTS idx_vorgang_typ_datum ON vorgang(vorgangstyp, datum);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP INDEX IF EXISTS idx_vorgang_typ_datum;
-- +goose StatementEnd
