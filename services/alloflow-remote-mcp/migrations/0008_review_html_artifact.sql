-- Wave 13: Accessible HTML artifact columns so completed_with_review runs can
-- deliver verified accessible HTML + privacy-safe report while keeping unverified
-- tagged PDFs withheld (result_size_bytes / result_sha256 remain NULL when withheld).
ALTER TABLE jobs ADD COLUMN html_key TEXT;
ALTER TABLE jobs ADD COLUMN html_size_bytes INTEGER;
ALTER TABLE jobs ADD COLUMN html_sha256 TEXT;
