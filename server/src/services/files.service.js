/*
|--------------------------------------------------------------------------
| UPLOADED FILES — stored in MongoDB (GridFS bucket "uploads")
|--------------------------------------------------------------------------
| A file is known by its path, the same one used in web addresses:
|   media/logo.png  ->  /uploads/media/logo.png
|
| Folders:  media, jobs                     public (website pictures)
|           cv, photos, certs, videos, misc private (candidates' documents,
|                                           only through the admin panel)
*/
const path = require('path');
const { PassThrough } = require('stream');
const { pipeline } = require('stream/promises');
const mongoose = require('mongoose');

const PUBLIC_FOLDERS = new Set(['media', 'jobs']);

const TYPES = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.avif': 'image/avif', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime',
  '.doc': 'application/msword', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xls': 'application/vnd.ms-excel', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
};

const typeOf = (name) => TYPES[path.extname(name).toLowerCase()] || 'application/octet-stream';

const bucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' });

/* newest version of a file, or null */
async function find(name) {
  const [file] = await bucket().find({ filename: String(name) }).sort({ uploadDate: -1 }).limit(1).toArray();
  return file || null;
}

const list = (folder) => bucket().find({ filename: { $gte: `${folder}/`, $lt: `${folder}0` } }).sort({ uploadDate: -1 }).toArray();

async function remove(name) {
  const files = await bucket().find({ filename: String(name) }).toArray();
  for (const file of files) await bucket().delete(file._id);
  return files.length;
}

/* saves a stream; resolves to the size in bytes */
async function save(name, stream) {
  const upload = bucket().openUploadStream(name);
  try {
    await pipeline(stream, upload);
  } catch (error) {
    await upload.abort().catch(() => {});
    throw error;
  }
  return upload.length;
}

const RASTER_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);

function isRasterImageBytes(buf) {
  if (!buf || buf.length < 4) return false;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true; // JPEG
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return true; // PNG
  if (buf.subarray(0, 4).toString('ascii') === 'GIF8') return true; // GIF
  if (buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return true; // WEBP
  if (buf.length >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp') return true; // AVIF / HEIC
  if (buf[0] === 0x42 && buf[1] === 0x4d) return true; // BMP
  return false;
}

function matchesMagicBytes(ext, buf) {
  if (!buf || !buf.length) return false;
  if (RASTER_IMAGE_EXTS.has(ext)) return isRasterImageBytes(buf);
  if (ext === '.pdf') return buf.subarray(0, 4).toString('ascii') === '%PDF';
  if (ext === '.webm') return buf.length >= 4 && buf.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]));
  if (ext === '.mp4' || ext === '.mov') return buf.length >= 8 && ['ftyp', 'moov', 'mdat', 'wide', 'free'].includes(buf.subarray(4, 8).toString('ascii'));
  if (ext === '.docx' || ext === '.xlsx') return buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
  if (ext === '.doc' || ext === '.xls') return buf.length >= 4 && buf.subarray(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0]));
  if (ext === '.svg') {
    const text = buf.toString('utf8').trimStart().toLowerCase();
    return (text.startsWith('<svg') || text.startsWith('<?xml')) && !text.includes('<script');
  }
  if (ext === '.txt') return !buf.includes(0x00);
  return false;
}

/*
 * Storage for multer: inspects the first bytes against the file extension,
 * then streams the upload straight into MongoDB.
 */
function multerStorage(name) {
  return {
    _handleFile(req, file, done) {
      let settled = false;
      const finish = (err, info) => {
        if (settled) return;
        settled = true;
        done(err, info);
      };

      Promise.resolve()
        .then(() => name(req, file))
        .then((target) => {
          const ext = path.extname(target).toLowerCase();
          const pass = new PassThrough();
          pass.on('error', () => {});
          let checked = false;
          let rejected = false;
          let header = Buffer.alloc(0);
          let saving = null;

          const startSave = () => {
            if (saving) return saving;
            saving = save(target, pass);
            return saving;
          };

          const rejectUpload = () => {
            rejected = true;
            const err = new Error('Uploaded file content does not match its file type.');
            file.stream.resume();
            pass.destroy();
            finish(err);
          };

          file.stream.on('data', (chunk) => {
            if (rejected) return;
            if (checked) {
              pass.write(chunk);
              return;
            }
            header = Buffer.concat([header, chunk]);
            if (header.length >= 64) {
              checked = true;
              if (!matchesMagicBytes(ext, header)) {
                rejectUpload();
                return;
              }
              startSave();
              pass.write(header);
              header = Buffer.alloc(0);
            }
          });

          file.stream.on('end', () => {
            if (rejected) return;
            if (!checked) {
              checked = true;
              if (!matchesMagicBytes(ext, header)) {
                rejectUpload();
                return;
              }
              startSave();
              if (header.length) pass.write(header);
            }
            pass.end();
            startSave()
              .then((size) => finish(null, { path: target, filename: path.posix.basename(target), size }))
              .catch(finish);
          });

          file.stream.on('error', (err) => {
            pass.destroy();
            finish(err);
          });
        })
        .catch(finish);
    },
    _removeFile(req, file, done) {
      if (!file.path) return done(null);
      return remove(file.path).then(() => done(null), done);
    }
  };
}

/* Sends a stored file, with support for partial requests (needed to play videos on iPhones). */
function send(req, res, file, headers = {}) {
  const size = file.length;
  const etag = `"${file._id}"`;
  const ext = path.extname(file.filename).toLowerCase();

  res.setHeader('Content-Type', typeOf(file.filename));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (ext === '.svg') res.setHeader('Content-Security-Policy', 'sandbox');
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('ETag', etag);
  Object.entries(headers).forEach(([key, value]) => res.setHeader(key, value));

  if (req.headers['if-none-match'] === etag) return res.status(304).end();

  let start = 0;
  let end = size - 1;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');

  if (range && (range[1] || range[2])) {
    if (range[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(Number(range[2]), size - 1);
    } else {
      start = Math.max(0, size - Number(range[2]));
    }
    if (start > end) {
      res.setHeader('Content-Range', `bytes */${size}`);
      return res.status(416).end();
    }
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
  }

  res.setHeader('Content-Length', Math.max(0, end - start + 1));
  if (req.method === 'HEAD' || !size) return res.end();

  const stream = bucket().openDownloadStream(file._id, { start, end: end + 1 });
  stream.on('error', (error) => {
    console.error('[FILES] Could not read', file.filename, error.message);
    res.destroy();
  });
  res.on('close', () => stream.destroy());
  return stream.pipe(res);
}

/* GET /uploads/<folder>/<file> — public folders only */
async function serve(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  try {
    const name = decodeURIComponent(req.path).replace(/^\/+/, '');
    if (!PUBLIC_FOLDERS.has(name.split('/')[0])) return next();
    const file = await find(name);
    if (!file) return next();
    const headers = { 'Cache-Control': 'public, max-age=300' };
    /* an uploaded SVG must not be able to run scripts on the website's address */
    if (/\.svg$/i.test(name)) headers['Content-Security-Policy'] = "script-src 'none'; sandbox";
    return send(req, res, file, headers);
  } catch (error) {
    return error instanceof URIError ? next() : next(error);
  }
}

module.exports = { find, list, remove, save, send, serve, multerStorage };
