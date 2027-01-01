ALTER TABLE items ADD COLUMN parent INTEGER;
CREATE TABLE vec (doc_id TEXT,title TEXT,path TEXT,body TEXT,e TEXT);
CREATE INDEX vec_doc ON vec(doc_id);
CREATE TABLE conv (id TEXT PRIMARY KEY,title TEXT,at INTEGER);
CREATE TABLE msg (conv TEXT,role TEXT,content TEXT,sources TEXT,at INTEGER);
