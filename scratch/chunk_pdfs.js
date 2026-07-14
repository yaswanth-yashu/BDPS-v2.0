const mysql = require('mysql2/promise');
const crypto = require('crypto');

// Local DB connection pool setup matching lib/db.js parameters
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '123',
  database: process.env.DB_RESOURCES_NAME || process.env.DB_NAME || 'pdf_resources_db',
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
});

const API_KEY = process.env.GEMINI_API_KEY || ''; // Pass via env

const SAMPLE_DOCUMENT_TEXT = `
Python is a high-level, general-purpose programming language. Its design philosophy emphasizes code readability with the use of significant indentation. Python is dynamically typed and garbage-collected. It supports multiple programming paradigms, including structured, object-oriented, and functional programming.

Data structures are a way of organizing and storing data so that they can be accessed and worked with efficiently. They define the relationship between the data, and the operations that can be performed on the data. Common data structures include lists, tuples, dictionaries, sets, and arrays.

A stack is a linear data structure that follows the Last In, First Out (LIFO) principle. This means the last element added to the stack will be the first one to be removed. Standard operations on a stack are push (adding an item), pop (removing an item), and peek (viewing the top item without removing it).

A queue is another linear data structure, but it follows the First In, First Out (FIFO) principle. The first element added to the queue will be the first one to be removed. Standard operations include enqueue (inserting an item at the rear) and dequeue (removing an item from the front).
`;

async function fetchEmbeddings(text) {
  if (!API_KEY) {
    throw new Error('Please configure GEMINI_API_KEY environment variable.');
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'models/gemini-embedding-001',
        content: { parts: [{ text }] },
        outputDimensionality: 768
      })
    }
  );
  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Embedding API failed: ${response.statusText} - ${err}`);
  }
  const data = await response.json();
  return data.embedding?.values;
}

async function run() {
  console.log('--- Starting Local PDF Document Chunker and Vector Seeding ---');

  try {
    // 1. Provision Table if not exists
    console.log('Ensuring LMS Document Chunk table is provisioned in TiDB...');
    const ddl = `
      CREATE TABLE IF NOT EXISTS \`LMS Document Chunk\` (
        id VARCHAR(140) PRIMARY KEY,
        document_id VARCHAR(140) NOT NULL,
        session_id VARCHAR(140) NOT NULL,
        user_id VARCHAR(140) NOT NULL,
        course_id VARCHAR(140) NOT NULL,
        tenant_id VARCHAR(140) NOT NULL,
        chunk_index INT NOT NULL,
        page_number INT NOT NULL,
        content TEXT NOT NULL,
        embedding VECTOR(768) NOT NULL,
        embedding_model VARCHAR(100) NOT NULL,
        embedding_version VARCHAR(20) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(ddl);
    console.log('Table verified/created successfully.');

    // 2. Splitting by paragraph (Paragraph Chunking)
    console.log('Splitting sample text into paragraphs...');
    const paragraphs = SAMPLE_DOCUMENT_TEXT.split('\n\n')
      .map(p => p.trim())
      .filter(p => p.length > 0);

    const docId = crypto.randomUUID();
    const sessionId = 'session_tutor_demo';
    const userId = 'student@example.com';
    const courseId = '1'; // Python Fundamentals
    const tenantId = 'tenant_default';

    for (let i = 0; i < paragraphs.length; i++) {
      const paragraph = paragraphs[i];
      console.log(`\nProcessing chunk ${i + 1}/${paragraphs.length}: "${paragraph.slice(0, 40)}..."`);

      // Generate embedding vector
      const vector = await fetchEmbeddings(paragraph);
      const vectorStr = JSON.stringify(vector);

      // Insert chunk
      const insertSql = `
        INSERT INTO \`LMS Document Chunk\` (
          id, document_id, session_id, user_id, course_id, tenant_id,
          chunk_index, page_number, content, embedding, embedding_model, embedding_version
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'gemini-embedding-001', 'v1')
      `;

      await pool.query(insertSql, [
        crypto.randomUUID(),
        docId,
        sessionId,
        userId,
        courseId,
        tenantId,
        i,
        1, // Page number
        paragraph,
        vectorStr
      ]);
      console.log(`Chunk ${i + 1} successfully seeded to TiDB vector store.`);
    }

    console.log('\n--- Seeding Completed Successfully ---');
  } catch (err) {
    console.error('Execution failed:', err);
  } finally {
    await pool.end();
  }
}

run();
