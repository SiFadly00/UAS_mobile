USE resep_app;

ALTER TABLE recipes
  ADD COLUMN photo_file VARCHAR(80) NULL AFTER is_favorite,
  ADD COLUMN video_file VARCHAR(80) NULL AFTER photo_file;
