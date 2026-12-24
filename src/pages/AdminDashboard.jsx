import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Upload,
  Images,
  Tags,
  FolderPlus,
  LogOut,
  Loader2,
  Trash2,
  Pencil,
  ExternalLink,
} from 'lucide-react';
import { API } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDate, formatCount } from '../lib/format.js';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'upload', label: 'Upload' },
  { id: 'memes', label: 'Memes' },
  { id: 'categories', label: 'Categories' },
  { id: 'collections', label: 'Collections' },
];

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

const inputClass =
  'w-full rounded-xl border border-line bg-ink px-3 py-2.5 text-sm text-bone outline-none transition-colors focus:border-lime/60';

export default function AdminDashboard() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [memes, setMemes] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const [uploadItems, setUploadItems] = useState([]);
  const [uploadBusy, setUploadBusy] = useState(false);

  const [editingMeme, setEditingMeme] = useState(null);
  const [memeForm, setMemeForm] = useState(null);

  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });
  const [editingCategory, setEditingCategory] = useState(null);

  const [collectionForm, setCollectionForm] = useState({ title: '', description: '', coverImage: '', memes: [] });
  const [editingCollection, setEditingCollection] = useState(null);

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [statsRes, catRes, memeRes, colRes] = await Promise.all([
        API.admin.stats(),
        API.admin.categories.list(),
        API.admin.memes({ limit: 100 }),
        API.admin.collections.list(),
      ]);
      setStats(statsRes.data);
      const normalize = (items) => (items ?? []).map((item) => ({ ...item, id: item.id ?? item._id }));
      setCategories(normalize(catRes.data.items));
      setMemes(normalize(memeRes.data.items));
      setCollections(normalize(colRes.data.items));
    } catch (err) {
      setError(err.response?.data?.message ?? 'Could not load the dashboard.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function refresh() {
    loadAll();
  }

  function addFiles(event) {
    const files = [...event.target.files];
    if (!files.length) return;
    const next = files.map((file) => ({
      uid: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
      title: '',
      description: '',
      categoryId: categories[0]?._id ?? '',
      tags: '',
      year: new Date().getFullYear() - 8,
      source: '',
      status: 'published',
    }));
    setUploadItems((prev) => [...prev, ...next]);
    event.target.value = '';
  }

  function updateItem(uid, patch) {
    setUploadItems((prev) => prev.map((item) => (item.uid === uid ? { ...item, ...patch } : item)));
  }

  function removeItem(uid) {
    setUploadItems((prev) => {
      const item = prev.find((entry) => entry.uid === uid);
      if (item) URL.revokeObjectURL(item.preview);
      return prev.filter((entry) => entry.uid !== uid);
    });
  }

  async function handleUpload() {
    const pending = uploadItems.filter((item) => item.file);
    if (!pending.length) return setNotice('Choose at least one image first.');
    setUploadBusy(true);
    setNotice('');
    const done = [];
    const failed = [];

    for (const item of pending) {
      if (!item.title.trim() || !item.categoryId) {
        failed.push(`${item.title.trim() || 'Untitled'} — add a title and category.`);
        continue;
      }
      try {
        const upload = await API.admin.upload(item.file);
        await API.admin.createMeme({
          title: item.title.trim(),
          description: item.description.trim(),
          imageUrl: upload.url,
          imagePublicId: upload.publicId || '',
          categoryId: item.categoryId,
          tags: item.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
          year: Number(item.year) || new Date().getFullYear(),
          source: item.source.trim(),
          status: item.status,
        });
        done.push(item.title.trim());
      } catch (err) {
        failed.push(`${item.title.trim() || 'Untitled'} — ${err.response?.data?.message ?? err.message}`);
      }
    }

    setUploadBusy(false);
    setUploadItems((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.preview));
      return [];
    });
    await refresh();
    setNotice(
      failed.length
        ? `Uploaded ${done.length}. Failed: ${failed.join(' | ')}`
        : `Uploaded ${done.length} meme${done.length === 1 ? '' : 's'}.`
    );
  }

  function openEdit(meme) {
    setEditingMeme({ ...meme, id: meme.id ?? meme._id });
    setMemeForm({
      title: meme.title,
      description: meme.description ?? '',
      categoryId: typeof meme.category === 'string' ? meme.category : (meme.category?.id ?? meme.category?._id ?? ''),
      tags: (meme.tags ?? []).join(', '),
      year: meme.year ?? '',
      source: meme.source ?? '',
      status: meme.status,
      imageUrl: meme.imageUrl,
      imagePublicId: meme.imagePublicId ?? '',
    });
  }

  async function saveMeme(event) {
    event.preventDefault();
    if (!memeForm) return;
    setBusy(true);
    setNotice('');
    try {
      await API.admin.updateMeme(editingMeme.id ?? editingMeme._id, {
        ...memeForm,
        tags: memeForm.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
        year: Number(memeForm.year) || undefined,
      });
      setEditingMeme(null);
      setMemeForm(null);
      await refresh();
      setNotice('Meme updated.');
    } catch (err) {
      setNotice(err.response?.data?.message ?? 'Could not update the meme.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteMeme(meme) {
    if (!window.confirm(`Delete "${meme.title}"? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await API.admin.deleteMeme(meme.id ?? meme._id);
      await refresh();
      setNotice('Meme deleted.');
    } catch (err) {
      setNotice(err.response?.data?.message ?? 'Could not delete the meme.');
    } finally {
      setBusy(false);
    }
  }

  async function createCategory(event) {
    event.preventDefault();
    if (!categoryForm.name.trim()) return;
    setBusy(true);
    try {
      await API.admin.categories.create(categoryForm);
      setCategoryForm({ name: '', description: '' });
      await refresh();
      setNotice('Category added.');
    } catch (err) {
      setNotice(err.response?.data?.message ?? 'Could not add the category.');
    } finally {
      setBusy(false);
    }
  }

  async function saveCategory(event) {
    event.preventDefault();
    if (!editingCategory) return;
    setBusy(true);
    try {
      await API.admin.categories.update(editingCategory.id, {
        name: editingCategory.name,
        description: editingCategory.description ?? '',
      });
      setEditingCategory(null);
      await refresh();
      setNotice('Category updated.');
    } catch (err) {
      setNotice(err.response?.data?.message ?? 'Could not update the category.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteCategory(category) {
    if (!window.confirm(`Delete category "${category.name}"? Memes in it must be moved first.`)) return;
    setBusy(true);
    try {
      await API.admin.categories.remove(category.id);
      await refresh();
      setNotice('Category deleted.');
    } catch (err) {
      setNotice(err.response?.data?.message ?? 'Could not delete the category.');
    } finally {
      setBusy(false);
    }
  }

  function startEditCollection(collection) {
    setEditingCollection(collection);
    setCollectionForm({
      title: collection.title,
      description: collection.description || '',
      coverImage: collection.coverImage || '',
      memes: collection.memes || [],
    });
    setNotice('');
  }

  function cancelEditCollection() {
    setEditingCollection(null);
    setCollectionForm({ title: '', description: '', coverImage: '', memes: [] });
  }

  async function submitCollection(event) {
    event.preventDefault();
    const title = collectionForm.title.trim();
    const cover = collectionForm.coverImage.trim();
    if (!title) return setNotice('Collection title is required.');
    if (collectionForm.memes.length === 0) return setNotice('Add at least one meme to the collection.');
    if (cover && !/^(https?:\/\/|\/)/.test(cover)) return setNotice('Cover image must be a valid URL (http://, https://, or /uploads/...).');
    setBusy(true);
    try {
      const payload = {
        title,
        description: collectionForm.description.trim(),
        coverImage: cover,
        memes: collectionForm.memes,
      };
      if (editingCollection) {
        await API.admin.collections.update(editingCollection.id, payload);
        setNotice('Collection updated.');
      } else {
        await API.admin.collections.create(payload);
        setNotice('Collection created.');
      }
      setEditingCollection(null);
      setCollectionForm({ title: '', description: '', coverImage: '', memes: [] });
      await refresh();
    } catch (err) {
      setNotice(err.response?.data?.message ?? (editingCollection ? 'Could not update the collection.' : 'Could not create the collection.'));
    } finally {
      setBusy(false);
    }
  }

  async function deleteCollection(collection) {
    if (!window.confirm(`Delete collection "${collection.title}"?`)) return;
    setBusy(true);
    try {
      await API.admin.collections.remove(collection.id);
      await refresh();
      setNotice('Collection deleted.');
    } catch (err) {
      setNotice(err.response?.data?.message ?? 'Could not delete the collection.');
    } finally {
      setBusy(false);
    }
  }

  function toggleMemeSelection(id) {
    setCollectionForm((prev) => ({
      ...prev,
      memes: prev.memes.includes(id) ? prev.memes.filter((memeId) => memeId !== id) : [...prev.memes, id],
    }));
  }

  return (
    <div className="min-h-[80vh]">
      <header className="sticky top-0 z-30 border-b border-line bg-ink/95 backdrop-blur-xl">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-xs font-black text-ink">UL</span>
            <div>
              <p className="font-display text-sm font-bold leading-tight">Archive admin</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">Curator workspace</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="btn-ghost !px-4 !py-2">
              <ArrowLeft size={15} /> View site
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="btn-ghost !px-4 !py-2"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        </div>
        <nav className="wrap flex gap-1 overflow-x-auto">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`whitespace-nowrap border-b-2 px-3 py-3 text-xs font-medium transition-colors ${
                tab === item.id ? 'border-lime text-lime' : 'border-transparent text-muted hover:text-bone'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <div className="wrap py-6 sm:py-8">
        {notice && (
          <div className="mb-4 rounded-xl border border-lime/20 bg-lime/5 px-4 py-3 text-sm text-bone/80">
            {notice}
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {loading && !stats ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="h-32 animate-pulse rounded-2xl bg-white/5" />
            ))}
          </div>
        ) : (
          <>
            {tab === 'overview' && (
              <OverviewTab
                stats={stats}
                memes={memes}
                onGoUpload={() => setTab('upload')}
                onGoMemes={() => setTab('memes')}
              />
            )}

            {tab === 'upload' && (
              <UploadTab
                categories={categories}
                items={uploadItems}
                busy={uploadBusy}
                onAddFiles={addFiles}
                onUpdate={updateItem}
                onRemove={removeItem}
                onSubmit={handleUpload}
              />
            )}

            {tab === 'memes' && (
              <MemesTab
                memes={memes}
                categories={categories}
                editingMeme={editingMeme}
                memeForm={memeForm}
                setMemeForm={setMemeForm}
                onEdit={openEdit}
                onDelete={deleteMeme}
                onSave={saveMeme}
                onCancelEdit={() => {
                  setEditingMeme(null);
                  setMemeForm(null);
                }}
                busy={busy}
              />
            )}

            {tab === 'categories' && (
              <CategoriesTab
                categories={categories}
                categoryForm={categoryForm}
                setCategoryForm={setCategoryForm}
                editingCategory={editingCategory}
                setEditingCategory={setEditingCategory}
                onAdd={createCategory}
                onSave={saveCategory}
                onDelete={deleteCategory}
                busy={busy}
              />
            )}

            {tab === 'collections' && (
              <CollectionsTab
                collections={collections}
                memes={memes}
                form={collectionForm}
                setForm={setCollectionForm}
                onToggle={toggleMemeSelection}
                onSubmit={submitCollection}
                onDelete={deleteCollection}
                onEdit={startEditCollection}
                editing={editingCollection}
                onCancelEdit={cancelEditCollection}
                notice={notice}
                busy={busy}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

function OverviewTab({ stats, memes, onGoUpload, onGoMemes }) {
  const totals = stats?.totals ?? {};
  const cards = [
    { label: 'Memes', value: totals.memes ?? 0, hint: `${totals.published ?? 0} published` },
    { label: 'Drafts', value: totals.drafts ?? 0, hint: 'Not public yet' },
    { label: 'Categories', value: totals.categories ?? 0, hint: 'Curated labels' },
    { label: 'Collections', value: totals.collections ?? 0, hint: 'Curated groups' },
    { label: 'Views', value: formatCount(totals.views ?? 0), hint: 'All time' },
    { label: 'Likes', value: formatCount(totals.likes ?? 0), hint: 'All time' },
    { label: 'Storage', value: totals.storage === 'cloudinary' ? 'Cloudinary' : 'Local', hint: 'Image hosting' },
    { label: 'Latest', value: memes[0] ? formatCount(new Date(memes[0].createdAt).getFullYear()) : '—', hint: 'Newest upload year' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-line bg-panel/60 p-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">{card.label}</p>
            <p className="mt-2 font-display text-2xl font-bold">{card.value}</p>
            <p className="mt-1 text-[11px] text-muted">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-line bg-panel/60">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="font-display text-lg font-bold">Recent uploads</h2>
            <button type="button" onClick={onGoMemes} className="text-xs font-medium text-lime">
              Manage memes
            </button>
          </div>
          {memes.length ? (
            <ul className="divide-y divide-line">
              {memes.slice(0, 5).map((meme) => (
                <li key={meme.id} className="flex items-center gap-3 px-4 py-3">
                  <img src={meme.imageUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{meme.title}</p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                      {meme.category?.name ?? 'Uncategorized'} · {formatDate(meme.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${
                      meme.status === 'draft' ? 'bg-yellow/10 text-yellow' : 'bg-lime/10 text-lime'
                    }`}
                  >
                    {meme.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-8 text-sm text-muted">No memes yet. Upload the first one.</div>
          )}
        </div>

        <div className="rounded-2xl border border-line bg-panel/60 p-4">
          <h2 className="font-display text-lg font-bold">Quick actions</h2>
          <div className="mt-3 flex flex-col gap-2">
            <button type="button" onClick={onGoUpload} className="btn-lime justify-start">
              <Upload size={16} /> Upload memes
            </button>
            <button type="button" onClick={onGoMemes} className="btn-ghost justify-start">
              <Images size={16} /> Manage memes
            </button>
          </div>
          <p className="mt-4 text-[11px] leading-relaxed text-muted">
            Drafts stay private. Only published memes appear on the public archive.
          </p>
        </div>
      </div>
    </div>
  );
}

function UploadTab({ categories, items, busy, onAddFiles, onUpdate, onRemove, onSubmit }) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-dashed border-line bg-panel/40 p-6">
        <label className="flex cursor-pointer flex-col items-center justify-center text-center">
          <Upload size={24} className="text-lime" />
          <span className="mt-3 text-sm font-medium">Drop meme images here, or click to choose files</span>
          <span className="mt-1 text-[11px] text-muted">JPG, PNG, WEBP, GIF · up to 10 MB each</span>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={onAddFiles} className="hidden" />
        </label>
      </div>

      {items.length > 0 && (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.uid} className="grid gap-4 rounded-2xl border border-line bg-panel/60 p-4 lg:grid-cols-[160px_1fr]">
              <img src={item.preview} alt="Upload preview" className="aspect-[4/5] w-full rounded-xl object-cover lg:aspect-auto lg:h-full" />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Title">
                  <input
                    value={item.title}
                    onChange={(event) => onUpdate(item.uid, { title: event.target.value })}
                    className={inputClass}
                    placeholder="Memes need a name"
                  />
                </Field>
                <Field label="Category">
                  <select
                    value={item.categoryId}
                    onChange={(event) => onUpdate(item.uid, { categoryId: event.target.value })}
                    className={inputClass}
                  >
                    {categories.map((category) => (
                      <option key={category._id ?? category.id} value={category._id ?? category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Description">
                  <input
                    value={item.description}
                    onChange={(event) => onUpdate(item.uid, { description: event.target.value })}
                    className={inputClass}
                    placeholder="Background story or context"
                  />
                </Field>
                <Field label="Tags (comma separated)">
                  <input
                    value={item.tags}
                    onChange={(event) => onUpdate(item.uid, { tags: event.target.value })}
                    className={inputClass}
                    placeholder="ph, school, reaction"
                  />
                </Field>
                <Field label="Year">
                  <input
                    type="number"
                    min="1980"
                    max="2026"
                    value={item.year}
                    onChange={(event) => onUpdate(item.uid, { year: event.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field label="Source / attribution">
                  <input
                    value={item.source}
                    onChange={(event) => onUpdate(item.uid, { source: event.target.value })}
                    className={inputClass}
                    placeholder="Where it came from"
                  />
                </Field>
                <Field label="Status">
                  <select
                    value={item.status}
                    onChange={(event) => onUpdate(item.uid, { status: event.target.value })}
                    className={inputClass}
                  >
                    <option value="published">Publish</option>
                    <option value="draft">Save as draft</option>
                  </select>
                </Field>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => onRemove(item.uid)}
                    className="btn-ghost w-full justify-center"
                  >
                    <Trash2 size={15} /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={onSubmit} disabled={busy || items.length === 0} className="btn-lime">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          Upload {items.length || ''} meme{items.length === 1 ? '' : 's'}
        </button>
        <p className="text-[11px] text-muted">Each image becomes one archive entry with the details you gave it.</p>
      </div>
    </div>
  );
}

function MemesTab({
  memes,
  categories,
  editingMeme,
  memeForm,
  setMemeForm,
  onEdit,
  onDelete,
  onSave,
  onCancelEdit,
  busy,
}) {
  if (editingMeme && memeForm) {
    return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-ink/80 p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.18 }}
            className="my-8 w-full max-w-2xl rounded-2xl border border-line bg-panel p-5"
          >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Edit meme</h2>
            <button type="button" onClick={onCancelEdit} className="text-muted hover:text-bone" aria-label="Close editor">
              ×
            </button>
          </div>
          <form onSubmit={onSave} className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Title">
              <input
                value={memeForm.title}
                onChange={(event) => setMemeForm({ ...memeForm, title: event.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Category">
              <select
                value={memeForm.categoryId}
                onChange={(event) => setMemeForm({ ...memeForm, categoryId: event.target.value })}
                className={inputClass}
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category._id ?? category.id} value={category._id ?? category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Description">
              <input
                value={memeForm.description}
                onChange={(event) => setMemeForm({ ...memeForm, description: event.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Tags (comma separated)">
              <input
                value={memeForm.tags}
                onChange={(event) => setMemeForm({ ...memeForm, tags: event.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Year">
              <input
                type="number"
                min="1980"
                max="2026"
                value={memeForm.year}
                onChange={(event) => setMemeForm({ ...memeForm, year: event.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Source / attribution">
              <input
                value={memeForm.source}
                onChange={(event) => setMemeForm({ ...memeForm, source: event.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Status">
              <select
                value={memeForm.status}
                onChange={(event) => setMemeForm({ ...memeForm, status: event.target.value })}
                className={inputClass}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </Field>
            <Field label="Image">
              <div className="flex items-center gap-3">
                <img src={memeForm.imageUrl} alt="" className="h-14 w-14 rounded-lg object-cover" />
                <p className="text-[11px] leading-relaxed text-muted">
                  Change the image from the upload tab. This field stays with the entry.
                </p>
              </div>
            </Field>
            <div className="flex items-center gap-2 sm:col-span-2">
              <button type="submit" disabled={busy} className="btn-lime">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Pencil size={16} />} Save changes
              </button>
              <button type="button" onClick={onCancelEdit} className="btn-ghost">
                Cancel
              </button>
            </div>
          </form>
          </motion.div>
        </motion.div>
      );
    }

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-panel/60">
      <table className="w-full min-w-[760px] text-left">
        <thead className="border-b border-line font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
          <tr>
            <th className="px-4 py-3">Meme</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Uploaded</th>
            <th className="px-4 py-3">Views / Likes</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {memes.map((meme) => (
            <tr key={meme.id}>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <img src={meme.imageUrl} alt="" className="h-12 w-12 rounded-lg object-cover" />
                  <div className="min-w-0">
                    <p className="max-w-[260px] truncate text-sm font-medium">{meme.title}</p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                      {meme.year ?? '—'} · {formatCount(meme.likes)} likes
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-sm text-muted">{meme.category?.name ?? '—'}</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ${
                    meme.status === 'draft' ? 'bg-yellow/10 text-yellow' : 'bg-lime/10 text-lime'
                  }`}
                >
                  {meme.status}
                </span>
              </td>
              <td className="px-4 py-3 text-xs text-muted">{formatDate(meme.createdAt)}</td>
              <td className="px-4 py-3 font-mono text-[10px] text-muted">
                {formatCount(meme.views)} / {formatCount(meme.likes)}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(meme)}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted hover:border-lime/60 hover:text-lime"
                    aria-label={`Edit ${meme.title}`}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(meme)}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted hover:border-red-500/60 hover:text-red-300"
                    aria-label={`Delete ${meme.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                  <a
                    href={`/meme/${meme.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted hover:border-lime/60 hover:text-lime"
                    aria-label={`Open ${meme.title}`}
                  >
                    <ExternalLink size={14} />
                  </a>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {memes.length === 0 && <p className="px-4 py-10 text-center text-sm text-muted">No memes yet.</p>}
    </div>
  );
}

function CategoriesTab({
  categories,
  categoryForm,
  setCategoryForm,
  editingCategory,
  setEditingCategory,
  onAdd,
  onSave,
  onDelete,
  busy,
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.4fr]">
      <div className="rounded-2xl border border-line bg-panel/60 p-4">
        <h2 className="font-display text-lg font-bold">Add category</h2>
        <form onSubmit={editingCategory ? onSave : onAdd} className="mt-3 space-y-2">
          <Field label="Name">
            <input
              value={editingCategory ? editingCategory.name : categoryForm.name}
              onChange={(event) =>
                editingCategory
                  ? setEditingCategory({ ...editingCategory, name: event.target.value })
                  : setCategoryForm({ ...categoryForm, name: event.target.value })
              }
              className={inputClass}
            />
          </Field>
          <Field label="Description">
            <input
              value={editingCategory ? editingCategory.description ?? '' : categoryForm.description}
              onChange={(event) =>
                editingCategory
                  ? setEditingCategory({ ...editingCategory, description: event.target.value })
                  : setCategoryForm({ ...categoryForm, description: event.target.value })
              }
              className={inputClass}
            />
          </Field>
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="btn-lime">
              {editingCategory ? 'Save changes' : 'Add category'}
            </button>
            {editingCategory && (
              <button type="button" onClick={() => setEditingCategory(null)} className="btn-ghost">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line bg-panel/60">
        <table className="w-full min-w-[520px] text-left">
          <thead className="border-b border-line font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Memes</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {categories.map((category) => (
              <tr key={category._id ?? category.id}>
                <td className="px-4 py-3">
                  <p className="text-sm font-medium">{category.name}</p>
                  <p className="text-[11px] text-muted">{category.description || 'No description'}</p>
                </td>
                <td className="px-4 py-3 font-mono text-[10px] text-muted">{category.count ?? 0}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingCategory(category)}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted hover:border-lime/60 hover:text-lime"
                      aria-label={`Edit ${category.name}`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(category)}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted hover:border-red-500/60 hover:text-red-300"
                      aria-label={`Delete ${category.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {categories.length === 0 && <p className="px-4 py-10 text-center text-sm text-muted">No categories yet.</p>}
      </div>
    </div>
  );
}

function CollectionsTab({ collections, memes, form, setForm, onToggle, onSubmit, onDelete, onEdit, editing, onCancelEdit, notice, busy }) {
  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="grid gap-3 rounded-2xl border border-line bg-panel/60 p-4 lg:grid-cols-[1fr_1fr_auto]">
        <Field label="Collection title">
          <input
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            className={inputClass}
            placeholder="The Golden Age of Filipino Memes"
          />
        </Field>
        <Field label="Cover image URL">
          <input
            value={form.coverImage}
            onChange={(event) => setForm({ ...form, coverImage: event.target.value })}
            className={inputClass}
            placeholder="https://…"
          />
        </Field>
        <div className="flex items-end gap-2">
          <button type="submit" disabled={busy} className="btn-lime">
            <FolderPlus size={16} /> Create
          </button>
        </div>
        <Field label="Description">
          <input
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            className={inputClass}
            placeholder="A short note about this collection"
          />
        </Field>
        <div className="lg:col-span-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">Add memes</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {memes.slice(0, 40).map((meme) => (
              <button
                key={meme.id}
                type="button"
                onClick={() => onToggle(meme.id)}
                className={`rounded-full border px-3 py-1.5 text-[11px] transition-colors ${
                  form.memes.includes(meme.id)
                    ? 'border-lime bg-lime/10 text-lime'
                    : 'border-line text-muted hover:border-lime/40'
                }`}
              >
                {meme.title}
              </button>
            ))}
          </div>
          <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
            {form.memes.length} selected
          </p>
        </div>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((collection) => (
          <div key={collection.id} className="rounded-2xl border border-line bg-panel/60 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate font-display text-lg font-bold">{collection.title}</h3>
                <p className="mt-1 text-[11px] text-muted">
                  {collection.count} memes · {formatDate(collection.createdAt)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEdit(collection)}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted hover:border-lime/60 hover:text-lime"
                  aria-label={`Edit ${collection.title}`}
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(collection)}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted hover:border-red-500/60 hover:text-red-300"
                  aria-label={`Delete ${collection.title}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            {collection.description && (
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">{collection.description}</p>
            )}
          </div>
        ))}
      </div>
      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/80 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-line bg-panel p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Edit collection</h2>
              <button type="button" onClick={onCancelEdit} className="btn-ghost !px-3 !py-1.5 text-xs">Close</button>
            </div>
            {notice && (
              <div className="mt-3 rounded-xl border border-lime/20 bg-lime/5 px-3 py-2 text-sm text-bone/80">
                {notice}
              </div>
            )}
            <form onSubmit={onSubmit} className="mt-4 space-y-3">
              <Field label="Collection title">
                <input
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Cover image URL">
                <input
                  value={form.coverImage}
                  onChange={(event) => setForm({ ...form, coverImage: event.target.value })}
                  className={inputClass}
                  placeholder="/uploads/…"
                />
              </Field>
              <Field label="Description">
                <input
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <div>
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">Add memes</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {memes.slice(0, 40).map((meme) => (
                    <button
                      key={meme.id}
                      type="button"
                      onClick={() => onToggle(meme.id)}
                      className={`rounded-full border px-3 py-1.5 text-[11px] transition-colors ${
                        form.memes.includes(meme.id)
                          ? 'border-lime bg-lime/10 text-lime'
                          : 'border-line text-muted hover:border-lime/40'
                      }`}
                    >
                      {meme.title}
                    </button>
                  ))}
                </div>
                <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">{form.memes.length} selected</p>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onCancelEdit} className="btn-ghost">Cancel</button>
                <button type="submit" disabled={busy} className="btn-lime">{busy ? 'Saving…' : 'Update collection'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {collections.length === 0 && (
        <p className="rounded-2xl border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
          No collections yet. Create one above.
        </p>
      )}
    </div>
  );
}