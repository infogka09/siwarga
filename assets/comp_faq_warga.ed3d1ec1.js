window.CompFaqWarga = {
props: ['user', 'settings'],
template: `
<div><q-card flat class="surface-card q-mb-md overflow-hidden"><div
class="row items-center justify-between q-pa-md q-pa-sm-lg q-col-gutter-md"
style="background: linear-gradient(135deg, var(--siwarga-primary, #0f766e) 0%, var(--siwarga-primary-darker, #134e4a) 100%); color: #fff;"
><div class="col-12 col-md"><div class="text-caption text-teal-2 text-uppercase text-weight-bold row items-center no-wrap q-gutter-xs"><q-icon name="live_help" size="16px" /><span>PUSAT INFORMASI &amp; TANYA JAWAB WARGA</span></div><div class="text-h5 text-weight-bold q-mt-xs">FAQ Warga</div><div class="text-body2 text-teal-1 q-mt-xs">
Kumpulan pertanyaan yang sering diajukan warga beserta jawaban resmi yang diperbarui langsung oleh Pengurus {{ settings.nama_rt || 'RT' }}.
</div></div><div class="col-12 col-md-auto row items-center q-gutter-sm"><q-chip dense color="white" text-color="teal-9" icon="quiz" class="text-weight-bold">
{{ activeCount }} Info Aktif
</q-chip><q-chip v-if="canManage && draftCount > 0" dense color="amber-8" text-color="white" icon="visibility_off" class="text-weight-bold">
{{ draftCount }} Draft
</q-chip><q-btn
v-if="canManage"
unelevated
no-caps
color="white"
text-color="teal-9"
icon="add_circle"
label="Tambah FAQ Warga"
class="text-weight-bold q-px-md"
@click="openDialog()"
/></div></div></q-card><q-card flat class="surface-card q-pa-md q-mb-md"><div class="row items-center q-col-gutter-sm"><div class="col-12 col-md-7"><q-input
v-model="search"
outlined dense clearable
placeholder="Cari pertanyaan atau jawaban... (misal: kartu akses, stiker, motor, IPL, sampah)"
><template #prepend><q-icon name="search" color="teal-8" /></template></q-input></div><div class="col-12 col-md-5 row items-center justify-md-end q-gutter-xs"><q-btn outline dense no-caps size="sm" color="teal-8" icon="unfold_more" label="Buka Semua" class="q-px-sm" @click="setAllExpanded(true)" /><q-btn outline dense no-caps size="sm" color="grey-7" icon="unfold_less" label="Tutup Semua" class="q-px-sm" @click="setAllExpanded(false)" /><q-btn flat round dense size="sm" color="teal-8" icon="refresh" :loading="loading" @click="loadData"><q-tooltip>Muat ulang daftar FAQ</q-tooltip></q-btn></div></div><div class="row wrap items-center q-gutter-xs q-mt-sm" v-if="categoryList.length > 1"><q-chip
v-for="cat in categoryList"
:key="cat.key"
clickable
dense
:outline="selectedCategory !== cat.key"
:color="selectedCategory === cat.key ? 'teal-8' : 'grey-6'"
:text-color="selectedCategory === cat.key ? 'white' : 'grey-8'"
:icon="cat.key === 'all' ? 'apps' : 'label'"
class="q-px-sm"
@click="selectedCategory = cat.key"
>
{{ cat.label }} ({{ cat.count }})
</q-chip></div><div v-if="canManage" class="row items-center q-gutter-xs q-mt-sm text-caption text-grey-7"><q-icon name="info_outline" color="teal-8" size="15px" /><span>Sebagai <strong>Pengurus RT</strong>, Anda dapat menambahkan, mengubah, menyematkan, atau menyembunyikan tanya-jawab kapan saja untuk seluruh warga.</span></div></q-card><q-card v-if="loading && !items.length" flat class="surface-card q-pa-xl text-center"><q-spinner color="teal-8" size="36px" /><div class="text-caption text-grey-7 q-mt-sm">Memuat daftar FAQ Warga...</div></q-card><q-card v-else-if="!filteredItems.length" flat class="surface-card q-pa-xl text-center"><q-icon :name="items.length ? 'search_off' : 'live_help'" size="52px" color="grey-5" /><div class="text-subtitle1 text-weight-bold text-grey-8 q-mt-sm">
{{ items.length ? 'Pertanyaan tidak ditemukan' : 'Belum ada FAQ Warga' }}
</div><div class="text-caption text-grey-6 q-mb-md">
{{ items.length
? 'Coba kata kunci lain atau pilih kategori "Semua".'
: (canManage ? 'Tambahkan pertanyaan yang sering ditanyakan warga beserta jawaban resmi pengurus.' : 'Pengurus RT belum menambahkan informasi tanya-jawab saat ini.') }}
</div><div class="row justify-center q-gutter-sm"><q-btn v-if="items.length" outline no-caps color="teal-8" label="Reset Pencarian" @click="search = ''; selectedCategory = 'all';" /><q-btn v-if="canManage && !items.length" unelevated no-caps color="teal-8" icon="add" label="Tambah FAQ Pertama" @click="openDialog()" /></div></q-card><div v-else class="q-gutter-sm"><q-card
v-for="item in filteredItems"
:key="item.id"
flat
bordered
class="bg-white overflow-hidden"
:style="item.pinned
? 'border-radius: 12px; border-color: #fbbf24; border-left: 4px solid #d97706;'
: (item.status !== 'Aktif' ? 'border-radius: 12px; border-style: dashed; border-color: #cbd5e1; opacity: 0.92;' : 'border-radius: 12px; border-color: #e2e8f0;')"
><q-expansion-item
v-model="expandedMap[item.id]"
header-class="q-py-md q-px-md"
expand-icon-class="text-teal-8"
><template #header><q-item-section avatar style="min-width: 40px;"><q-avatar
size="34px"
:color="item.pinned ? 'amber-1' : (item.status !== 'Aktif' ? 'grey-3' : 'teal-1')"
:text-color="item.pinned ? 'amber-10' : (item.status !== 'Aktif' ? 'grey-7' : 'teal-9')"
class="text-weight-bolder"
><q-icon v-if="item.pinned" name="push_pin" size="18px" /><span v-else style="font-size: 15px;">Q</span></q-avatar></q-item-section><q-item-section><div class="row wrap items-center q-gutter-xs q-mb-xs"><q-badge v-if="item.pinned" color="amber-9" text-color="white" class="text-weight-bold" style="font-size: 10px;"><q-icon name="push_pin" size="11px" class="q-mr-xs" /> PENTING
</q-badge><q-badge color="teal-1" text-color="teal-10" class="text-weight-bold" style="font-size: 10.5px;">
{{ item.kategori || 'Umum' }}
</q-badge><q-badge v-if="item.status !== 'Aktif'" color="grey-7" text-color="white" style="font-size: 10px;">
DRAFT · Tersembunyi dari Warga
</q-badge></div><q-item-label class="text-body1 text-weight-bold text-grey-9" style="line-height: 1.45;">
{{ item.pertanyaan }}
</q-item-label></q-item-section></template><div class="q-px-md q-pb-md q-pt-sm" style="background: #f8fafc; border-top: 1px solid #e2e8f0;"><div class="text-caption text-weight-bold text-teal-9 text-uppercase q-mb-xs row items-center q-gutter-xs" style="letter-spacing: 0.04em;"><q-icon name="question_answer" size="15px" /><span>Jawaban Pengurus</span></div><div
class="q-pa-md bg-white rounded-borders text-body2 text-grey-9"
style="border: 1px solid #e2e8f0; white-space: pre-line; line-height: 1.7;"
>{{ item.jawaban }}</div><div class="row items-center justify-between q-mt-sm q-gutter-y-xs"><div class="text-caption text-grey-6"><q-icon name="schedule" size="13px" class="q-mr-xs" />
Diperbarui {{ formatDate(item.updated_at || item.created_at) }}
<span v-if="item.diubah_oleh || item.dibuat_oleh"> · oleh <strong>{{ item.diubah_oleh || item.dibuat_oleh }}</strong></span></div><div class="row items-center q-gutter-xs"><q-btn
flat dense no-caps size="sm"
color="teal-8"
icon="content_copy"
label="Salin"
@click="copyQa(item)"
><q-tooltip>Salin pertanyaan &amp; jawaban (siap tempel ke WhatsApp)</q-tooltip></q-btn><template v-if="canManage"><q-btn
flat dense no-caps size="sm"
:color="item.pinned ? 'amber-9' : 'grey-7'"
icon="push_pin"
:label="item.pinned ? 'Lepas Pin' : 'Sematkan'"
:loading="busyId === item.id"
@click="togglePin(item)"
/><q-btn
outline dense no-caps size="sm"
color="teal-8"
icon="edit"
label="Edit"
class="q-px-sm"
@click="openDialog(item)"
/><q-btn
flat dense round size="sm"
color="negative"
icon="delete_outline"
:loading="busyId === item.id"
@click="confirmDelete(item)"
><q-tooltip>Hapus FAQ ini</q-tooltip></q-btn></template></div></div></div></q-expansion-item></q-card></div><q-dialog v-model="dialogOpen" persistent><q-card style="width: 640px; max-width: 96vw; border-radius: 16px;" class="column no-wrap"><q-card-section
class="text-white row items-center justify-between q-py-sm col-auto"
style="background: linear-gradient(135deg, var(--siwarga-primary, #0f766e) 0%, var(--siwarga-primary-darker, #134e4a) 100%);"
><div class="row items-center q-gutter-sm"><q-icon name="live_help" size="22px" /><div><div class="text-subtitle1 text-weight-bold">{{ form.id ? 'Edit FAQ Warga' : 'Tambah FAQ Warga Baru' }}</div><div class="text-caption text-teal-2">Tanya-jawab ini akan tampil di menu FAQ Warga untuk seluruh warga</div></div></div><q-btn flat round dense icon="close" color="white" :disable="saving" v-close-popup /></q-card-section><q-card-section class="col scroll q-pa-md"><q-form id="faqWargaForm" @submit.prevent="submitForm" class="q-gutter-md"><div class="row q-col-gutter-sm"><div class="col-12 col-sm-7"><q-select
v-model="form.kategori"
:options="filteredCategoryOptions"
use-input
fill-input
hide-selected
input-debounce="0"
new-value-mode="add-unique"
outlined dense
label="Kategori *"
hint="Pilih kategori atau ketik nama kategori baru lalu Enter"
@filter="filterCategoryOptions"
><template #prepend><q-icon name="label" color="teal-8" /></template></q-select></div><div class="col-12 col-sm-5"><q-select
v-model="form.status"
:options="[
{ label: 'Aktif (Tampil ke Warga)', value: 'Aktif' },
{ label: 'Draft (Disembunyikan)', value: 'Draft' }
]"
emit-value map-options
outlined dense
label="Status Publikasi"
/></div></div><q-input
v-model="form.pertanyaan"
type="textarea"
rows="3"
maxlength="500"
counter
outlined
label="Pertanyaan Warga *"
placeholder="Contoh: Izin bertanya Bapak/Ibu, kalau yang motornya 2 akan dapat 2 kartu akses dan stiker juga berarti ya?"
:rules="[v => !!(v && String(v).trim()) || 'Pertanyaan wajib diisi', v => String(v || '').length <= 500 || 'Maksimal 500 karakter']"
/><q-input
v-model="form.jawaban"
type="textarea"
rows="6"
maxlength="4000"
counter
outlined
label="Jawaban Resmi Pengurus *"
placeholder="Tulis jawaban lengkap dari pengurus RT. Tekan Enter untuk membuat paragraf baru."
:rules="[v => !!(v && String(v).trim()) || 'Jawaban pengurus wajib diisi', v => String(v || '').length <= 4000 || 'Maksimal 4.000 karakter']"
/><div
class="q-pa-sm rounded-borders row items-center justify-between"
style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"
><div class="row items-center q-gutter-sm"><q-icon name="push_pin" color="amber-9" size="20px" /><div><div class="text-body2 text-weight-bold text-grey-9">Sematkan di Paling Atas (Penting)</div><div class="text-caption text-grey-7">Pertanyaan penting akan selalu muncul di urutan teratas daftar FAQ Warga.</div></div></div><q-toggle v-model="form.pinned" color="amber-9" /></div></q-form></q-card-section><q-card-actions align="right" class="q-px-md q-py-sm bg-grey-1 col-auto" style="border-top: 1px solid #e2e8f0;"><q-btn flat no-caps color="grey-8" label="Batal" :disable="saving" v-close-popup /><q-btn
type="submit"
form="faqWargaForm"
unelevated no-caps
color="teal-8"
icon="save"
:label="form.id ? 'Simpan Perubahan' : 'Publikasikan FAQ'"
:loading="saving"
/></q-card-actions></q-card></q-dialog></div>
`,
setup(props) {
const { ref, reactive, computed, onMounted } = Vue;
const $q = Quasar.useQuasar();
const loading = ref(false);
const saving = ref(false);
const busyId = ref('');
const items = ref([]);
const canManageServer = ref(false);
const search = ref('');
const selectedCategory = ref('all');
const expandedMap = reactive({});
const DEFAULT_CATEGORIES = [
'Keamanan & Akses',
'IPL & Keuangan',
'Fasilitas & Lingkungan',
'Administrasi & Surat',
'Sampah & Kebersihan',
'Kegiatan & Aturan',
'Umum'
];
const filteredCategoryOptions = ref(DEFAULT_CATEGORIES.slice());
const dialogOpen = ref(false);
const form = reactive({
id: '',
kategori: 'Umum',
pertanyaan: '',
jawaban: '',
pinned: false,
status: 'Aktif'
});
const canManage = computed(() => {
if (canManageServer.value) return true;
const u = props.user;
if (!u) return false;
const r = String(u.role || '').trim().toLowerCase();
return Boolean(r && r !== 'warga' && r !== 'security' && r !== 'kebersihan');
});
const activeCount = computed(() => items.value.filter(i => i.status === 'Aktif').length);
const draftCount = computed(() => items.value.filter(i => i.status !== 'Aktif').length);
const allCategoryPool = computed(() => {
const set = new Set(DEFAULT_CATEGORIES);
items.value.forEach(it => {
if (it.kategori && String(it.kategori).trim()) set.add(String(it.kategori).trim());
});
return Array.from(set);
});
const categoryList = computed(() => {
const counts = {};
items.value.forEach(it => {
const k = String(it.kategori || 'Umum').trim() || 'Umum';
counts[k] = (counts[k] || 0) + 1;
});
const list = [{ key: 'all', label: 'Semua', count: items.value.length }];
Object.keys(counts).sort().forEach(k => {
list.push({ key: k, label: k, count: counts[k] });
});
return list;
});
const filteredItems = computed(() => {
const q = String(search.value || '').trim().toLowerCase();
return items.value.filter(it => {
if (selectedCategory.value !== 'all' && (it.kategori || 'Umum') !== selectedCategory.value) return false;
if (!q) return true;
const hay = [it.kategori, it.pertanyaan, it.jawaban, it.dibuat_oleh, it.diubah_oleh].join(' ').toLowerCase();
return q.split(/\s+/).every(w => hay.indexOf(w) !== -1);
});
});
function filterCategoryOptions(val, update) {
update(() => {
const needle = String(val || '').trim().toLowerCase();
if (!needle) {
filteredCategoryOptions.value = allCategoryPool.value.slice();
} else {
filteredCategoryOptions.value = allCategoryPool.value.filter(c => c.toLowerCase().indexOf(needle) !== -1);
}
});
}
function formatDate(isoStr) {
if (!isoStr) return '-';
try {
return SiwargaAPI.formatDateID(String(isoStr).substring(0, 10));
} catch (e) {
return String(isoStr).substring(0, 10);
}
}
function setAllExpanded(open) {
filteredItems.value.forEach(it => {
expandedMap[it.id] = Boolean(open);
});
}
async function loadData() {
loading.value = true;
try {
const res = await SiwargaAPI.call('getFaqWargaList');
const list = (res && Array.isArray(res.items)) ? res.items : [];
items.value = list;
canManageServer.value = Boolean(res && res.can_manage);
if (list.length > 0 && Object.keys(expandedMap).length === 0) {
expandedMap[list[0].id] = true;
}
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal memuat FAQ Warga.' });
} finally {
loading.value = false;
}
}
function openDialog(item) {
if (!canManage.value) return;
filteredCategoryOptions.value = allCategoryPool.value.slice();
if (item) {
form.id = item.id || '';
form.kategori = item.kategori || 'Umum';
form.pertanyaan = item.pertanyaan || '';
form.jawaban = item.jawaban || '';
form.pinned = Boolean(item.pinned);
form.status = item.status === 'Draft' ? 'Draft' : 'Aktif';
} else {
form.id = '';
form.kategori = selectedCategory.value !== 'all' ? selectedCategory.value : 'Keamanan & Akses';
form.pertanyaan = '';
form.jawaban = '';
form.pinned = false;
form.status = 'Aktif';
}
dialogOpen.value = true;
}
async function submitForm() {
const qText = String(form.pertanyaan || '').trim();
const aText = String(form.jawaban || '').trim();
if (!qText || !aText) {
$q.notify({ type: 'warning', message: 'Pertanyaan dan Jawaban Pengurus wajib diisi.' });
return;
}
saving.value = true;
try {
const saved = await SiwargaAPI.call('saveFaqWarga', {
id: form.id || '',
kategori: String(form.kategori || 'Umum').trim() || 'Umum',
pertanyaan: qText,
jawaban: aText,
pinned: Boolean(form.pinned),
status: form.status === 'Draft' ? 'Draft' : 'Aktif'
});
dialogOpen.value = false;
$q.notify({ type: 'positive', message: form.id ? 'FAQ Warga berhasil diperbarui.' : 'FAQ Warga baru berhasil ditambahkan.' });
await loadData();
if (saved && saved.id) {
expandedMap[saved.id] = true;
}
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal menyimpan FAQ Warga.' });
} finally {
saving.value = false;
}
}
async function togglePin(item) {
if (!canManage.value || !item || !item.id) return;
busyId.value = item.id;
try {
await SiwargaAPI.call('saveFaqWarga', {
id: item.id,
kategori: item.kategori || 'Umum',
pertanyaan: item.pertanyaan,
jawaban: item.jawaban,
pinned: !item.pinned,
status: item.status || 'Aktif'
});
$q.notify({ type: 'positive', message: !item.pinned ? 'FAQ disematkan di urutan teratas.' : 'Sematan FAQ dilepas.' });
await loadData();
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal mengubah sematan.' });
} finally {
busyId.value = '';
}
}
function confirmDelete(item) {
if (!canManage.value || !item || !item.id) return;
$q.dialog({
title: 'Hapus FAQ Warga?',
message: 'Apakah Anda yakin ingin menghapus pertanyaan: "' + String(item.pertanyaan || '').substring(0, 120) + '"?',
cancel: { flat: true, noCaps: true, label: 'Batal' },
ok: { unelevated: true, noCaps: true, color: 'negative', label: 'Hapus' },
persistent: true
}).onOk(async () => {
busyId.value = item.id;
try {
await SiwargaAPI.call('deleteFaqWarga', { id: item.id });
$q.notify({ type: 'positive', message: 'FAQ Warga berhasil dihapus.' });
await loadData();
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal menghapus FAQ Warga.' });
} finally {
busyId.value = '';
}
});
}
function copyQa(item) {
const text = '*Pertanyaan:*\n' + item.pertanyaan + '\n\n*Jawaban Pengurus:*\n' + item.jawaban;
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(text).then(() => {
$q.notify({ type: 'positive', message: 'Pertanyaan & jawaban disalin (siap ditempel ke WhatsApp).' });
}).catch(() => {
$q.notify({ type: 'warning', message: 'Gagal menyalin otomatis. Silakan salin teks secara manual.' });
});
} else {
$q.notify({ type: 'info', message: 'Browser tidak mendukung salin otomatis.' });
}
}
onMounted(() => {
loadData();
});
return {
loading,
saving,
busyId,
items,
canManage,
activeCount,
draftCount,
search,
selectedCategory,
expandedMap,
categoryList,
filteredItems,
filteredCategoryOptions,
dialogOpen,
form,
filterCategoryOptions,
formatDate,
setAllExpanded,
loadData,
openDialog,
submitForm,
togglePin,
confirmDelete,
copyQa
};
}
};