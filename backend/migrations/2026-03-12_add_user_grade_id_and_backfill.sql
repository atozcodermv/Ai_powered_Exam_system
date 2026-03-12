-- Adds student -> grade mapping on the `user` table and backfills legacy rows.
-- Note: This project currently uses `spring.jpa.hibernate.ddl-auto=update`,
-- so Hibernate may already create the `grade_id` column automatically.
-- Keep this script for production / manual migration workflows.

-- 1) Schema change
ALTER TABLE `user`
  ADD COLUMN `grade_id` INT NULL;

CREATE INDEX `idx_user_grade_id` ON `user` (`grade_id`);

ALTER TABLE `user`
  ADD CONSTRAINT `fk_user_grade`
  FOREIGN KEY (`grade_id`) REFERENCES `grade` (`id`);

-- 2) Backfill: set grade_id from grade_teacher_mapping using teacher_id
-- If a teacher is assigned to multiple grades, we choose the smallest grade_id.
UPDATE `user` u
JOIN (
  SELECT teacher_id, MIN(grade_id) AS grade_id
  FROM grade_teacher_mapping
  GROUP BY teacher_id
) tg ON tg.teacher_id = u.teacher_id
SET u.grade_id = tg.grade_id
WHERE u.role = 'Student'
  AND u.teacher_id IS NOT NULL
  AND u.grade_id IS NULL;

