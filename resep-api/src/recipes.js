import { Router } from 'express';
import pool from './db.js';
import { optionalAuth, requireAuth } from './auth.js';
import {
  recipeMediaUpload,
  removeUploadedFile,
  singleRecipeMediaUpload,
  uploadedFilePath,
} from './mediaUpload.js';

const router = Router();
const fields = ['title', 'category', 'prep_time', 'ingredients', 'instructions'];
const recipeSelect = `SELECT r.id, r.user_id, r.title, r.category, r.prep_time, r.ingredients,
  r.instructions, (rf.recipe_id IS NOT NULL) AS is_favorite, r.photo_file, r.video_file, r.created_at
  FROM recipes r
  LEFT JOIN recipe_favorites rf ON rf.recipe_id = r.id AND rf.user_id = ?`;

async function findRecipe(id, userId) {
  const [rows] = await pool.execute(`${recipeSelect} WHERE r.id = ?`, [userId || 0, id]);
  return rows[0];
}

function recipeInput(body) {
  const values = {};
  for (const field of fields) {
    const value = typeof body?.[field] === 'string' ? body[field].trim() : '';
    if (!value) return { error: `${field} wajib diisi.` };
    values[field] = value;
  }
  return { values };
}

function validId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function serializeRecipe(row) {
  const { photo_file: photoFile, video_file: videoFile, ...recipe } = row;
  return {
    ...recipe,
    is_favorite: Boolean(row.is_favorite),
    photo_url: photoFile ? `/api/recipes/${row.id}/media/photo` : null,
    video_url: videoFile ? `/api/recipes/${row.id}/media/video` : null,
  };
}

function requestFiles(req) {
  return Object.values(req.files || {}).flat().filter(Boolean);
}

async function removeRequestFiles(req) {
  await Promise.all(requestFiles(req).map(async (file) => {
    try {
      await removeUploadedFile(file.filename);
    } catch (error) {
      console.error('Gagal membersihkan unggahan resep:', error);
    }
  }));
}

function parseRemovalFlag(value) {
  if (value === undefined || value === false || value === 'false') return false;
  if (value === true || value === 'true') return true;
  return null;
}

router.get('/', optionalAuth, async (req, res) => {
  const conditions = [];
  const parameters = [req.userId || 0];
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';

  if (search) {
    conditions.push('(r.title LIKE ? OR r.ingredients LIKE ?)');
    parameters.push(`%${search}%`, `%${search}%`);
  }
  if (category && category !== 'Semua') {
    conditions.push('r.category = ?');
    parameters.push(category);
  }

  const [rows] = await pool.execute(
    `${recipeSelect} WHERE ${conditions.length ? conditions.join(' AND ') : '1 = 1'} ORDER BY r.id DESC`,
    parameters,
  );
  return res.json(rows.map(serializeRecipe));
});

router.get('/:id', optionalAuth, async (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(404).json({ message: 'Resep tidak ditemukan.' });
  const recipe = await findRecipe(id, req.userId);
  if (!recipe) return res.status(404).json({ message: 'Resep tidak ditemukan.' });
  return res.json(serializeRecipe(recipe));
});

router.put('/:id/media/:kind', requireAuth, singleRecipeMediaUpload, async (req, res, next) => {
  const id = validId(req.params.id);
  const column = req.params.kind === 'photo' ? 'photo_file' : req.params.kind === 'video' ? 'video_file' : null;
  const file = req.file;
  if (!id || !column || !file) {
    if (file) await removeUploadedFile(file.filename);
    return res.status(!id || !column ? 404 : 400).json({ message: 'File media tidak valid.' });
  }
  if ((column === 'photo_file' && !file.mimetype.startsWith('image/'))
    || (column === 'video_file' && !file.mimetype.startsWith('video/'))) {
    await removeUploadedFile(file.filename);
    return res.status(400).json({ message: 'Tipe file tidak sesuai dengan media resep.' });
  }
  if (column === 'photo_file' && file.size > 10 * 1024 * 1024) {
    await removeUploadedFile(file.filename);
    return res.status(413).json({ message: 'Ukuran foto maksimal 10 MB.' });
  }

  const existing = await findRecipe(id, req.userId);
  if (!existing) {
    await removeUploadedFile(file.filename);
    return res.status(404).json({ message: 'Resep tidak ditemukan.' });
  }

  const oldFile = existing[column];
  try {
    await pool.execute(
      `UPDATE recipes SET ${column} = ? WHERE id = ? AND user_id = ?`,
      [file.filename, id, req.userId],
    );
    if (oldFile) {
      try {
        await removeUploadedFile(oldFile);
      } catch (cause) {
        console.error('Gagal menghapus media resep lama:', cause);
      }
    }
    return res.json(serializeRecipe({ ...existing, [column]: file.filename }));
  } catch (cause) {
    await removeUploadedFile(file.filename);
    return next(cause);
  }
});

router.delete('/:id/media/:kind', requireAuth, async (req, res) => {
  const id = validId(req.params.id);
  const column = req.params.kind === 'photo' ? 'photo_file' : req.params.kind === 'video' ? 'video_file' : null;
  if (!id || !column) return res.status(404).json({ message: 'Media tidak ditemukan.' });

  const existing = await findRecipe(id, req.userId);
  if (!existing) return res.status(404).json({ message: 'Resep tidak ditemukan.' });

  await pool.execute(
    `UPDATE recipes SET ${column} = NULL WHERE id = ? AND user_id = ?`,
    [id, req.userId],
  );
  if (existing[column]) {
    try {
      await removeUploadedFile(existing[column]);
    } catch (cause) {
      console.error('Gagal menghapus media resep:', cause);
    }
  }
  return res.json(serializeRecipe({ ...existing, [column]: null }));
});

router.get('/:id/media/:kind', optionalAuth, async (req, res, next) => {
  const id = validId(req.params.id);
  const column = req.params.kind === 'photo' ? 'photo_file' : req.params.kind === 'video' ? 'video_file' : null;
  if (!id || !column) return res.status(404).json({ message: 'Media tidak ditemukan.' });

  const recipe = await findRecipe(id, req.userId);
  const filename = recipe?.[column];
  const filePath = filename ? uploadedFilePath(filename) : null;
  if (!filePath) return res.status(404).json({ message: 'Media tidak ditemukan.' });

  res.set('Cache-Control', 'private, max-age=300');
  res.set('X-Content-Type-Options', 'nosniff');
  return res.sendFile(filePath, (error) => {
    if (!error) return;
    if (error.code === 'ENOENT' && !res.headersSent) {
      res.status(404).json({ message: 'File media tidak ditemukan.' });
      return;
    }
    next(error);
  });
});

router.post('/', requireAuth, recipeMediaUpload, async (req, res, next) => {
  const { values, error } = recipeInput(req.body);
  if (error) {
    await removeRequestFiles(req);
    return res.status(400).json({ message: error });
  }

  const photoFile = req.files?.photo?.[0]?.filename || null;
  const videoFile = req.files?.video?.[0]?.filename || null;
  if (req.files?.photo?.[0]?.size > 10 * 1024 * 1024) {
    await removeRequestFiles(req);
    return res.status(413).json({ message: 'Ukuran foto maksimal 10 MB.' });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO recipes (user_id, title, category, prep_time, ingredients, instructions, photo_file, video_file)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.userId, values.title, values.category, values.prep_time, values.ingredients, values.instructions, photoFile, videoFile],
    );
    return res.status(201).json(serializeRecipe(await findRecipe(result.insertId, req.userId)));
  } catch (cause) {
    await removeRequestFiles(req);
    return next(cause);
  }
});

router.put('/:id', requireAuth, recipeMediaUpload, async (req, res, next) => {
  const id = validId(req.params.id);
  if (!id) {
    await removeRequestFiles(req);
    return res.status(404).json({ message: 'Resep tidak ditemukan.' });
  }

  const existing = await findRecipe(id, req.userId);
  if (!existing) {
    await removeRequestFiles(req);
    return res.status(404).json({ message: 'Resep tidak ditemukan.' });
  }

  const { values, error } = recipeInput(req.body);
  const removePhoto = parseRemovalFlag(req.body?.remove_photo);
  const removeVideo = parseRemovalFlag(req.body?.remove_video);
  if (error || removePhoto === null || removeVideo === null) {
    await removeRequestFiles(req);
    return res.status(400).json({ message: error || 'Pilihan media tidak valid.' });
  }

  const photoUpload = req.files?.photo?.[0];
  const videoUpload = req.files?.video?.[0];
  if (photoUpload?.size > 10 * 1024 * 1024) {
    await removeRequestFiles(req);
    return res.status(413).json({ message: 'Ukuran foto maksimal 10 MB.' });
  }

  const photoFile = photoUpload?.filename || (removePhoto ? null : existing.photo_file);
  const videoFile = videoUpload?.filename || (removeVideo ? null : existing.video_file);

  try {
    await pool.execute(
      `UPDATE recipes SET title = ?, category = ?, prep_time = ?, ingredients = ?, instructions = ?, photo_file = ?, video_file = ?
     WHERE id = ? AND user_id = ?`,
      [values.title, values.category, values.prep_time, values.ingredients, values.instructions, photoFile, videoFile, id, req.userId],
    );
    for (const oldFile of [
      photoUpload && existing.photo_file,
      videoUpload && existing.video_file,
      removePhoto && existing.photo_file,
      removeVideo && existing.video_file,
    ]) {
      if (oldFile) {
        try {
          await removeUploadedFile(oldFile);
        } catch (cause) {
          console.error('Gagal menghapus media resep lama:', cause);
        }
      }
    }
    return res.json(serializeRecipe(await findRecipe(id, req.userId)));
  } catch (cause) {
    await removeRequestFiles(req);
    return next(cause);
  }
});

router.patch('/:id/favorite', requireAuth, async (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(404).json({ message: 'Resep tidak ditemukan.' });
  const recipe = await findRecipe(id, req.userId);
  if (!recipe) return res.status(404).json({ message: 'Resep tidak ditemukan.' });
  const [deleted] = await pool.execute(
    'DELETE FROM recipe_favorites WHERE user_id = ? AND recipe_id = ?',
    [req.userId, id],
  );
  if (!deleted.affectedRows) {
    await pool.execute(
      'INSERT IGNORE INTO recipe_favorites (user_id, recipe_id) VALUES (?, ?)',
      [req.userId, id],
    );
  }
  return res.json(serializeRecipe(await findRecipe(id, req.userId)));
});

router.delete('/:id', requireAuth, async (req, res) => {
  const id = validId(req.params.id);
  if (!id) return res.status(404).json({ message: 'Resep tidak ditemukan.' });
  const [rows] = await pool.execute(
    `SELECT photo_file, video_file FROM recipes WHERE id = ? AND user_id = ?`,
    [id, req.userId],
  );
  if (!rows[0]) return res.status(404).json({ message: 'Resep tidak ditemukan.' });
  const [result] = await pool.execute(
    'DELETE FROM recipes WHERE id = ? AND user_id = ?',
    [id, req.userId],
  );
  if (!result.affectedRows) return res.status(404).json({ message: 'Resep tidak ditemukan.' });
  for (const filename of [rows[0].photo_file, rows[0].video_file]) {
    if (!filename) continue;
    try {
      await removeUploadedFile(filename);
    } catch (error) {
      console.error('Gagal menghapus media resep:', error);
    }
  }
  return res.status(204).end();
});

export default router;
