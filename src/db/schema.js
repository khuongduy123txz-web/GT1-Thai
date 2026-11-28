'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

// shortcut: SQLite WAL single-writer fits <500 write req/s; move to Postgres if deployed multi-node.
const DEFAULT_DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', '..', 'data', 'hust_algebra.sqlite');

let sharedDb = null;

function openDatabase(dbPath = DEFAULT_DB_PATH) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  initSchema(db);
  return db;
}

function getDb() {
  if (!sharedDb) {
    sharedDb = openDatabase();
  }
  return sharedDb;
}

function closeDb() {
  if (sharedDb) {
    sharedDb.close();
    sharedDb = null;
  }
}

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS sources (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      authors TEXT NOT NULL,
      publisher TEXT NOT NULL,
      chapter_section TEXT NOT NULL,
      url TEXT DEFAULT '',
      verified INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS courses (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      credits INTEGER NOT NULL,
      credit_structure TEXT NOT NULL,
      major_group_label TEXT NOT NULL,
      target_majors_json TEXT NOT NULL,
      comparison_to_mi1141 TEXT NOT NULL,
      focus_profile TEXT NOT NULL,
      verification_status TEXT NOT NULL DEFAULT 'verified',
      verification_note TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS chapters (
      id TEXT PRIMARY KEY,
      chapter_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      mindmap_json TEXT NOT NULL,
      downstream_courses_json TEXT NOT NULL,
      source_id TEXT NOT NULL REFERENCES sources(id)
    );

    CREATE TABLE IF NOT EXISTS course_chapter_mappings (
      course_code TEXT NOT NULL REFERENCES courses(code) ON DELETE CASCADE,
      chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      included INTEGER NOT NULL DEFAULT 1,
      depth_level TEXT NOT NULL DEFAULT 'full',
      scope_note TEXT NOT NULL DEFAULT '',
      weight_percent INTEGER NOT NULL DEFAULT 20,
      PRIMARY KEY (course_code, chapter_id)
    );

    CREATE TABLE IF NOT EXISTS topics (
      id TEXT PRIMARY KEY,
      chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      order_index INTEGER NOT NULL,
      title TEXT NOT NULL,
      is_abstract_structure INTEGER NOT NULL DEFAULT 0,
      is_economics_focus INTEGER NOT NULL DEFAULT 0,
      difficulty INTEGER NOT NULL DEFAULT 2,
      theory_markdown TEXT NOT NULL,
      formula_sheet_markdown TEXT NOT NULL,
      condition_checklist_json TEXT NOT NULL,
      specialized_application_markdown TEXT NOT NULL,
      common_pitfalls_markdown TEXT NOT NULL,
      source_id TEXT NOT NULL REFERENCES sources(id),
      source_ref TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS flashcards (
      id TEXT PRIMARY KEY,
      topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      front_prompt TEXT NOT NULL,
      back_answer TEXT NOT NULL,
      card_type TEXT NOT NULL DEFAULT 'definition',
      for_groups_json TEXT NOT NULL DEFAULT '[1,2,3]',
      source_ref TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS exercises (
      id TEXT PRIMARY KEY,
      topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      course_tags_json TEXT NOT NULL DEFAULT '["MI1141","MI1142","MI1143","MI1144"]',
      exercise_type TEXT NOT NULL,
      question_markdown TEXT NOT NULL,
      options_json TEXT NOT NULL,
      correct_answer TEXT NOT NULL,
      hint_1_direction TEXT NOT NULL,
      hint_2_method TEXT NOT NULL,
      hint_3_steps TEXT NOT NULL,
      full_solution_markdown TEXT NOT NULL,
      error_trap_map_json TEXT NOT NULL DEFAULT '{}',
      requires_sign_grid INTEGER NOT NULL DEFAULT 0,
      source_ref TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      student_code TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'student',
      learner_group INTEGER NOT NULL DEFAULT 1,
      major_group TEXT NOT NULL DEFAULT 'Nhóm ngành 1',
      major_name TEXT NOT NULL DEFAULT 'Khoa học máy tính (IT1)',
      course_code TEXT NOT NULL DEFAULT 'MI1141' REFERENCES courses(code),
      learning_goal TEXT NOT NULL DEFAULT '',
      self_level TEXT NOT NULL DEFAULT 'beginner',
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      diagnostic_completed INTEGER NOT NULL DEFAULT 0,
      current_day INTEGER NOT NULL DEFAULT 1,
      streak_days INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS roadmaps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_code TEXT NOT NULL REFERENCES courses(code),
      learner_group INTEGER NOT NULL,
      title TEXT NOT NULL,
      mode TEXT NOT NULL,
      total_days INTEGER NOT NULL DEFAULT 14,
      strategy_summary TEXT NOT NULL,
      diagnostic_summary_json TEXT NOT NULL DEFAULT '{}',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS roadmap_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      roadmap_id INTEGER NOT NULL REFERENCES roadmaps(id) ON DELETE CASCADE,
      stage_number INTEGER NOT NULL,
      stage_title TEXT NOT NULL,
      stage_goal TEXT NOT NULL,
      completion_criteria TEXT NOT NULL,
      day_number INTEGER NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 1,
      item_type TEXT NOT NULL,
      topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
      chapter_id TEXT REFERENCES chapters(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      estimated_minutes INTEGER NOT NULL DEFAULT 15,
      mastery_tag TEXT NOT NULL DEFAULT 'standard',
      review_origin_day INTEGER,
      requires_flashcard_gate INTEGER NOT NULL DEFAULT 0,
      flashcard_gate_passed INTEGER NOT NULL DEFAULT 0,
      completed INTEGER NOT NULL DEFAULT 0,
      score REAL,
      completed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS flashcard_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      flashcard_id TEXT NOT NULL REFERENCES flashcards(id) ON DELETE CASCADE,
      memory_level TEXT NOT NULL DEFAULT 'new',
      interval_step INTEGER NOT NULL DEFAULT 0,
      successful_retrievals INTEGER NOT NULL DEFAULT 0,
      total_reviews INTEGER NOT NULL DEFAULT 0,
      next_review_day INTEGER NOT NULL DEFAULT 1,
      next_review_date TEXT NOT NULL DEFAULT (date('now')),
      last_reviewed_at TEXT,
      UNIQUE (user_id, flashcard_id)
    );

    CREATE TABLE IF NOT EXISTS exercise_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      exercise_id TEXT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
      selected_answer TEXT NOT NULL,
      is_correct INTEGER NOT NULL,
      hints_used INTEGER NOT NULL DEFAULT 0,
      time_spent_seconds INTEGER NOT NULL DEFAULT 0,
      solution_unlocked INTEGER NOT NULL DEFAULT 0,
      reason_error_type TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS error_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      exercise_id TEXT REFERENCES exercises(id) ON DELETE SET NULL,
      chapter_id TEXT REFERENCES chapters(id) ON DELETE SET NULL,
      topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
      reason_type TEXT NOT NULL,
      error_label TEXT NOT NULL,
      cause_explanation TEXT NOT NULL,
      remediation_advice TEXT NOT NULL,
      resolved INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS test_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      test_type TEXT NOT NULL,
      score INTEGER NOT NULL,
      max_score INTEGER NOT NULL,
      chapter_breakdown_json TEXT NOT NULL DEFAULT '{}',
      reason_breakdown_json TEXT NOT NULL DEFAULT '{}',
      comparison_delta_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

module.exports = {
  DEFAULT_DB_PATH,
  openDatabase,
  getDb,
  closeDb,
  initSchema,
};
