-- User Preferences Table
CREATE TABLE user_preferences (
  user_id VARCHAR(255) PRIMARY KEY,
  categories JSONB NOT NULL DEFAULT '{}', -- e.g. {"transactional": ["push", "email"], "promotional": ["in_app"]}
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Notification History Table
CREATE TABLE notification_history (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL, -- e.g. order_status
  channel VARCHAR(50) NOT NULL, -- push, in_app, email, sms
  status VARCHAR(50) NOT NULL, -- sent, failed, delivered
  message TEXT,
  metadata JSONB,
  sent_at TIMESTAMP DEFAULT NOW()
);

-- Index for performance
CREATE INDEX idx_notification_history_user_id ON notification_history(user_id);
CREATE INDEX idx_notification_history_sent_at ON notification_history(sent_at);