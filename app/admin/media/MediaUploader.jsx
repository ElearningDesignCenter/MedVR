'use client';

import { useState, useCallback, useRef } from 'react';

const ACCEPTED = '.jpg,.jpeg,.png,.webp,.svg,.gif,.mp4,.webm';
const ACCEPT_MIME = ['image/jpeg','image/png','image/webp','image/svg+xml','image/gif','video/mp4','video/webm'];

function formatBytes(b) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1024 * 1024 * 1024) return `${(b / 1024 / 1024).toFixed(1)} MB`;
  return `${(b / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

export default function MediaUploader({ onUploaded }) {
  const [open,     setOpen]     = useState(false);
  const [dragging, setDragging] = useState(false);
  const [uploads,  setUploads]  = useState([]);
  const inputRef = useRef(null);

  const onDragOver  = useCallback(e => { e.preventDefault(); setDragging(true);  }, []);
  const onDragLeave = useCallback(e => { e.preventDefault(); setDragging(false); }, []);
  const onDrop = useCallback(e => {
    e.preventDefault();
    setDragging(false);
    handleFiles([...e.dataTransfer.files]);
  }, []);

  const onInputChange = e => handleFiles([...e.target.files]);

  async function handleFiles(files) {
    for (const file of files) {
      if (!ACCEPT_MIME.includes(file.type)) {
        alert(`"${file.name}" is not an allowed file type.`);
        continue;
      }
      uploadFile(file);
    }
    if (inputRef.current) inputRef.current.value = '';
  }

  async function uploadFile(file) {
    const id = `${Date.now()}-${Math.random()}`;
    setUploads(u => [...u, { id, name: file.name, size: file.size, progress: 0, status: 'presigning', url: null, error: null }]);
    const update = patch => setUploads(u => u.map(x => x.id === id ? { ...x, ...patch } : x));

    try {
      const presignRes = await fetch('/api/admin/media/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, contentType: file.type, size: file.size }),
      });
      if (!presignRes.ok) {
        const err = await presignRes.json().catch(() => ({}));
        throw new Error(err.error || `Presign failed (${presignRes.status})`);
      }
      const { uploadUrl, key, publicUrl, type } = await presignRes.json();

      update({ status: 'uploading', progress: 1 });
      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('PUT', uploadUrl);
        xhr.setRequestHeader('Content-Type', file.type);
        xhr.upload.onprogress = e => {
          if (e.lengthComputable) update({ progress: Math.round((e.loaded / e.total) * 95) });
        };
        xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`R2 PUT failed: ${xhr.status}`));
        xhr.onerror = () => reject(new Error('Network error during upload'));
        xhr.send(file);
      });

      update({ status: 'saving', progress: 97 });

      const metaRes = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, url: publicUrl, type, mimeType: file.type, size: file.size, originalName: file.name }),
      });
      if (!metaRes.ok) {
        const err = await metaRes.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to save metadata');
      }
      const { asset } = await metaRes.json();
      update({ status: 'done', progress: 100, url: publicUrl });
      onUploaded?.(asset);
    } catch (err) {
      console.error('[MediaUploader]', err);
      update({ status: 'error', error: err.message });
    }
  }

  return (
    <div className="mu-root">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        multiple
        className="mu-hidden-input"
        onChange={onInputChange}
      />

      {/* Always-visible upload button */}
      <button
        className="mu-upload-btn"
        onClick={() => setOpen(o => !o)}
        type="button"
      >
        ⬆ Upload Files
      </button>

      {/* Panel shown only after clicking the button */}
      {open && (
        <div className="mu-panel">
          {/* Drop zone */}
          <div
            className={`mu-dropzone${dragging ? ' mu-dropzone--active' : ''}`}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
            aria-label="Upload media files"
          >
            <span className="mu-icon">☁️</span>
            <p className="mu-hint">
              <strong>Click to browse</strong> or drag &amp; drop files here
            </p>
            <p className="mu-hint-sub">
              Images: JPG · PNG · WebP · SVG · GIF (max 20 MB)<br />
              Videos: MP4 · WebM (max 2 GB)
            </p>
          </div>

          {/* Upload progress list */}
          {uploads.length > 0 && (
            <ul className="mu-list">
              {uploads.map(u => (
                <li key={u.id} className={`mu-item mu-item--${u.status}`}>
                  <div className="mu-item-header">
                    <span className="mu-item-name" title={u.name}>{u.name}</span>
                    <span className="mu-item-size">{formatBytes(u.size)}</span>
                    <span className="mu-item-status">{statusLabel(u.status)}</span>
                  </div>

                  {u.status === 'uploading' && (
                    <div className="mu-progress-bar">
                      <div className="mu-progress-fill" style={{ width: `${u.progress}%` }} />
                    </div>
                  )}

                  {u.status === 'done' && (
                    <div className="mu-url-row">
                      <input
                        readOnly
                        value={u.url}
                        className="mu-url-input"
                        onClick={e => e.target.select()}
                        aria-label="Public URL"
                      />
                      <button
                        className="mu-copy-btn"
                        onClick={() => navigator.clipboard.writeText(u.url)}
                      >
                        Copy URL
                      </button>
                    </div>
                  )}

                  {u.status === 'error' && (
                    <p className="mu-error">{u.error}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <style>{styles}</style>
    </div>
  );
}

function statusLabel(s) {
  return { presigning: '⏳ Preparing…', uploading: '⬆️ Uploading…', saving: '💾 Saving…', done: '✅ Done', error: '❌ Error' }[s] ?? s;
}

const styles = `
.mu-root { font-family: system-ui, sans-serif; }
.mu-hidden-input { display: none; }

/* Button — always visible */
.mu-upload-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 20px;
  background: #3b82f6;
  color: #fff;
  font-size: .9rem;
  font-weight: 600;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background .15s;
}
.mu-upload-btn:hover  { background: #2563eb; }
.mu-upload-btn:active { background: #1d4ed8; }

/* Panel that appears on click */
.mu-panel {
  margin-top: 14px;
  animation: mu-fadein .18s ease;
}
@keyframes mu-fadein {
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
}

.mu-dropzone {
  border: 2px dashed #94a3b8;
  border-radius: 10px;
  padding: 36px 24px;
  text-align: center;
  cursor: pointer;
  background: #f8fafc;
  user-select: none;
  transition: border-color .2s, background .2s;
}
.mu-dropzone:hover,
.mu-dropzone--active {
  border-color: #3b82f6;
  background: #eff6ff;
}
.mu-icon     { font-size: 2.5rem; display: block; margin-bottom: 8px; }
.mu-hint     { margin: 0 0 4px; color: #1e293b; font-size: .95rem; }
.mu-hint-sub { margin: 0; color: #64748b; font-size: .8rem; line-height: 1.6; }

.mu-list { list-style: none; padding: 0; margin: 14px 0 0; display: flex; flex-direction: column; gap: 10px; }
.mu-item        { border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 14px; background: #fff; }
.mu-item--error { border-color: #fca5a5; background: #fff5f5; }
.mu-item--done  { border-color: #86efac; background: #f0fdf4; }

.mu-item-header { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.mu-item-name   { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .88rem; font-weight: 600; color: #1e293b; }
.mu-item-size   { font-size: .78rem; color: #64748b; white-space: nowrap; }
.mu-item-status { font-size: .78rem; white-space: nowrap; }

.mu-progress-bar  { height: 6px; background: #e2e8f0; border-radius: 999px; margin-top: 8px; overflow: hidden; }
.mu-progress-fill { height: 100%; background: #3b82f6; border-radius: 999px; transition: width .3s; }

.mu-url-row   { display: flex; gap: 8px; margin-top: 8px; }
.mu-url-input { flex: 1; font-size: .78rem; border: 1px solid #cbd5e1; border-radius: 6px; padding: 5px 8px; background: #f8fafc; color: #1e293b; cursor: text; min-width: 0; }
.mu-copy-btn  { flex-shrink: 0; font-size: .78rem; padding: 5px 12px; background: #3b82f6; color: #fff; border: none; border-radius: 6px; cursor: pointer; }
.mu-copy-btn:hover { background: #2563eb; }

.mu-error { margin: 6px 0 0; font-size: .82rem; color: #dc2626; }
`;
