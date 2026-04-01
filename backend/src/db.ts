import Database from "better-sqlite3";

const db = new Database('survey.db');

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP 
    );

    CREATE TABLE IF NOT EXISTS questions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        desc_text TEXT,
        type TEXT NOT NULL DEFAULT 'text'
    );

    CREATE TABLE  IF NOT EXISTS responses(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        question_id INTEGER NOT NuLL,
        answer TEXT NOT NULL,
        submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES USERS(id),
        FOREIGN KEY (question_id) REFERENCES questions(id) 
    );
`);

const count = db.prepare('SELECT COUNT(*) as c FROM questions').get() as { c: number};
if (count.c === 0){
    const insert = db.prepare(
        'INSERT INTO questions (title, desc_text, type) VALUES (?,?,?)'
    );
    insert.run('What is your age?', 'Please enter your current age.', 'number');
    insert.run('What is your annula income range?', 'e.g Under $50k, $50k-$100k, over $100k', 'text');
    insert.run('Do you have any chronic health conditions?', 'e.g. diabetes, heart disease, etc.', 'textarea');
    insert.run('Do you have long-term care insurance?', 'Answer Yes or No and explain briefly.','text');
    insert.run('What are your biggest financial concerns for retirement?','Pleasee describe briefly','textarea');
}

export default db;
