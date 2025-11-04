CREATE TABLE IF NOT EXISTS books (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    rating INTEGER,
    review TEXT,
    date_read DATE DEFAULT CURRENT_DATE,
    cover_id TEXT
);
