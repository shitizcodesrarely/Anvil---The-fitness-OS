-- ANVIL — schema
--
-- Grows module by module, following the DrawDB reference schema
-- linked in the master spec. Nothing is added ahead of the module
-- that needs it.

CREATE DATABASE IF NOT EXISTS anvil
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE anvil;

CREATE TABLE IF NOT EXISTS users (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(120)  NOT NULL,
  email          VARCHAR(255)  NOT NULL UNIQUE,
  password_hash  VARCHAR(255)  NOT NULL,

  -- Referenced by the master spec's Training Modes and Settings sections.
  training_mode  ENUM('aesthetics', 'powerlifting', 'crossfit') NOT NULL DEFAULT 'aesthetics',
  units          ENUM('metric', 'imperial') NOT NULL DEFAULT 'metric',

  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  token_hash  VARCHAR(255) NOT NULL,
  expires_at  TIMESTAMP NOT NULL,
  used_at     TIMESTAMP NULL DEFAULT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_password_reset_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,

  INDEX idx_password_reset_user (user_id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- Workout Logger module
-- ---------------------------------------------------------------

CREATE TABLE IF NOT EXISTS exercises (
  id                 INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name               VARCHAR(120) NOT NULL,
  category           VARCHAR(60)  NOT NULL,   -- e.g. compound, isolation, olympic, cardio
  equipment          VARCHAR(60)  NOT NULL,
  primary_muscle     VARCHAR(60)  NOT NULL,
  secondary_muscles  VARCHAR(255) NULL,       -- comma-separated for now; normalize into a join table if querying by muscle gets heavy
  difficulty         ENUM('beginner', 'intermediate', 'advanced') NOT NULL DEFAULT 'intermediate',
  instructions       TEXT NULL,               -- one step per line
  demo_url           VARCHAR(500) NULL,       -- licensed demonstration media; null until assets are sourced

  UNIQUE KEY uq_exercise_name (name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_favorite_exercises (
  user_id      INT UNSIGNED NOT NULL,
  exercise_id  INT UNSIGNED NOT NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (user_id, exercise_id),
  CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_fav_exercise FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS workout_sessions (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id         INT UNSIGNED NOT NULL,
  name            VARCHAR(120) NOT NULL,
  training_mode   ENUM('aesthetics', 'powerlifting', 'crossfit') NOT NULL DEFAULT 'aesthetics',
  status          ENUM('active', 'paused', 'completed') NOT NULL DEFAULT 'active',
  started_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at    TIMESTAMP NULL DEFAULT NULL,
  total_volume_kg DECIMAL(9,2) NULL DEFAULT NULL,

  CONSTRAINT fk_session_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,

  INDEX idx_sessions_user_status (user_id, status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS session_exercises (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  session_id   INT UNSIGNED NOT NULL,
  exercise_id  INT UNSIGNED NOT NULL,
  order_index  INT UNSIGNED NOT NULL DEFAULT 0,

  CONSTRAINT fk_session_exercise_session
    FOREIGN KEY (session_id) REFERENCES workout_sessions(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_session_exercise_exercise
    FOREIGN KEY (exercise_id) REFERENCES exercises(id),

  INDEX idx_session_exercises_session (session_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS session_sets (
  id                   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  session_exercise_id  INT UNSIGNED NOT NULL,
  set_number           INT UNSIGNED NOT NULL,
  weight_kg            DECIMAL(6,2) NULL,
  reps                 INT UNSIGNED NULL,
  rpe                  DECIMAL(3,1) NULL,
  notes                VARCHAR(500) NULL,
  is_pr                BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at         TIMESTAMP NULL DEFAULT NULL,
  created_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_set_session_exercise
    FOREIGN KEY (session_exercise_id) REFERENCES session_exercises(id)
    ON DELETE CASCADE,

  INDEX idx_sets_session_exercise (session_exercise_id)
) ENGINE=InnoDB;
