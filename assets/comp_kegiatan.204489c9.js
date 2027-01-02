window.CompKegiatan = {
props: ['user', 'settings', 'initialTab'],
emits: ['navigate', 'clear-initial-tab', 'update-badges'],
template: `
<div><div class="row items-center justify-between q-mb-md q-col-gutter-sm no-print"><div class="col-12 col-sm"><div class="text-subtitle1 text-sm-h6 text-weight-bold text-grey-9">Kegiatan, Pengaduan &amp; Program Kerja</div><div class="text-caption text-grey-6">Agenda kegiatan lingkungan RT, kanal pengaduan aspirasi warga{{ canAccessProker ? ', serta Program Kerja masing-masing Divisi' : '' }}</div></div><div class="col-12 col-sm-auto row q-gutter-sm"><q-btn v-if="canAccessProker && prokerCanCreate && tab === 'proker'" unelevated no-caps color="indigo-8" icon="add_task" label="Buat Program Kerja" @click="openProkerDialog()" /><q-btn v-if="isAdmin && tab !== 'proker'" unelevated no-caps color="teal-8" icon="event_available" label="Buat Kegiatan" @click="openKegDialog()" /><q-btn v-if="tab !== 'proker'" unelevated no-caps color="deep-orange-7" icon="report_problem" label="Kirim Pengaduan" @click="openAduDialog()" /></div></div><q-card flat class="surface-card"><q-tabs v-model="tab" dense align="left" active-color="teal-8" indicator-color="teal-8" class="text-grey-7 q-px-md q-pt-sm no-print"><q-tab name="kegiatan" icon="event" no-caps :label="'Agenda Kegiatan (' + upcomingKegiatanList.length + ')'" /><q-tab name="pengaduan" icon="forum" no-caps :label="'Pengaduan & Aspirasi (' + pengaduanList.length + ')'" /><q-tab v-if="canAccessProker" name="proker" icon="assignment_turned_in" no-caps><div class="row items-center no-wrap q-gutter-xs"><span>Program Kerja Divisi ({{ prokerList.length }})</span><q-badge v-if="prokerPendingCount > 0" color="deep-orange-7" rounded>{{ prokerPendingCount }}</q-badge></div></q-tab></q-tabs><q-separator class="no-print" /><q-tab-panels v-model="tab" animated><q-tab-panel name="kegiatan" class="q-pa-md"><div class="row items-center justify-between q-col-gutter-sm q-mb-md"><div class="col-12 col-sm-auto row q-gutter-xs"><q-btn
:unelevated="kegView === 'upcoming'"
:outline="kegView !== 'upcoming'"
dense no-caps
color="teal-8"
icon="upcoming"
class="q-px-sm"
:label="'Agenda Akan Datang (' + upcomingKegiatanList.length + ')'"
@click="kegView = 'upcoming'"
/><q-btn
:unelevated="kegView === 'completed'"
:outline="kegView !== 'completed'"
dense no-caps
color="indigo-8"
icon="task_alt"
class="q-px-sm"
:label="'Terlaksana / Pindah ke Info (' + completedKegiatanList.length + ')'"
@click="kegView = 'completed'"
/></div><div v-if="completedKegiatanList.length > 0 && kegView === 'upcoming'" class="col-12 col-sm-auto"><q-btn flat dense no-caps size="sm" color="indigo-8" icon="campaign" label="Buka Dokumentasi di Pengumuman" @click="$emit('navigate', 'info')" /></div></div><div v-if="kegView === 'completed'" class="q-mb-md q-pa-sm rounded-borders bg-indigo-1 text-indigo-10 text-caption"><q-icon name="auto_awesome" size="15px" class="q-mr-xs" />
Agenda yang <strong>sudah terlaksana</strong> atau <strong>melewati tanggal agenda</strong> otomatis dipindahkan ke menu <strong>Informasi &amp; Pengumuman RT</strong>. Pengurus dapat mengunggah foto-foto dokumentasi kegiatan di sini maupun langsung di menu Pengumuman.
</div><div class="row q-col-gutter-md"><div v-for="k in displayedKegiatanList" :key="k.id" class="col-12 col-md-6"><q-card flat bordered class="full-height column justify-between" style="border-radius:12px;"><q-card-section><div class="row items-center justify-between q-mb-xs q-gutter-xs"><div class="row items-center q-gutter-xs"><q-chip dense size="sm" color="teal-1" text-color="teal-9" class="q-ma-none">{{ k.kategori }}</q-chip><q-badge v-if="k.pengumuman_id" color="indigo-7"><q-icon name="campaign" size="12px" class="q-mr-xs" />Tampil di Pengumuman
</q-badge></div><q-badge :color="k.status === 'Selesai' ? 'indigo-8' : (k.status === 'Dibatalkan' ? 'negative' : 'positive')">{{ k.status }}</q-badge></div><div class="text-subtitle1 text-weight-bold text-grey-9">{{ k.judul }}</div><div class="text-caption text-teal-9 q-mt-xs"><q-icon name="schedule" size="14px" /> {{ formatDateID(k.tanggal) }} · {{ k.waktu_mulai }} - {{ k.waktu_selesai }} WIB
</div><div class="text-caption text-grey-7"><q-icon name="place" size="14px" /> {{ k.lokasi || '-' }} · PJ: {{ k.penanggung_jawab || '-' }}
</div><div class="text-body2 text-grey-8 q-mt-sm" style="white-space: pre-line;">{{ k.deskripsi }}</div><div v-if="(k.galeri_foto || []).length" class="q-mt-sm"><div class="text-caption text-weight-bold text-indigo-9 q-mb-xs"><q-icon name="photo_library" size="14px" class="q-mr-xs" />Dokumentasi Foto ({{ k.galeri_foto.length }})
</div><div class="row q-gutter-xs"><img
v-for="(foto, fIdx) in k.galeri_foto.slice(0, 4)"
:key="foto.id || fIdx"
:src="getPhotoPreviewUrl(foto)"
:alt="foto.nama || 'Foto kegiatan'"
class="cursor-pointer"
style="width: 62px; height: 62px; object-fit: cover; border-radius: 8px; border: 1px solid #cbd5e1;"
@click="openPhotoLightbox(foto)"
/><div
v-if="k.galeri_foto.length > 4"
class="row items-center justify-center cursor-pointer text-caption text-weight-bold text-indigo-9 bg-indigo-1"
style="width: 62px; height: 62px; border-radius: 8px; border: 1px solid #c7d2fe;"
@click="openGaleriDialog(k)"
>
+{{ k.galeri_foto.length - 4 }}
</div></div></div><div class="q-mt-sm row items-center q-gutter-xs"><q-chip
clickable
dense
size="sm"
icon="how_to_reg"
color="indigo-1"
text-color="indigo-9"
class="q-ma-none"
@click="openPesertaDialog(k)"
>
{{ (k.peserta || []).length }}{{ k.kuota ? ' / ' + k.kuota : '' }} warga hadir
<q-icon name="visibility" size="13px" class="q-ml-xs" /><q-tooltip>Klik untuk melihat daftar peserta yang konfirmasi hadir</q-tooltip></q-chip><q-chip
v-if="isCompletedItem(k)"
clickable
dense
size="sm"
icon="photo_library"
:color="(k.galeri_foto || []).length ? 'teal-1' : 'amber-1'"
:text-color="(k.galeri_foto || []).length ? 'teal-9' : 'amber-10'"
class="q-ma-none"
@click="openGaleriDialog(k)"
>
{{ (k.galeri_foto || []).length ? ((k.galeri_foto || []).length + ' Foto Dokumentasi') : 'Belum ada foto' }}
</q-chip></div></q-card-section><q-separator /><q-card-actions class="justify-between q-px-md"><div class="row items-center q-gutter-xs"><q-btn
v-if="!isCompletedItem(k) && k.status !== 'Dibatalkan'"
:unelevated="!hasJoined(k)"
:outline="hasJoined(k)"
dense no-caps
size="sm"
:color="hasJoined(k) ? 'grey-8' : 'teal-8'"
:icon="hasJoined(k) ? 'check_circle' : 'person_add_alt'"
:label="hasJoined(k) ? 'Terdaftar Hadir (Batal)' : 'Konfirmasi Hadir'"
:loading="rsvpLoadingId === k.id"
@click="toggleRsvp(k)"
/><template v-else><q-btn
v-if="canRespond"
unelevated dense no-caps
size="sm"
color="teal-8"
icon="add_a_photo"
label="Upload Foto"
class="q-px-sm"
@click="openGaleriDialog(k)"
/><q-btn
v-if="k.pengumuman_id"
outline dense no-caps
size="sm"
color="indigo-8"
icon="campaign"
label="Lihat di Pengumuman"
class="q-px-sm"
@click="$emit('navigate', 'info')"
/></template></div><div v-if="isAdmin" class="row items-center q-gutter-xs no-wrap"><q-btn
v-if="!isCompletedItem(k) && k.status !== 'Dibatalkan'"
flat dense round size="sm" icon="task_alt" color="teal-8"
@click="markKegiatanSelesai(k)"
><q-tooltip>Tandai Terlaksana &amp; Pindahkan ke Pengumuman</q-tooltip></q-btn><q-btn flat dense round size="sm" icon="photo_library" color="teal-9" @click="openGaleriDialog(k)"><q-tooltip>Kelola Foto Kegiatan</q-tooltip></q-btn><q-btn flat dense round size="sm" icon="edit" color="indigo-7" @click="openKegDialog(k)"><q-tooltip>Edit Agenda</q-tooltip></q-btn><q-btn flat dense round size="sm" icon="delete" color="negative" @click="deleteKeg(k)"><q-tooltip>Hapus Agenda</q-tooltip></q-btn></div></q-card-actions></q-card></div><div v-if="!displayedKegiatanList.length" class="col-12 text-center text-grey-6 q-py-lg"><q-icon :name="kegView === 'completed' ? 'task_alt' : 'event_note'" size="40px" color="grey-4" /><div class="q-mt-xs">
{{ kegView === 'completed' ? 'Belum ada agenda yang sudah terlaksana.' : 'Belum ada jadwal kegiatan RT yang akan datang.' }}
</div></div></div></q-tab-panel><q-tab-panel name="pengaduan" class="q-pa-md"><div class="row q-col-gutter-md"><div v-for="p in pengaduanList" :key="p.id" class="col-12"><q-card flat bordered style="border-radius:12px;"><q-card-section><div class="row items-start justify-between q-gutter-sm"><div><div class="row items-center q-gutter-xs q-mb-xs"><q-badge :color="aduanStatusColor(p.status)">{{ p.status }}</q-badge><q-chip dense size="sm" color="grey-2">{{ p.kategori }}</q-chip><q-chip dense size="sm" :color="p.prioritas === 'Tinggi' ? 'red-1' : 'blue-grey-1'" :text-color="p.prioritas === 'Tinggi' ? 'red-9' : 'grey-8'">Prioritas {{ p.prioritas }}</q-chip></div><div class="text-subtitle1 text-weight-bold text-grey-9">{{ p.judul }}</div><div class="text-caption text-grey-6">Pelapor: {{ p.pelapor_nama }} (Rumah {{ p.no_rumah }}) · {{ formatDateID(p.created_at) }}</div></div><div v-if="canRespond" class="q-gutter-xs"><q-btn outline dense size="sm" color="teal-8" icon="reply" label="Tanggapi" @click="openRespondDialog(p)" /><q-btn v-if="isAdmin" flat dense size="sm" icon="delete" color="negative" @click="deleteAdu(p)" /></div></div><div class="text-body2 text-grey-8 q-mt-sm">{{ p.deskripsi }}</div><div v-if="p.foto_url" class="q-mt-sm"><img :src="p.foto_url" class="proof-thumb" style="max-height: 220px; width: auto;" alt="Foto bukti pengaduan" /></div><div v-if="p.tanggapan_rt" class="q-mt-md q-pa-sm rounded-borders" style="background: var(--siwarga-primary-soft, #f0fdfa); border-left: 3px solid var(--siwarga-primary, #0f766e);"><div class="text-caption text-weight-bold text-teal-9">Tanggapan Pengurus RT ({{ p.ditanggapi_oleh || 'Pengurus' }}):</div><div class="text-body2 text-grey-9">{{ p.tanggapan_rt }}</div></div></q-card-section></q-card></div><div v-if="!pengaduanList.length" class="col-12 text-center text-grey-6 q-py-lg">Belum ada laporan pengaduan warga.</div></div></q-tab-panel><q-tab-panel v-if="canAccessProker" name="proker" :class="$q.screen.lt.sm ? 'q-pa-sm' : 'q-pa-md'"><div
class="q-pa-sm q-px-md rounded-borders q-mb-md"
:style="prokerCanViewAll ? 'background:#eef2ff; border:1px solid #c7d2fe;' : 'background:var(--siwarga-primary-soft, #f0fdfa); border:1px solid var(--siwarga-primary-border, #99f6e4);'"
><div class="row items-center justify-between q-col-gutter-sm"><div class="col-12 col-md"><div class="row no-wrap items-start q-gutter-xs" :class="prokerCanViewAll ? 'text-indigo-10' : 'text-teal-10'"><q-icon :name="prokerCanViewAll ? 'admin_panel_settings' : 'badge'" size="20px" class="q-mt-xs" /><div class="text-subtitle2 text-weight-bold" style="line-height: 1.3;">
{{ prokerCanEditAll
? 'Monitoring Program Kerja — Seluruh Divisi'
: (prokerCanViewAll
? 'Monitoring Ajuan Anggaran & Program Kerja — Seluruh Divisi'
: ('Program Kerja Divisi: ' + prokerMyDivisiLabel)) }}
</div></div><div class="text-caption text-grey-7 q-mt-xs" style="line-height: 1.35;">
{{ prokerCanEditAll
? 'Ketua RT memiliki akses penuh untuk memantau, menambah, mengedit, dan menyetujui program kerja seluruh divisi beserta anggaran.'
: (prokerCanViewAll
? 'Bendahara dapat melihat seluruh ajuan dana & program kerja masing-masing divisi (mode lihat saja untuk divisi lain; hanya Ketua RT yang dapat mengedit semua divisi).'
: (prokerCanEditOwn
? 'Anda dapat melihat, menambah, dan mengedit program kerja milik divisi Anda sendiri. Hanya Ketua RT yang dapat melihat & mengedit semua divisi.'
: 'Mode lihat saja: Anda hanya dapat melihat program kerja divisi Anda sendiri. Hubungi Ketua RT untuk mengaktifkan izin edit.')) }}
</div></div><div class="col-12 col-md-auto no-print"><div class="row q-col-gutter-sm items-center"><div v-if="prokerCanCreate" class="col-12 col-sm-auto"><q-btn
unelevated no-caps color="indigo-8" icon="add_task" label="Tambah Program Kerja"
padding="8px 18px"
class="full-width text-weight-bold"
@click="openProkerDialog()"
/></div><div v-if="filteredProkerList.length" class="col-6 col-sm-auto"><q-btn
outline no-caps color="green-9" icon="table_view" label="Export Excel"
padding="7px 14px" class="full-width bg-white"
:loading="exportingProkerExcel"
@click="exportProkerExcel"
/></div><div v-if="filteredProkerList.length" class="col-6 col-sm-auto"><q-btn
outline no-caps color="red-8" icon="picture_as_pdf" label="Export PDF"
padding="7px 14px" class="full-width bg-white"
:loading="exportingProkerPdf"
@click="exportProkerPdf"
/></div><div v-if="filteredProkerList.length" class="col-12 col-sm-auto"><q-btn outline no-caps color="indigo-9" icon="print" label="Cetak" padding="7px 14px" class="full-width bg-white" @click="printProker" /></div></div></div></div></div><div class="row q-col-gutter-sm q-mb-md items-stretch"><div class="col-6 col-sm-3"><div class="full-height q-pa-sm rounded-borders bg-grey-1 column justify-between" style="border: 1px solid #e2e8f0;"><div class="text-caption text-grey-7">Total Program</div><div class="text-h6 text-weight-bolder text-grey-9 mono-num q-my-xs">{{ prokerSummary.count }}</div><div class="text-caption text-grey-6" style="font-size: 11px;">{{ prokerSummary.disetujui }} Disetujui · {{ prokerSummary.selesai }} Selesai</div></div></div><div class="col-6 col-sm-4"><div class="full-height q-pa-sm rounded-borders column justify-between" style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div class="text-caption text-teal-9">Total Anggaran</div><div :class="$q.screen.lt.sm ? 'text-subtitle1' : 'text-h6'" class="text-weight-bolder text-teal-9 mono-num q-my-xs">{{ formatRupiah(prokerSummary.totalAnggaran) }}</div><div class="text-caption text-teal-8" style="font-size: 11px;">Sesuai filter saat ini</div></div></div><div class="col-6 col-sm-3"><div class="full-height q-pa-sm rounded-borders column justify-between" style="background: #f0fdf4; border: 1px solid #bbf7d0;"><div class="text-caption text-green-9">Disetujui / Jalan</div><div class="text-subtitle1 text-weight-bolder text-green-9 mono-num q-my-xs">{{ formatRupiah(prokerSummary.approvedAnggaran) }}</div><div class="text-caption text-green-8" style="font-size: 11px;">Disetujui, Berjalan, Selesai</div></div></div><div class="col-6 col-sm-2"><div class="full-height q-pa-sm rounded-borders column justify-between" style="background: #fffbeb; border: 1px solid #fde68a;"><div class="text-caption text-amber-10">Masih Rencana</div><div class="text-h6 text-weight-bolder text-amber-10 mono-num q-my-xs">{{ prokerSummary.rencana }}</div><div class="text-caption text-amber-9" style="font-size: 11px;">Menunggu arahan</div></div></div></div><div v-if="prokerCanViewAll && prokerDivisionSummary.length" class="q-mb-md no-print"><div class="text-caption text-weight-bold text-grey-7 q-mb-xs">Rekap Anggaran per Divisi (klik untuk menyaring):</div><div class="row q-gutter-xs"><q-chip
clickable dense size="sm"
:outline="prokerFilterDivisi !== 'Semua'"
color="indigo-8" :text-color="prokerFilterDivisi === 'Semua' ? 'white' : 'indigo-9'"
@click="prokerFilterDivisi = 'Semua'"
>
Semua Divisi ({{ prokerList.length }})
</q-chip><q-chip
v-for="ds in prokerDivisionSummary"
:key="'ds-' + ds.code"
clickable dense size="sm"
:outline="prokerFilterDivisi !== ds.code"
:color="ds.color || 'teal-8'"
:text-color="prokerFilterDivisi === ds.code ? 'white' : 'grey-9'"
@click="prokerFilterDivisi = ds.code"
>
{{ ds.label }}: <strong class="q-mx-xs">{{ ds.count }}</strong> · {{ formatRupiah(ds.total) }}
</q-chip></div></div><div class="row q-col-gutter-sm q-mb-md no-print"><div class="col-12" :class="prokerCanViewAll ? 'col-sm-5' : 'col-sm-8'"><q-input v-model="prokerSearch" outlined dense clearable placeholder="Cari nama program kerja, rincian anggaran, lokasi, PIC..."><template #prepend><q-icon name="search" /></template></q-input></div><div v-if="prokerCanViewAll" class="col-6 col-sm-4"><q-select
v-model="prokerFilterDivisi"
:options="prokerFilterDivisiOptions"
option-value="value" option-label="label"
emit-value map-options outlined dense
label="Filter Divisi"
/></div><div :class="prokerCanViewAll ? 'col-6 col-sm-3' : 'col-12 col-sm-4'"><q-select
v-model="prokerFilterStatus"
:options="['Semua', 'Rencana', 'Disetujui', 'Berjalan', 'Selesai', 'Ditunda']"
outlined dense label="Status Program"
/></div></div><div v-if="loadingProker" class="text-center q-pa-lg"><q-spinner color="indigo-8" size="32px" /><div class="text-caption text-grey-6 q-mt-sm">Memuat daftar program kerja divisi...</div></div><div v-else-if="!filteredProkerList.length" class="text-center q-pa-xl bg-grey-1 rounded-borders text-grey-6" style="border: 1px dashed #cbd5e1;"><q-icon name="assignment_turned_in" size="46px" color="grey-4" /><div class="text-subtitle2 text-grey-7 q-mt-sm">Belum ada program kerja pada filter ini.</div><q-btn v-if="prokerCanCreate" unelevated no-caps color="indigo-8" icon="add_task" label="Buat Program Kerja Pertama" class="q-mt-md no-print" @click="openProkerDialog()" /></div><div v-else-if="$q.screen.lt.md" class="column q-gutter-y-sm"><div
v-for="p in filteredProkerList"
:key="'pk-m-' + p.id"
class="ipl-mobile-card"
:style="'border-left: 4px solid ' + prokerStatusHex(p.status) + ';'"
><div class="row no-wrap items-center justify-between q-gutter-xs q-mb-xs"><q-badge :color="getDivisiColor(p.divisi_code)" class="q-px-sm q-py-xs">{{ p.divisi_label }}</q-badge><q-badge :color="prokerStatusColor(p.status)" class="q-px-sm q-py-xs">{{ p.status }}</q-badge></div><div class="text-subtitle2 text-weight-bold text-grey-9 q-mt-xs">{{ p.judul }}</div><div class="row no-wrap items-center justify-between q-mt-xs q-pa-sm rounded-borders bg-grey-1" style="border: 1px solid #eef2f6;"><div class="text-caption text-teal-9 row items-center"><q-icon name="event" size="15px" class="q-mr-xs" />{{ formatDateID(p.tanggal_kegiatan) }}
</div><div class="text-subtitle2 text-weight-bolder text-indigo-9 mono-num">
{{ formatRupiah(p.anggaran) }}
</div></div><div v-if="p.rincian_anggaran" class="text-caption text-grey-8 q-mt-xs"><strong>Rincian Anggaran:</strong><div class="proker-richtext q-mt-xs" v-html="sanitizeProkerHtml(p.rincian_anggaran)"></div></div><div v-if="p.lokasi || p.penanggung_jawab" class="text-caption text-grey-7 q-mt-xs"><span v-if="p.lokasi"><q-icon name="place" size="13px" /> {{ p.lokasi }}</span><span v-if="p.lokasi && p.penanggung_jawab"> · </span><span v-if="p.penanggung_jawab">PIC: {{ p.penanggung_jawab }}</span></div><div v-if="p.deskripsi" class="text-body2 text-grey-8 q-mt-xs proker-richtext" v-html="sanitizeProkerHtml(p.deskripsi)"></div><div v-if="p.catatan_ketua_rt" class="q-mt-sm q-pa-xs q-px-sm rounded-borders bg-indigo-1 text-indigo-10 text-caption"><q-icon name="comment" size="13px" class="q-mr-xs" /><strong>Arahan Ketua RT:</strong> {{ p.catatan_ketua_rt }}
</div><div class="row items-center justify-end q-gutter-sm q-mt-sm q-pt-sm no-print" style="border-top: 1px dashed #e2e8f0;"><q-btn flat dense no-caps size="sm" color="teal-9" icon="visibility" label="Detail" class="q-px-sm" @click="openProkerDetail(p)" /><q-btn v-if="canEditProker(p)" outline dense no-caps size="sm" color="negative" icon="delete" label="Hapus" class="q-px-sm" @click="deleteProker(p)" /><q-btn v-if="canEditProker(p)" unelevated dense no-caps size="sm" color="indigo-8" icon="edit" label="Edit" class="q-px-md" @click="openProkerDialog(p)" /></div></div></div><q-table
v-else
flat bordered wrap-cells
:rows="filteredProkerList"
:columns="prokerColumns"
row-key="id"
:pagination="{ rowsPerPage: 15 }"
><template #body-cell-divisi_label="props"><q-td :props="props"><q-badge :color="getDivisiColor(props.row.divisi_code)" class="q-px-sm q-py-xs text-body2" style="font-size: 12.5px;">{{ props.row.divisi_label }}</q-badge></q-td></template><template #body-cell-judul="props"><q-td :props="props" style="min-width: 300px; padding: 12px 14px;"><div class="text-subtitle2 text-weight-bold text-grey-9 cursor-pointer" @click="openProkerDetail(props.row)">
{{ props.row.judul }}
</div><div v-if="props.row.deskripsi" class="text-body2 text-grey-8 q-mt-xs proker-richtext" v-html="sanitizeProkerHtml(props.row.deskripsi)"></div><div v-if="props.row.lokasi || props.row.penanggung_jawab" class="text-caption text-grey-7 q-mt-sm"><span v-if="props.row.lokasi"><q-icon name="place" size="14px" /> {{ props.row.lokasi }}</span><span v-if="props.row.lokasi && props.row.penanggung_jawab"> · </span><span v-if="props.row.penanggung_jawab"><strong>PIC:</strong> {{ props.row.penanggung_jawab }}</span></div><div v-if="props.row.catatan_ketua_rt" class="text-caption text-indigo-9 bg-indigo-1 q-px-sm q-py-xs rounded-borders q-mt-xs inline-block"><q-icon name="comment" size="13px" class="q-mr-xs" /><strong>Arahan Ketua RT:</strong> {{ props.row.catatan_ketua_rt }}
</div></q-td></template><template #body-cell-tanggal_kegiatan="props"><q-td :props="props" class="no-wrap-cell text-body2 text-weight-medium text-teal-10">
{{ formatDateID(props.row.tanggal_kegiatan) }}
</q-td></template><template #body-cell-anggaran="props"><q-td :props="props" class="text-right" style="min-width: 190px;"><div class="mono-num text-subtitle2 text-weight-bold text-indigo-10">{{ formatRupiah(props.row.anggaran) }}</div><div v-if="props.row.rincian_anggaran" class="text-caption text-grey-7 q-mt-xs text-left proker-richtext" style="font-size: 12px;" v-html="sanitizeProkerHtml(props.row.rincian_anggaran)"></div></q-td></template><template #body-cell-status="props"><q-td :props="props" class="text-center"><q-badge :color="prokerStatusColor(props.row.status)" class="q-px-sm q-py-xs" style="font-size: 12.5px;">{{ props.row.status }}</q-badge></q-td></template><template #body-cell-actions="props"><q-td :props="props" class="no-wrap-cell text-right q-gutter-xs no-print"><q-btn flat dense round size="sm" icon="visibility" color="teal-9" @click="openProkerDetail(props.row)"><q-tooltip>Lihat Detail Lengkap</q-tooltip></q-btn><q-btn v-if="canEditProker(props.row)" flat dense round size="sm" icon="edit" color="indigo-8" @click="openProkerDialog(props.row)"><q-tooltip>Edit Program Kerja</q-tooltip></q-btn><q-btn v-if="canEditProker(props.row)" flat dense round size="sm" icon="delete" color="negative" @click="deleteProker(props.row)"><q-tooltip>Hapus</q-tooltip></q-btn></q-td></template></q-table></q-tab-panel></q-tab-panels></q-card><q-dialog v-model="galeriDialog" :maximized="$q.screen.lt.sm"><q-card style="width: 660px; max-width: 96vw;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div><div class="text-subtitle1 text-weight-bold">Foto Dokumentasi Kegiatan</div><div class="text-caption text-teal-1">{{ galeriTarget.judul }} · {{ formatDateID(galeriTarget.tanggal) }}</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="scroll" style="max-height: 75vh;"><div v-if="canRespond" class="q-pa-sm rounded-borders bg-teal-1 q-mb-md" style="border: 1px dashed var(--siwarga-primary, #0f766e);"><input
ref="galeriCameraRef"
type="file"
accept="image/*"
capture="environment"
style="display:none;"
@change="onPickGaleriFiles"
/><input
ref="galeriMultiRef"
type="file"
accept="image/*"
multiple
style="display:none;"
@change="onPickGaleriFiles"
/><div class="text-caption text-teal-10 text-weight-bold q-mb-xs"><q-icon name="cloud_upload" size="16px" class="q-mr-xs" />
Tambah Foto-Foto Kegiatan (Otomatis dikompres &lt; 1 MB &amp; langsung tampil di Informasi/Pengumuman)
</div><div class="row q-gutter-xs q-mt-xs"><q-btn
unelevated dense no-caps
color="teal-8"
icon="photo_camera"
label="Ambil Foto (Kamera)"
class="q-px-sm"
:disable="uploadingGaleri"
@click="triggerGaleriCamera"
/><q-btn
outline dense no-caps
color="teal-9"
icon="add_photo_alternate"
label="Pilih Banyak Foto (Galeri)"
class="q-px-sm bg-white"
:disable="uploadingGaleri"
@click="triggerGaleriMulti"
/></div><div v-if="uploadingGaleri" class="q-mt-sm row items-center q-gutter-sm text-caption text-teal-10"><q-spinner color="teal-8" size="18px" /><span>{{ uploadGaleriProgressText }}</span></div></div><div v-if="(galeriTarget.galeri_foto || []).length" class="row q-col-gutter-sm"><div v-for="(foto, idx) in galeriTarget.galeri_foto" :key="foto.id || idx" class="col-6 col-sm-4"><div class="rounded-borders overflow-hidden relative-position bg-grey-2" style="border: 1px solid #cbd5e1;"><img
:src="getPhotoPreviewUrl(foto)"
:alt="foto.nama || 'Foto kegiatan'"
class="cursor-pointer block full-width"
style="height: 148px; object-fit: cover;"
@click="openPhotoLightbox(foto)"
/><q-btn
v-if="canRespond"
round dense size="xs"
color="negative"
icon="delete"
style="position: absolute; top: 6px; right: 6px;"
:loading="removingPhotoId === (foto.id || foto.url)"
@click.stop="removeGaleriPhoto(foto)"
><q-tooltip>Hapus Foto</q-tooltip></q-btn><div class="q-px-xs q-py-xs text-caption text-grey-8 ellipsis bg-white">
{{ foto.nama || ('Foto ' + (idx + 1)) }}
</div></div></div></div><div v-else class="text-center text-grey-6 q-py-xl"><q-icon name="photo_library" size="46px" color="grey-4" /><div class="q-mt-sm">Belum ada foto dokumentasi untuk kegiatan ini.</div><div v-if="canRespond" class="text-caption q-mt-xs">Klik tombol di atas untuk mengunggah beberapa foto sekaligus.</div></div></q-card-section><q-separator /><q-card-actions class="justify-between q-px-md q-py-sm bg-grey-1"><q-btn
v-if="galeriTarget.pengumuman_id"
outline dense no-caps size="sm" color="indigo-8" icon="campaign" label="Lihat di Pengumuman"
@click="galeriDialog = false; $emit('navigate', 'info');"
/><span v-else></span><q-btn unelevated no-caps color="teal-8" label="Selesai" v-close-popup /></q-card-actions></q-card></q-dialog><q-dialog v-model="lightboxDialog"><q-card style="width: 780px; max-width: 96vw;"><q-bar class="bg-grey-10 text-white"><div class="text-caption ellipsis">{{ lightboxPhoto.nama || 'Foto Dokumentasi Kegiatan' }}</div><q-space /><q-btn
v-if="lightboxPhoto.url"
flat dense size="sm" icon="open_in_new"
type="a" :href="lightboxPhoto.url" target="_blank"
><q-tooltip>Buka Asli di Google Drive</q-tooltip></q-btn><q-btn flat dense icon="close" v-close-popup /></q-bar><q-card-section class="bg-grey-10 text-center q-pa-sm"><img
:src="getPhotoPreviewUrl(lightboxPhoto)"
alt="Foto kegiatan"
style="max-width: 100%; max-height: 78vh; object-fit: contain; border-radius: 6px;"
/></q-card-section></q-card></q-dialog><q-dialog v-model="pesertaDialog"><q-card style="width: 460px; max-width: 95vw;"><q-card-section class="bg-indigo-8 text-white row items-center justify-between"><div><div class="text-subtitle1 text-weight-bold">Daftar Konfirmasi Hadir</div><div class="text-caption text-indigo-2">{{ pesertaTarget.judul }}</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><div class="text-caption text-grey-7 q-mb-sm"><q-icon name="schedule" size="14px" class="q-mr-xs" />
{{ formatDateID(pesertaTarget.tanggal) }} · {{ pesertaTarget.waktu_mulai }} - {{ pesertaTarget.waktu_selesai }} WIB
<span v-if="pesertaTarget.lokasi"> · {{ pesertaTarget.lokasi }}</span></div><q-list v-if="pesertaTarget.peserta && pesertaTarget.peserta.length" bordered separator class="rounded-borders" style="max-height: 320px; overflow-y: auto;"><q-item v-for="(p, idx) in pesertaTarget.peserta" :key="(p.kk_id || idx) + '-' + idx" dense><q-item-section avatar style="min-width: 28px;"><q-badge color="teal-8">{{ idx + 1 }}</q-badge></q-item-section><q-item-section><q-item-label class="text-weight-bold text-grey-9">{{ p.nama }}</q-item-label><q-item-label caption v-if="p.waktu_konfirmasi">Konfirmasi: {{ formatDateTimeID(p.waktu_konfirmasi) }}</q-item-label></q-item-section><q-item-section side v-if="p.no_rumah && p.no_rumah !== '-'"><q-badge outline color="teal-9">Rumah {{ p.no_rumah }}</q-badge></q-item-section></q-item></q-list><div v-else class="text-center text-grey-6 q-pa-md">
Belum ada warga yang konfirmasi hadir.
</div></q-card-section><q-card-actions align="right" class="q-px-md q-pb-sm"><q-btn flat label="Tutup" v-close-popup /></q-card-actions></q-card></q-dialog><q-dialog v-model="kegDialog" persistent><q-card style="width: 540px; max-width: 95vw;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">{{ kegForm.id ? 'Edit Agenda Kegiatan' : 'Buat Agenda Kegiatan RT' }}</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><q-form @submit.prevent="submitKeg" class="q-gutter-sm"><q-input v-model="kegForm.judul" outlined dense label="Nama Kegiatan *" :rules="[v=>!!v||'Wajib']" /><div class="row q-col-gutter-sm"><div class="col-6"><q-select v-model="kegForm.kategori" :options="['Kerja Bakti', 'Rapat RT', 'Sosial', 'Olahraga', 'Keagamaan', 'Sarana dan Lingkungan']" outlined dense label="Kategori" /></div><div class="col-6"><q-select v-model="kegForm.status" :options="['Akan Datang', 'Berlangsung', 'Selesai', 'Dibatalkan']" outlined dense label="Status" /></div><div class="col-4"><q-input v-model="kegForm.tanggal" type="date" outlined dense label="Tanggal *" :rules="[v=>!!v||'Wajib']" /></div><div class="col-4"><q-input v-model="kegForm.waktu_mulai" type="time" outlined dense label="Mulai" /></div><div class="col-4"><q-input v-model="kegForm.waktu_selesai" type="time" outlined dense label="Selesai" /></div><div class="col-8"><q-input v-model="kegForm.lokasi" outlined dense label="Lokasi" /></div><div class="col-4"><q-input v-model.number="kegForm.kuota" type="number" outlined dense label="Kuota (0=bebas)" /></div></div><q-input v-model="kegForm.penanggung_jawab" outlined dense label="Penanggung Jawab" /><q-input v-model="kegForm.deskripsi" type="textarea" rows="3" outlined dense label="Deskripsi Kegiatan" /><div class="text-caption text-indigo-9 bg-indigo-1 q-pa-xs q-px-sm rounded-borders"><q-icon name="info" size="14px" class="q-mr-xs" />
Agenda yang berstatus <strong>Selesai</strong> atau sudah <strong>melewati tanggal agenda</strong> akan otomatis dipindahkan ke menu <strong>Informasi &amp; Pengumuman RT</strong> agar pengurus dapat melampirkan foto-foto kegiatannya.
</div><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat label="Batal" v-close-popup /><q-btn type="submit" unelevated color="teal-8" label="Simpan Kegiatan" :loading="saving" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-model="aduDialog" persistent><q-card style="width: 540px; max-width: 95vw;"><q-card-section class="bg-deep-orange-7 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">Kirim Pengaduan / Aspirasi Warga</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><q-form @submit.prevent="submitAdu" class="q-gutter-sm"><div class="row q-col-gutter-sm"><div class="col-6"><q-select v-model="aduForm.kategori" :options="['Fasilitas', 'Keamanan', 'Kebersihan', 'Tetangga', 'Lainnya']" outlined dense label="Kategori" /></div><div class="col-6"><q-select v-model="aduForm.prioritas" :options="['Rendah', 'Sedang', 'Tinggi']" outlined dense label="Tingkat Prioritas" /></div></div><q-input v-model="aduForm.judul" outlined dense label="Judul Laporan *" :rules="[v=>!!v||'Wajib']" placeholder="Contoh: Saluran air Blok B mampet" /><q-input v-model="aduForm.deskripsi" type="textarea" rows="4" outlined dense label="Uraian Kejadian / Lokasi *" :rules="[v=>!!v||'Wajib']" /><q-file v-model="aduFile" outlined dense clearable accept=".jpg,.jpeg,.png,.webp" label="Foto Kondisi Lapangan (Opsional, otomatis dikompres < 1 MB)"><template #prepend><q-icon name="photo_camera" /></template></q-file><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat label="Batal" v-close-popup /><q-btn type="submit" unelevated color="deep-orange-7" label="Kirim Laporan" :loading="saving" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-model="respDialog" persistent><q-card style="width: 480px; max-width: 95vw;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">Tindak Lanjut Pengaduan</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><div class="text-weight-bold q-mb-sm">{{ respForm.judul }}</div><q-form @submit.prevent="submitRespond" class="q-gutter-sm"><q-select v-model="respForm.status" :options="['Baru', 'Diproses', 'Selesai', 'Ditolak']" outlined dense label="Status Penanganan" /><q-input v-model="respForm.tanggapan_rt" type="textarea" rows="4" outlined dense label="Tanggapan Resmi Pengurus RT *" :rules="[v=>!!v||'Wajib diisi']" /><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat label="Batal" v-close-popup /><q-btn type="submit" unelevated color="teal-8" label="Simpan Tanggapan" :loading="saving" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-model="prokerDialog" persistent :maximized="$q.screen.lt.sm" transition-show="slide-up" transition-hide="slide-down"><q-card
class="column no-wrap bg-white"
:style="$q.screen.lt.sm ? 'width: 100vw; max-width: 100vw; height: 100vh;' : 'width: 920px; max-width: 94vw; max-height: 92vh; border-radius: 14px;'"
><q-card-section class="bg-indigo-8 text-white col-auto" :class="$q.screen.lt.sm ? 'q-py-md q-px-md' : 'q-py-md q-px-lg'"><div class="row no-wrap items-start justify-between"><div class="col q-pr-sm"><div :class="$q.screen.lt.sm ? 'text-subtitle1' : 'text-h6'" class="text-weight-bold" style="line-height: 1.25;">
{{ prokerForm.id ? 'Edit Program Kerja Divisi' : 'Buat Program Kerja Divisi' }}
</div><div class="text-caption text-indigo-2 q-mt-xs" style="line-height: 1.3;">
Rencana kegiatan, tanggal pelaksanaan, estimasi kebutuhan anggaran, dan uraian program kerja
</div></div><div class="col-auto"><q-btn flat round dense icon="close" color="white" v-close-popup aria-label="Tutup" /></div></div></q-card-section><q-card-section class="col scroll" :class="$q.screen.lt.sm ? 'q-pa-md' : 'q-pa-xl'"><q-form ref="prokerFormRef" @submit="submitProker"><div class="row q-col-gutter-md"><div class="col-12"><div class="text-weight-bold text-indigo-9 text-uppercase row items-center q-gutter-xs" :class="$q.screen.lt.sm ? 'text-caption' : 'text-body2'" style="letter-spacing: 0.5px;"><q-icon name="assignment" :size="$q.screen.lt.sm ? '16px' : '19px'" /><span>Informasi Utama</span></div></div><div class="col-12"><q-select
v-if="prokerCanEditAll"
v-model="prokerForm.divisi_code"
:options="prokerDivisionOptions"
option-value="value" option-label="label"
emit-value map-options outlined :dense="$q.screen.lt.sm" hide-bottom-space
label="Divisi / Seksi Pengurus *"
:rules="[v => !!v || 'Pilih divisi']"
/><div v-else class="q-pa-sm q-px-md rounded-borders bg-teal-1 text-teal-10 row no-wrap items-center q-gutter-xs" :class="$q.screen.lt.sm ? 'text-caption' : 'text-body2'" style="border: 1px solid var(--siwarga-primary-border, #99f6e4);"><q-icon name="badge" size="20px" /><span>Divisi Anda: <strong>{{ prokerMyDivisiLabel }}</strong> (terkunci otomatis)</span></div></div><div class="col-12 col-sm-8"><q-input
v-model.trim="prokerForm.judul"
outlined :dense="$q.screen.lt.sm" hide-bottom-space
label="Nama Program Kerja *"
placeholder="Contoh: Pemeliharaan Lampu PJU / Pengajian Rutin Bulanan"
:rules="[v => !!v || 'Nama program kerja wajib diisi']"
/></div><div class="col-12 col-sm-4"><q-select
v-model="prokerForm.status"
:options="prokerFormStatusOptions"
outlined :dense="$q.screen.lt.sm" hide-bottom-space
label="Status Program"
/></div><div class="col-12 q-pt-md"><q-separator class="q-mb-sm" /><div class="text-weight-bold text-teal-9 text-uppercase row items-center q-gutter-xs" :class="$q.screen.lt.sm ? 'text-caption' : 'text-body2'" style="letter-spacing: 0.5px;"><q-icon name="event_note" :size="$q.screen.lt.sm ? '16px' : '19px'" /><span>Jadwal &amp; Estimasi Anggaran</span></div></div><div class="col-12 col-sm-5"><q-input
:model-value="prokerForm.tanggal_kegiatan ? formatDateID(prokerForm.tanggal_kegiatan) : ''"
readonly outlined :dense="$q.screen.lt.sm" hide-bottom-space
class="cursor-pointer proker-date-input"
input-class="cursor-pointer text-weight-medium"
label="Tanggal Kegiatan *"
placeholder="Ketuk untuk pilih tanggal"
:rules="[() => !!prokerForm.tanggal_kegiatan || 'Tanggal kegiatan wajib diisi']"
@click="openProkerDatePicker"
><template #append><q-icon name="event" color="indigo-8" class="cursor-pointer" /></template><q-popup-proxy ref="prokerDatePopupRef" no-parent-event cover transition-show="scale" transition-hide="scale"><q-date
v-model="prokerForm.tanggal_kegiatan"
mask="YYYY-MM-DD"
color="indigo-8"
today-btn
@update:model-value="closeProkerDatePicker"
><div class="row items-center justify-end"><q-btn v-close-popup label="Tutup" color="indigo-8" flat no-caps /></div></q-date></q-popup-proxy></q-input></div><div class="col-12 col-sm-7"><q-input
:model-value="formatRibuan(prokerForm.anggaran, true)"
@update:model-value="v => prokerForm.anggaran = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
outlined :dense="$q.screen.lt.sm"
prefix="Rp"
placeholder="0"
class="mono-num"
input-class="text-weight-bold"
inputmode="numeric"
label="Jumlah Anggaran Dibutuhkan *"
hint="Isi 0 jika kegiatan tanpa anggaran"
/></div><div class="col-12"><div class="text-caption text-weight-medium text-grey-8 q-mb-xs">
Rincian Anggaran (Opsional) — dukung format tebal, daftar poin, dan nomor
</div><q-editor
v-model="prokerForm.rincian_anggaran"
flat
class="proker-editor"
:min-height="$q.screen.lt.sm ? '5.5rem' : '7rem'"
placeholder="Contoh: Lampu PJU 5 unit Rp 600.000, kabel Rp 150.000, konsumsi Rp 250.000..."
:toolbar="prokerBudgetToolbar"
/></div><div class="col-12 q-pt-md"><q-separator class="q-mb-sm" /><div class="text-weight-bold text-grey-8 text-uppercase row items-center q-gutter-xs" :class="$q.screen.lt.sm ? 'text-caption' : 'text-body2'" style="letter-spacing: 0.5px;"><q-icon name="place" :size="$q.screen.lt.sm ? '16px' : '19px'" /><span>Detail Pelaksanaan</span></div></div><div class="col-12 col-sm-6"><q-input
v-model.trim="prokerForm.lokasi"
outlined :dense="$q.screen.lt.sm" hide-bottom-space
label="Lokasi Kegiatan (Opsional)"
placeholder="Contoh: Balai Warga / Area Blok B"
/></div><div class="col-12 col-sm-6"><q-input
v-model.trim="prokerForm.penanggung_jawab"
outlined :dense="$q.screen.lt.sm" hide-bottom-space
label="Penanggung Jawab / PIC"
placeholder="Nama koordinator kegiatan"
/></div><div class="col-12"><div class="text-caption text-weight-medium text-grey-8 q-mb-xs">
Deskripsi / Target Program Kerja — editor teks kaya (WYSIWYG)
</div><q-editor
v-model="prokerForm.deskripsi"
flat
class="proker-editor"
:min-height="$q.screen.lt.sm ? '8.5rem' : '12.5rem'"
placeholder="Uraikan tujuan, sasaran warga, susunan acara, dan target hasil yang diharapkan..."
:toolbar="prokerDescToolbar"
/></div><div v-if="prokerCanEditAll" class="col-12 q-pt-md"><q-separator class="q-mb-sm" /><q-input
v-model.trim="prokerForm.catatan_ketua_rt"
outlined :dense="$q.screen.lt.sm"
type="textarea" :rows="$q.screen.lt.sm ? 2 : 3" autogrow
label="Catatan / Arahan Ketua RT"
hint="Khusus diisi oleh Ketua RT"
placeholder="Contoh: Disetujui, koordinasikan pencairan dana dengan Bendahara."
/></div></div></q-form></q-card-section><q-separator /><q-card-actions class="col-auto bg-grey-1" :class="$q.screen.lt.sm ? 'q-px-md q-py-sm' : 'q-px-lg q-py-md'"><div class="row full-width q-col-gutter-sm items-center justify-end"><div class="col-4 col-sm-auto"><q-btn
outline no-caps color="grey-7" label="Batal"
class="full-width bg-white"
:padding="$q.screen.lt.sm ? '10px 12px' : '9px 22px'"
v-close-popup
/></div><div class="col-8 col-sm-auto"><q-btn
unelevated no-caps color="indigo-8" icon="save" label="Simpan Program Kerja"
class="full-width"
:padding="$q.screen.lt.sm ? '10px 14px' : '9px 26px'"
:loading="saving"
@click="triggerSubmitProker"
/></div></div></q-card-actions></q-card></q-dialog><q-dialog v-model="prokerDetailDialog" :maximized="$q.screen.lt.sm" transition-show="slide-up" transition-hide="slide-down"><q-card
class="column no-wrap bg-white"
:style="$q.screen.lt.sm ? 'width: 100vw; max-width: 100vw; height: 100vh;' : 'width: 780px; max-width: 94vw; max-height: 90vh; border-radius: 14px;'"
><q-card-section class="bg-indigo-8 text-white col-auto" :class="$q.screen.lt.sm ? 'q-py-md q-px-md' : 'q-py-md q-px-lg'"><div class="row no-wrap items-start justify-between"><div class="col q-pr-sm"><div class="row items-center q-gutter-xs q-mb-xs"><q-badge :color="getDivisiColor(prokerDetailItem.divisi_code)" class="q-px-sm q-py-xs">{{ prokerDetailItem.divisi_label }}</q-badge><q-badge :color="prokerStatusColor(prokerDetailItem.status)" class="q-px-sm q-py-xs">{{ prokerDetailItem.status }}</q-badge></div><div :class="$q.screen.lt.sm ? 'text-subtitle1' : 'text-h6'" class="text-weight-bold" style="line-height: 1.3;">
{{ prokerDetailItem.judul }}
</div></div><div class="col-auto"><q-btn flat round dense icon="close" color="white" v-close-popup aria-label="Tutup" /></div></div></q-card-section><q-card-section class="col scroll" :class="$q.screen.lt.sm ? 'q-pa-md' : 'q-pa-lg'"><div class="row q-col-gutter-md q-mb-md"><div class="col-12 col-sm-6"><div class="q-pa-md rounded-borders bg-teal-1" style="border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div class="text-caption text-teal-9">Tanggal Pelaksanaan</div><div class="text-subtitle1 text-weight-bold text-teal-10 q-mt-xs row items-center q-gutter-xs"><q-icon name="event" size="20px" /><span>{{ formatDateID(prokerDetailItem.tanggal_kegiatan) }}</span></div></div></div><div class="col-12 col-sm-6"><div class="q-pa-md rounded-borders bg-indigo-1" style="border: 1px solid #c7d2fe;"><div class="text-caption text-indigo-9">Estimasi Kebutuhan Anggaran</div><div class="text-h6 text-weight-bolder text-indigo-10 mono-num q-mt-xs">
{{ formatRupiah(prokerDetailItem.anggaran) }}
</div></div></div></div><div v-if="prokerDetailItem.lokasi || prokerDetailItem.penanggung_jawab" class="row q-col-gutter-sm q-mb-md text-body2 text-grey-8"><div v-if="prokerDetailItem.lokasi" class="col-12 col-sm-6"><q-icon name="place" color="teal-8" size="18px" class="q-mr-xs" /><strong>Lokasi:</strong> {{ prokerDetailItem.lokasi }}
</div><div v-if="prokerDetailItem.penanggung_jawab" class="col-12 col-sm-6"><q-icon name="person" color="indigo-8" size="18px" class="q-mr-xs" /><strong>PIC:</strong> {{ prokerDetailItem.penanggung_jawab }}
</div></div><div v-if="prokerDetailItem.rincian_anggaran" class="q-mb-md"><div class="text-caption text-weight-bold text-teal-9 text-uppercase q-mb-xs">Rincian Anggaran</div><div class="q-pa-md rounded-borders bg-grey-1 text-body2 text-grey-9 proker-richtext" style="border: 1px solid #e2e8f0;" v-html="sanitizeProkerHtml(prokerDetailItem.rincian_anggaran)"></div></div><div v-if="prokerDetailItem.deskripsi" class="q-mb-md"><div class="text-caption text-weight-bold text-indigo-9 text-uppercase q-mb-xs">Deskripsi &amp; Target Program Kerja</div><div class="q-pa-md rounded-borders bg-grey-1 text-body2 text-grey-9 proker-richtext" style="border: 1px solid #e2e8f0;" v-html="sanitizeProkerHtml(prokerDetailItem.deskripsi)"></div></div><div v-if="prokerDetailItem.catatan_ketua_rt" class="q-pa-md rounded-borders bg-indigo-1 text-indigo-10 text-body2" style="border-left: 4px solid #3949ab;"><div class="text-caption text-weight-bold q-mb-xs"><q-icon name="comment" size="15px" class="q-mr-xs" />Arahan Ketua RT</div><div style="white-space: pre-line;">{{ prokerDetailItem.catatan_ketua_rt }}</div></div></q-card-section><q-separator /><q-card-actions class="col-auto bg-grey-1 q-px-lg q-py-sm justify-end q-gutter-sm"><q-btn outline no-caps color="grey-7" label="Tutup" class="bg-white q-px-md" v-close-popup /><q-btn v-if="canEditProker(prokerDetailItem)" unelevated no-caps color="indigo-8" icon="edit" label="Edit Program Kerja" class="q-px-md" @click="prokerDetailDialog = false; openProkerDialog(prokerDetailItem);" /></q-card-actions></q-card></q-dialog></div>
`,
setup(props, { emit }) {
const { ref, reactive, computed, onMounted, watch } = Vue;
const $q = Quasar.useQuasar();
const isAdmin = computed(() => SiwargaAPI.isAdminRole(props.user, props.settings));
const canRespond = computed(() => SiwargaAPI.isFinanceStaff(props.user, props.settings));
const canAccessProker = computed(() => {
if (!SiwargaAPI.isFeatureEnabled('program_kerja', props.settings)) return false;
const r = String((props.user && props.user.role) || '').trim().toLowerCase();
return Boolean(r && r !== 'warga' && r !== 'security' && r !== 'kebersihan');
});
const tab = ref(props.initialTab === 'proker' && canAccessProker.value ? 'proker' : 'kegiatan');
watch(() => props.initialTab, (val) => {
if (val === 'proker' && canAccessProker.value) {
tab.value = 'proker';
loadProker();
} else if (val === 'kegiatan' || val === 'pengaduan') {
tab.value = val;
}
});
const kegView = ref('upcoming');
const saving = ref(false);
const kegiatanList = ref([]);
const pengaduanList = ref([]);
const loadingProker = ref(false);
const exportingProkerExcel = ref(false);
const exportingProkerPdf = ref(false);
const prokerList = ref([]);
const prokerCanViewAll = ref(false);
const prokerCanEditAll = ref(false);
const prokerCanEditOwn = ref(true);
const prokerPendingCount = ref(0);
const prokerMyDivisiCode = ref('');
const prokerMyDivisiLabel = ref('');
const prokerDivisions = ref([]);
const prokerCanCreate = computed(() => prokerCanEditAll.value || prokerCanEditOwn.value);
function canEditProker(row) {
if (!row) return false;
if (prokerCanEditAll.value) return true;
if (!prokerCanEditOwn.value) return false;
if (row.can_edit !== undefined) return Boolean(row.can_edit);
const myCode = String(prokerMyDivisiCode.value || '').trim().toLowerCase();
const rowDiv = String(row.divisi_code || '').trim().toLowerCase();
return Boolean(myCode && rowDiv && myCode === rowDiv);
}
watch([() => props.user && ((props.user.id || '') + ':' + (props.user.role || '')), canAccessProker], () => {
if (canAccessProker.value) {
loadProker();
} else {
prokerList.value = [];
prokerCanViewAll.value = false;
prokerCanEditAll.value = false;
prokerCanEditOwn.value = false;
if (tab.value === 'proker') tab.value = 'kegiatan';
}
});
const prokerSearch = ref('');
const prokerFilterDivisi = ref('Semua');
const prokerFilterStatus = ref('Semua');
const prokerDialog = ref(false);
const prokerDetailDialog = ref(false);
const prokerDetailItem = ref({});
const prokerFormRef = ref(null);
const prokerDatePopupRef = ref(null);
const prokerBudgetToolbar = [
['bold', 'italic', 'underline'],
['unordered', 'ordered'],
['undo', 'redo', 'removeFormat']
];
const prokerDescToolbar = [
['bold', 'italic', 'underline', 'strike'],
['unordered', 'ordered', 'quote'],
['left', 'center', 'right', 'justify'],
['hr', 'undo', 'redo', 'removeFormat']
];
const prokerForm = reactive({
id: '', divisi_code: '', judul: '', tanggal_kegiatan: '', anggaran: 0,
rincian_anggaran: '', lokasi: '', penanggung_jawab: '', deskripsi: '',
status: 'Rencana', catatan_ketua_rt: ''
});
const kegDialog = ref(false);
const kegForm = reactive({});
const rsvpLoadingId = ref('');
const pesertaDialog = ref(false);
const pesertaTarget = ref({});
const galeriDialog = ref(false);
const galeriTarget = ref({});
const galeriCameraRef = ref(null);
const galeriMultiRef = ref(null);
const uploadingGaleri = ref(false);
const uploadGaleriProgressText = ref('');
const removingPhotoId = ref('');
const lightboxDialog = ref(false);
const lightboxPhoto = ref({});
const aduDialog = ref(false);
const aduFile = ref(null);
const aduForm = reactive({ kategori: 'Fasilitas', prioritas: 'Sedang', judul: '', deskripsi: '' });
const respDialog = ref(false);
const respForm = reactive({ id: '', judul: '', status: 'Diproses', tanggapan_rt: '' });
function getLocalTodayStr() {
const now = new Date();
return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
}
function isCompletedItem(k) {
if (!k) return false;
if (String(k.status || '') === 'Dibatalkan') return false;
if (String(k.status || '') === 'Selesai') return true;
const tgl = String(k.tanggal || '').trim().substring(0, 10);
return /^\d{4}-\d{2}-\d{2}$/.test(tgl) && tgl < getLocalTodayStr();
}
const upcomingKegiatanList = computed(() => kegiatanList.value.filter(k => !isCompletedItem(k)));
const completedKegiatanList = computed(() => kegiatanList.value.filter(k => isCompletedItem(k)));
const displayedKegiatanList = computed(() => kegView.value === 'completed' ? completedKegiatanList.value : upcomingKegiatanList.value);
function extractDriveId(url) {
const s = String(url || '');
const m1 = s.match(/\/d\/([a-zA-Z0-9_-]{15,})/);
if (m1) return m1[1];
const m2 = s.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
if (m2) return m2[1];
return '';
}
function getPhotoPreviewUrl(foto) {
if (!foto) return '';
const raw = String(foto.preview_url || foto.url || '');
if (!raw) return '';
if (raw.startsWith('data:image/') || raw.indexOf('drive.google.com/thumbnail') !== -1) return raw;
const fid = foto.id && String(foto.id).indexOf('FOTO-') !== 0 ? String(foto.id) : extractDriveId(raw);
if (fid) return 'https://drive.google.com/thumbnail?id=' + fid + '&sz=w1200';
return raw;
}
function aduanStatusColor(st) {
if (st === 'Selesai') return 'positive';
if (st === 'Diproses') return 'info';
if (st === 'Ditolak') return 'negative';
return 'deep-orange-7';
}
function hasJoined(k) {
const key = props.user.kk_id || props.user.id;
return (k.peserta || []).some(p => String(p.kk_id) === String(key));
}
async function loadData() {
try {
const [keg, adu] = await Promise.all([
SiwargaAPI.call('getKegiatanList'),
SiwargaAPI.call('getPengaduanList')
]);
kegiatanList.value = keg || [];
pengaduanList.value = adu || [];
if (galeriDialog.value && galeriTarget.value && galeriTarget.value.id) {
const updated = kegiatanList.value.find(x => String(x.id) === String(galeriTarget.value.id));
if (updated) galeriTarget.value = updated;
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
}
function openKegDialog(row) {
const localToday = getLocalTodayStr();
Object.assign(kegForm, row ? Object.assign({}, row) : {
id: '', judul: '', kategori: 'Kerja Bakti', tanggal: localToday,
waktu_mulai: '07:30', waktu_selesai: '10:30', lokasi: '', deskripsi: '', penanggung_jawab: 'Pengurus RT', kuota: 40, status: 'Akan Datang'
});
kegDialog.value = true;
}
async function submitKeg() {
saving.value = true;
try {
const res = await SiwargaAPI.call('saveKegiatan', Object.assign({}, kegForm));
const moved = Boolean(res && res.auto_moved_to_info);
$q.notify({
type: 'positive',
timeout: moved ? 6000 : 3000,
message: moved
? 'Agenda kegiatan selesai & otomatis dipindahkan ke menu Informasi & Pengumuman RT! Anda dapat langsung menambahkan foto dokumentasinya.'
: 'Agenda kegiatan disimpan.'
});
kegDialog.value = false;
if (moved) kegView.value = 'completed';
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
function markKegiatanSelesai(k) {
$q.dialog({
title: 'Tandai Agenda Terlaksana?',
message: 'Kegiatan "' + k.judul + '" akan ditandai Selesai dan otomatis dipindahkan ke menu Informasi & Pengumuman RT agar foto dokumentasi bisa diunggah.',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Ya, Pindahkan ke Pengumuman', color: 'teal-8', unelevated: true }
}).onOk(async () => {
try {
await SiwargaAPI.call('saveKegiatan', Object.assign({}, k, { status: 'Selesai' }));
$q.notify({
type: 'positive',
timeout: 5500,
message: '"' + k.judul + '" dipindahkan ke Informasi & Pengumuman RT. Silakan unggah foto kegiatannya!'
});
kegView.value = 'completed';
await loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
});
}
function openGaleriDialog(k) {
galeriTarget.value = k || {};
galeriDialog.value = true;
}
function triggerGaleriCamera() {
if (galeriCameraRef.value) {
galeriCameraRef.value.value = '';
galeriCameraRef.value.click();
}
}
function triggerGaleriMulti() {
if (galeriMultiRef.value) {
galeriMultiRef.value.value = '';
galeriMultiRef.value.click();
}
}
async function onPickGaleriFiles(evt) {
const files = evt && evt.target && evt.target.files ? Array.from(evt.target.files) : [];
if (!files.length || !galeriTarget.value || !galeriTarget.value.id) return;
const maxBatch = Math.min(files.length, 10);
if (files.length > 10) {
$q.notify({ type: 'warning', message: 'Maksimal 10 foto per unggahan. 10 foto pertama akan diproses.' });
}
uploadingGaleri.value = true;
let successCount = 0;
try {
for (let i = 0; i < maxBatch; i++) {
const f = files[i];
uploadGaleriProgressText.value = 'Mengompres & mengunggah foto ' + (i + 1) + ' dari ' + maxBatch + '...';
const payloadFile = await SiwargaAPI.readFileAsPayload(f, { maxBytes: 950 * 1024, maxDim: 1600 });
const res = await SiwargaAPI.call('addGaleriFoto', {
target_type: 'kegiatan',
target_id: galeriTarget.value.id,
filePayload: payloadFile
});
if (res && Array.isArray(res.galeri_foto)) {
galeriTarget.value.galeri_foto = res.galeri_foto;
}
if (res && res.pengumuman_id) {
galeriTarget.value.pengumuman_id = res.pengumuman_id;
}
successCount++;
}
$q.notify({
type: 'positive',
message: successCount + ' foto kegiatan berhasil diunggah & otomatis tersinkron ke Informasi/Pengumuman!'
});
await loadData();
} catch (err) {
$q.notify({
type: 'negative',
message: (successCount > 0 ? (successCount + ' foto tersimpan, namun berhenti karena: ') : '') + (err.message || 'Gagal mengunggah foto.')
});
await loadData();
} finally {
uploadingGaleri.value = false;
uploadGaleriProgressText.value = '';
}
}
function removeGaleriPhoto(foto) {
if (!foto || !galeriTarget.value || !galeriTarget.value.id) return;
$q.dialog({
title: 'Hapus Foto Kegiatan?',
message: 'Foto "' + (foto.nama || 'Dokumentasi') + '" akan dihapus dari galeri kegiatan & pengumuman.',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Hapus', color: 'negative', unelevated: true }
}).onOk(async () => {
const key = foto.id || foto.url;
removingPhotoId.value = key;
try {
const res = await SiwargaAPI.call('removeGaleriFoto', {
target_type: 'kegiatan',
target_id: galeriTarget.value.id,
photo_id: foto.id || '',
photo_url: foto.url || ''
});
if (res && Array.isArray(res.galeri_foto)) {
galeriTarget.value.galeri_foto = res.galeri_foto;
}
$q.notify({ type: 'info', message: 'Foto kegiatan dihapus.' });
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
removingPhotoId.value = '';
}
});
}
function openPhotoLightbox(foto) {
lightboxPhoto.value = foto || {};
lightboxDialog.value = true;
}
function openPesertaDialog(k) {
pesertaTarget.value = k || {};
pesertaDialog.value = true;
}
async function toggleRsvp(k) {
rsvpLoadingId.value = k.id;
try {
const res = await SiwargaAPI.call('toggleRsvpKegiatan', { id: k.id });
k.peserta = res.peserta;
const em = res && res.emailResult;
let emailNote = '';
if (em) {
if (em.resident && em.resident.sent && em.admin && em.admin.sent) {
emailNote = ' Notifikasi email terkirim ke Anda & Pengurus RT.';
} else if (em.resident && em.resident.sent) {
emailNote = ' Notifikasi email terkirim ke ' + em.resident.to + '.';
} else if (em.admin && em.admin.sent) {
emailNote = ' Notifikasi email terkirim ke Pengurus RT.';
}
}
$q.notify({
type: 'positive',
message: (res.joined ? 'Kehadiran Anda tercatat!' : 'Konfirmasi kehadiran dibatalkan.') + emailNote
});
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
rsvpLoadingId.value = '';
}
}
function deleteKeg(k) {
$q.dialog({ title: 'Hapus Kegiatan?', message: k.judul, cancel: true }).onOk(async () => {
try {
await SiwargaAPI.call('deleteKegiatan', { id: k.id });
loadData();
} catch (err) { $q.notify({ type: 'negative', message: err.message }); }
});
}
function openAduDialog() {
aduFile.value = null;
Object.assign(aduForm, { kategori: 'Fasilitas', prioritas: 'Sedang', judul: '', deskripsi: '' });
aduDialog.value = true;
}
async function submitAdu() {
saving.value = true;
try {
const payload = Object.assign({}, aduForm);
if (aduFile.value) {
payload.filePayload = await SiwargaAPI.readFileAsPayload(aduFile.value, { maxBytes: 950 * 1024, maxDim: 1600 });
}
await SiwargaAPI.call('createPengaduan', payload);
$q.notify({ type: 'positive', message: 'Pengaduan berhasil dikirim ke pengurus RT.' });
aduDialog.value = false;
tab.value = 'pengaduan';
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
function openRespondDialog(p) {
Object.assign(respForm, { id: p.id, judul: p.judul, status: p.status === 'Baru' ? 'Diproses' : p.status, tanggapan_rt: p.tanggapan_rt || '' });
respDialog.value = true;
}
async function submitRespond() {
saving.value = true;
try {
await SiwargaAPI.call('respondPengaduan', Object.assign({}, respForm));
$q.notify({ type: 'positive', message: 'Tanggapan pengaduan berhasil disimpan.' });
respDialog.value = false;
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
function deleteAdu(p) {
$q.dialog({ title: 'Hapus Pengaduan?', message: p.judul, cancel: true }).onOk(async () => {
try {
await SiwargaAPI.call('deletePengaduan', { id: p.id });
loadData();
} catch (err) { $q.notify({ type: 'negative', message: err.message }); }
});
}
async function loadProker() {
if (!canAccessProker.value) return;
loadingProker.value = true;
try {
const res = await SiwargaAPI.call('getProgramKerjaList');
prokerList.value = (res && res.list) || [];
prokerCanViewAll.value = Boolean(res && res.can_view_all);
prokerCanEditAll.value = Boolean(res && res.can_edit_all);
prokerCanEditOwn.value = (res && res.can_edit_own !== undefined) ? Boolean(res.can_edit_own) : true;
prokerMyDivisiCode.value = (res && res.my_divisi_code) || String((props.user && props.user.role) || '').toLowerCase();
prokerMyDivisiLabel.value = (res && res.my_divisi_label) || (props.user && props.user.role_label) || prokerMyDivisiCode.value;
prokerDivisions.value = (res && res.divisions) || [];
const pend = (res && typeof res.pending_count === 'number')
? res.pending_count
: prokerList.value.filter(p => String(p.status || '').trim().toLowerCase() !== 'selesai' && (prokerCanEditAll.value || String(p.divisi_code || '').toLowerCase() === prokerMyDivisiCode.value)).length;
prokerPendingCount.value = pend;
emit('update-badges', { pendingProker: pend });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loadingProker.value = false;
}
}
const prokerColumns = computed(() => {
const cols = [];
if (prokerCanViewAll.value) {
cols.push({ name: 'divisi_label', label: 'Divisi', field: 'divisi_label', align: 'left', sortable: true });
}
cols.push(
{ name: 'judul', label: 'Program Kerja & Uraian', field: 'judul', align: 'left', sortable: true },
{ name: 'tanggal_kegiatan', label: 'Tgl. Kegiatan', field: 'tanggal_kegiatan', align: 'center', sortable: true },
{ name: 'anggaran', label: 'Anggaran Dibutuhkan', field: 'anggaran', align: 'right', sortable: true },
{ name: 'status', label: 'Status', field: 'status', align: 'center', sortable: true },
{ name: 'actions', label: 'Aksi', field: 'id', align: 'right' }
);
return cols;
});
const prokerDivisionOptions = computed(() =>
prokerDivisions.value
.filter(d => {
const c = String((d && d.code) || '').trim().toLowerCase();
return c && c !== 'admin' && c !== 'superadmin' && c !== 'warga';
})
.map(d => ({ value: d.code, label: d.label }))
);
const prokerFilterDivisiOptions = computed(() => [{ value: 'Semua', label: 'Semua Divisi' }].concat(prokerDivisionOptions.value));
const prokerFormStatusOptions = computed(() => {
if (prokerCanEditAll.value) return ['Rencana', 'Disetujui', 'Berjalan', 'Selesai', 'Ditunda'];
if (prokerForm.id && prokerForm.status === 'Disetujui') return ['Disetujui', 'Berjalan', 'Selesai', 'Ditunda'];
return ['Rencana', 'Berjalan', 'Selesai', 'Ditunda'];
});
function getDivisiColor(code) {
const found = prokerDivisions.value.find(d => d.code === String(code || '').toLowerCase());
return (found && found.color) || 'teal-8';
}
function prokerStatusColor(st) {
if (st === 'Disetujui') return 'positive';
if (st === 'Berjalan') return 'info';
if (st === 'Selesai') return 'indigo-8';
if (st === 'Ditunda') return 'grey-7';
return 'amber-9';
}
function prokerStatusHex(st) {
if (st === 'Disetujui') return '#16a34a';
if (st === 'Berjalan') return '#0284c7';
if (st === 'Selesai') return '#3730a3';
if (st === 'Ditunda') return '#64748b';
return '#d97706';
}
function stripProkerHtml(raw) {
const s = String(raw || '');
if (!s) return '';
if (s.indexOf('<') === -1) return s.trim();
try {
const doc = new DOMParser().parseFromString(s, 'text/html');
return String((doc.body && doc.body.textContent) || '').replace(/\s+/g, ' ').trim();
} catch (e) {
return s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}
}
function sanitizeProkerHtml(raw) {
const s = String(raw || '').trim();
if (!s) return '';
if (s.indexOf('<') === -1) {
const esc = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
return esc.replace(/\r?\n/g, '<br>');
}
const allowed = {
P: true, BR: true, B: true, STRONG: true, I: true, EM: true, U: true,
S: true, STRIKE: true, UL: true, OL: true, LI: true, DIV: true,
SPAN: true, BLOCKQUOTE: true, HR: true, H3: true, H4: true, H5: true, H6: true
};
try {
const doc = new DOMParser().parseFromString(s, 'text/html');
const walk = (node) => {
if (node.nodeType === 3) {
return String(node.nodeValue || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
if (node.nodeType !== 1) return '';
const tag = String(node.tagName || '').toUpperCase();
if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT' || tag === 'EMBED' || tag === 'SVG') return '';
let inner = '';
node.childNodes.forEach(ch => { inner += walk(ch); });
if (!allowed[tag]) return inner;
const lower = tag.toLowerCase();
if (lower === 'br' || lower === 'hr') return '<' + lower + '>';
let attr = '';
const align = node.style && node.style.textAlign ? String(node.style.textAlign).toLowerCase() : '';
if (align === 'left' || align === 'center' || align === 'right' || align === 'justify') {
attr = ' style="text-align:' + align + '"';
}
return '<' + lower + attr + '>' + inner + '</' + lower + '>';
};
let out = '';
if (doc.body) doc.body.childNodes.forEach(ch => { out += walk(ch); });
return out;
} catch (e) {
return stripProkerHtml(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
}
function openProkerDetail(row) {
prokerDetailItem.value = Object.assign({}, row || {});
prokerDetailDialog.value = true;
}
const filteredProkerList = computed(() => {
const q = String(prokerSearch.value || '').trim().toLowerCase();
return prokerList.value.filter(p => {
if (prokerCanViewAll.value && prokerFilterDivisi.value !== 'Semua' && p.divisi_code !== prokerFilterDivisi.value) return false;
if (prokerFilterStatus.value !== 'Semua' && p.status !== prokerFilterStatus.value) return false;
if (!q) return true;
return [
p.divisi_label, p.judul, stripProkerHtml(p.rincian_anggaran),
p.lokasi, p.penanggung_jawab, stripProkerHtml(p.deskripsi), p.catatan_ketua_rt
].some(v => String(v || '').toLowerCase().includes(q));
});
});
const prokerSummary = computed(() => {
let totalAnggaran = 0;
let approvedAnggaran = 0;
let rencana = 0;
let disetujui = 0;
let selesai = 0;
filteredProkerList.value.forEach(p => {
const ang = Number(p.anggaran || 0);
totalAnggaran += ang;
if (p.status === 'Disetujui' || p.status === 'Berjalan' || p.status === 'Selesai') approvedAnggaran += ang;
if (p.status === 'Rencana') rencana++;
if (p.status === 'Disetujui') disetujui++;
if (p.status === 'Selesai') selesai++;
});
return { count: filteredProkerList.value.length, totalAnggaran, approvedAnggaran, rencana, disetujui, selesai };
});
const prokerDivisionSummary = computed(() => {
const map = {};
prokerList.value.forEach(p => {
const code = p.divisi_code || 'lainnya';
if (!map[code]) {
map[code] = { code, label: p.divisi_label || code, color: getDivisiColor(code), count: 0, total: 0 };
}
map[code].count++;
map[code].total += Number(p.anggaran || 0);
});
return Object.values(map).sort((a, b) => b.total - a.total);
});
function openProkerDialog(row) {
if (row && !canEditProker(row)) {
$q.notify({ type: 'warning', message: 'Anda tidak memiliki hak akses untuk mengedit program kerja ini.' });
return;
}
if (!row && !prokerCanCreate.value) {
$q.notify({ type: 'warning', message: 'Hak akses tambah/edit Program Kerja untuk divisi Anda sedang dinonaktifkan.' });
return;
}
const validOpts = prokerDivisionOptions.value;
const defDiv = prokerCanEditAll.value
? ((prokerFilterDivisi.value !== 'Semua' && prokerFilterDivisi.value !== 'admin' ? prokerFilterDivisi.value : '') || (validOpts[0] && validOpts[0].value) || prokerMyDivisiCode.value)
: prokerMyDivisiCode.value;
const rowDiv = row ? String(row.divisi_code || '').trim().toLowerCase() : '';
Object.assign(prokerForm, row ? Object.assign({}, row, {
divisi_code: (rowDiv && rowDiv !== 'admin') ? rowDiv : defDiv,
anggaran: Number(row.anggaran || 0),
rincian_anggaran: sanitizeProkerHtml(row.rincian_anggaran || ''),
deskripsi: sanitizeProkerHtml(row.deskripsi || ''),
catatan_ketua_rt: String(row.catatan_ketua_rt || '')
}) : {
id: '',
divisi_code: defDiv,
judul: '',
tanggal_kegiatan: getLocalTodayStr(),
anggaran: 0,
rincian_anggaran: '',
lokasi: '',
penanggung_jawab: (props.user && props.user.nama) || '',
deskripsi: '',
status: 'Rencana',
catatan_ketua_rt: ''
});
prokerDialog.value = true;
}
function openProkerDatePicker() {
if (prokerDatePopupRef.value && typeof prokerDatePopupRef.value.show === 'function') {
prokerDatePopupRef.value.show();
}
}
function closeProkerDatePicker() {
if (prokerDatePopupRef.value && typeof prokerDatePopupRef.value.hide === 'function') {
prokerDatePopupRef.value.hide();
}
}
async function triggerSubmitProker() {
if (prokerFormRef.value && typeof prokerFormRef.value.validate === 'function') {
const ok = await prokerFormRef.value.validate();
if (!ok) {
$q.notify({ type: 'warning', message: 'Mohon lengkapi kolom wajib bertanda bintang (*).' });
return;
}
}
await submitProker();
}
async function submitProker() {
if (saving.value) return;
saving.value = true;
try {
await SiwargaAPI.call('saveProgramKerja', {
id: prokerForm.id || '',
divisi_code: prokerForm.divisi_code || '',
judul: String(prokerForm.judul || '').trim(),
tanggal_kegiatan: String(prokerForm.tanggal_kegiatan || '').trim().substring(0, 10),
anggaran: Number(prokerForm.anggaran || 0),
rincian_anggaran: String(prokerForm.rincian_anggaran || ''),
lokasi: String(prokerForm.lokasi || '').trim(),
penanggung_jawab: String(prokerForm.penanggung_jawab || '').trim(),
deskripsi: String(prokerForm.deskripsi || ''),
status: prokerForm.status || 'Rencana',
catatan_ketua_rt: String(prokerForm.catatan_ketua_rt || '').trim()
});
$q.notify({ type: 'positive', message: 'Program kerja berhasil disimpan.' });
prokerDialog.value = false;
loadProker();
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) ? err.message : 'Gagal menyimpan program kerja.' });
} finally {
saving.value = false;
}
}
function deleteProker(p) {
$q.dialog({
title: 'Hapus Program Kerja?',
message: 'Hapus program kerja "' + p.judul + '" (' + p.divisi_label + ')?',
cancel: true,
ok: { label: 'Hapus', color: 'negative', unelevated: true }
}).onOk(async () => {
try {
await SiwargaAPI.call('deleteProgramKerja', { id: p.id });
$q.notify({ type: 'positive', message: 'Program kerja dihapus.' });
loadProker();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
});
}
function loadExternalScript(src) {
return new Promise((resolve, reject) => {
const existing = document.querySelector('script[src="' + src + '"]');
if (existing) {
if (existing.dataset.loaded === '1') return resolve();
existing.addEventListener('load', () => resolve(), { once: true });
existing.addEventListener('error', () => reject(new Error('Gagal memuat ' + src)), { once: true });
return;
}
const s = document.createElement('script');
s.src = src;
if (window.SIWARGA_SRI && window.SIWARGA_SRI[src]) {
s.integrity = window.SIWARGA_SRI[src];
s.crossOrigin = 'anonymous';
}
s.async = true;
s.onload = () => { s.dataset.loaded = '1'; resolve(); };
s.onerror = () => reject(new Error('Gagal memuat library ' + src));
document.head.appendChild(s);
});
}
async function ensureXlsxLib() {
if (window.XLSX && window.XLSX.utils && window.XLSX.writeFile) return window.XLSX;
const urls = [
'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
'https://unpkg.com/xlsx@0.18.5/dist/xlsx.full.min.js'
];
for (let i = 0; i < urls.length; i++) {
try {
await loadExternalScript(urls[i]);
if (window.XLSX && window.XLSX.utils && window.XLSX.writeFile) return window.XLSX;
} catch (e) {}
}
return null;
}
async function ensureJsPdfAutoTable() {
if (!(window.jspdf && window.jspdf.jsPDF)) {
await loadExternalScript('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
}
if (!(window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API && window.jspdf.jsPDF.API.autoTable)) {
await loadExternalScript('https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js');
}
if (!(window.jspdf && window.jspdf.jsPDF)) {
throw new Error('Library PDF (jsPDF) gagal dimuat. Pastikan koneksi internet aktif.');
}
return window.jspdf.jsPDF;
}
function htmlToExportText(raw) {
const s = String(raw || '').trim();
if (!s) return '';
if (s.indexOf('<') === -1) return s;
let formatted = s
.replace(/<\s*br\s*\/?>/gi, '\n')
.replace(/<\s*\/\s*(p|div|h3|h4|h5|h6|blockquote)\s*>/gi, '\n')
.replace(/<\s*li[^>]*>/gi, '- ')
.replace(/<\s*\/\s*li\s*>/gi, '\n');
try {
const doc = new DOMParser().parseFromString(formatted, 'text/html');
return String((doc.body && doc.body.textContent) || '')
.replace(/\r/g, '')
.replace(/[ \t]+\n/g, '\n')
.replace(/\n{3,}/g, '\n\n')
.trim();
} catch (e) {
return formatted.replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim();
}
}
function getProkerFilterSummaryText() {
const divLabel = prokerCanViewAll.value
? (prokerFilterDivisi.value === 'Semua'
? 'Semua Divisi'
: ((prokerDivisionOptions.value.find(d => d.value === prokerFilterDivisi.value) || {}).label || prokerFilterDivisi.value))
: (prokerMyDivisiLabel.value || 'Divisi Saya');
const stLabel = prokerFilterStatus.value === 'Semua' ? 'Semua Status' : prokerFilterStatus.value;
return 'Divisi: ' + divLabel + '  |  Status: ' + stLabel;
}
async function exportProkerExcel() {
if (!filteredProkerList.value.length) return;
exportingProkerExcel.value = true;
try {
const cfg = props.settings || {};
const namaRt = String(cfg.nama_rt || 'RT 009 / RW 004').trim();
const namaLingk = String(cfg.nama_lingkungan || 'Perumahan Griya Kedaung Asri').trim();
const today = getLocalTodayStr();
const fileBase = 'Program_Kerja_Divisi_SIWARGA_' + today;
const rows = filteredProkerList.value;
const totalAnggaran = prokerSummary.value.totalAnggaran;
const detailAoa = [
['REKAP PROGRAM KERJA & AJUAN ANGGARAN DIVISI'],
[namaRt + ' · ' + namaLingk + '  |  Dicetak: ' + SiwargaAPI.formatDateID(today) + '  |  ' + getProkerFilterSummaryText()],
[],
['No', 'Divisi', 'Nama Program Kerja', 'Tanggal Kegiatan', 'Anggaran (Rp)', 'Rincian Anggaran', 'Lokasi', 'Penanggung Jawab / PIC', 'Status', 'Deskripsi / Target', 'Arahan Ketua RT']
];
rows.forEach((p, idx) => {
detailAoa.push([
idx + 1,
p.divisi_label || p.divisi_code || '-',
p.judul || '-',
SiwargaAPI.formatDateID(p.tanggal_kegiatan),
Number(p.anggaran || 0),
htmlToExportText(p.rincian_anggaran),
p.lokasi || '',
p.penanggung_jawab || '',
p.status || 'Rencana',
htmlToExportText(p.deskripsi),
p.catatan_ketua_rt || ''
]);
});
detailAoa.push(['', '', 'TOTAL ANGGARAN DIBUTUHKAN (' + rows.length + ' Program)', '', totalAnggaran, '', '', '', '', '', '']);
const XLSX = await ensureXlsxLib();
if (XLSX) {
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.aoa_to_sheet(detailAoa);
ws['!cols'] = [
{ wch: 5 }, { wch: 24 }, { wch: 32 }, { wch: 15 }, { wch: 17 },
{ wch: 34 }, { wch: 20 }, { wch: 20 }, { wch: 13 }, { wch: 40 }, { wch: 28 }
];
ws['!merges'] = [
{ s: { r: 0, c: 0 }, e: { r: 0, c: 10 } },
{ s: { r: 1, c: 0 }, e: { r: 1, c: 10 } }
];
for (let r = 4; r <= 4 + rows.length; r++) {
const addr = XLSX.utils.encode_cell({ r, c: 4 });
if (ws[addr] && typeof ws[addr].v === 'number') {
ws[addr].t = 'n';
ws[addr].z = '#,##0';
}
}
XLSX.utils.book_append_sheet(wb, ws, 'Program Kerja');
if (prokerCanViewAll.value && prokerDivisionSummary.value.length) {
const rekapAoa = [
['REKAP ANGGARAN PROGRAM KERJA PER DIVISI'],
[namaRt + ' · ' + namaLingk + '  |  Dicetak: ' + SiwargaAPI.formatDateID(today)],
[],
['No', 'Divisi / Seksi', 'Jumlah Program', 'Total Anggaran (Rp)']
];
let grandCount = 0;
let grandTotal = 0;
prokerDivisionSummary.value.forEach((ds, i) => {
grandCount += Number(ds.count || 0);
grandTotal += Number(ds.total || 0);
rekapAoa.push([i + 1, ds.label, Number(ds.count || 0), Number(ds.total || 0)]);
});
rekapAoa.push(['', 'TOTAL SELURUH DIVISI', grandCount, grandTotal]);
const ws2 = XLSX.utils.aoa_to_sheet(rekapAoa);
ws2['!cols'] = [{ wch: 5 }, { wch: 30 }, { wch: 16 }, { wch: 20 }];
ws2['!merges'] = [
{ s: { r: 0, c: 0 }, e: { r: 0, c: 3 } },
{ s: { r: 1, c: 0 }, e: { r: 1, c: 3 } }
];
for (let r = 4; r <= 4 + prokerDivisionSummary.value.length; r++) {
const addr = XLSX.utils.encode_cell({ r, c: 3 });
if (ws2[addr] && typeof ws2[addr].v === 'number') {
ws2[addr].t = 'n';
ws2[addr].z = '#,##0';
}
}
XLSX.utils.book_append_sheet(wb, ws2, 'Rekap Per Divisi');
}
XLSX.writeFile(wb, fileBase + '.xlsx');
$q.notify({ type: 'positive', message: 'File Excel "' + fileBase + '.xlsx" berhasil diunduh!' });
return;
}
const escHtml = v => String(v === undefined || v === null ? '' : v)
.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
let html = '<html><head><meta charset="utf-8"></head><body><table border="1">';
detailAoa.forEach((row, idx) => {
html += '<tr>' + row.map(c => (idx === 3 ? '<th style="background:#e0e7ff;font-weight:bold;">' + escHtml(c) + '</th>' : '<td>' + escHtml(c) + '</td>')).join('') + '</tr>';
});
html += '</table></body></html>';
const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = fileBase + '.xls';
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(url), 1000);
$q.notify({ type: 'positive', message: 'File Excel "' + fileBase + '.xls" berhasil diunduh!' });
} catch (err) {
$q.notify({ type: 'negative', message: 'Gagal export Excel: ' + ((err && err.message) || err) });
} finally {
exportingProkerExcel.value = false;
}
}
async function exportProkerPdf() {
if (!filteredProkerList.value.length) return;
exportingProkerPdf.value = true;
try {
const jsPDF = await ensureJsPdfAutoTable();
const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
const pageW = doc.internal.pageSize.getWidth();
const pageH = doc.internal.pageSize.getHeight();
const cfg = props.settings || {};
const namaRt = String(cfg.nama_rt || 'RT 009 / RW 004').trim();
const namaLingk = String(cfg.nama_lingkungan || 'Perumahan Griya Kedaung Asri').trim();
const today = getLocalTodayStr();
const rows = filteredProkerList.value;
const sum = prokerSummary.value;
doc.setFillColor(40, 53, 147);
doc.rect(0, 0, pageW, 24, 'F');
doc.setTextColor(255, 255, 255);
doc.setFont('helvetica', 'bold');
doc.setFontSize(13.5);
doc.text('REKAP PROGRAM KERJA & AJUAN ANGGARAN DIVISI', 12, 10.5);
doc.setFont('helvetica', 'normal');
doc.setFontSize(8.8);
doc.text('SIWARGA GKA · ' + namaRt + ' · ' + namaLingk, 12, 16);
doc.text(getProkerFilterSummaryText() + '  |  Dicetak: ' + SiwargaAPI.formatDateID(today), 12, 20.8);
const boxY = 28;
const boxH = 14.5;
const gap = 4;
const boxW = (pageW - 24 - gap * 3) / 4;
const kpis = [
{ title: 'Total Program', val: String(sum.count) + ' Program', sub: sum.disetujui + ' Disetujui · ' + sum.selesai + ' Selesai', bg: [248, 250, 252], bd: [203, 213, 225], tc: [30, 41, 59] },
{ title: 'Total Anggaran Dibutuhkan', val: SiwargaAPI.formatRupiah(sum.totalAnggaran), sub: 'Sesuai filter tampilan', bg: [240, 253, 250], bd: [153, 246, 228], tc: [17, 94, 89] },
{ title: 'Disetujui / Berjalan / Selesai', val: SiwargaAPI.formatRupiah(sum.approvedAnggaran), sub: 'Realisasi & disetujui', bg: [240, 253, 244], bd: [187, 247, 208], tc: [22, 101, 52] },
{ title: 'Masih Rencana', val: String(sum.rencana) + ' Program', sub: 'Menunggu arahan', bg: [255, 251, 235], bd: [253, 230, 138], tc: [146, 64, 14] }
];
kpis.forEach((k, idx) => {
const x = 12 + idx * (boxW + gap);
doc.setFillColor(k.bg[0], k.bg[1], k.bg[2]);
doc.setDrawColor(k.bd[0], k.bd[1], k.bd[2]);
doc.roundedRect(x, boxY, boxW, boxH, 2, 2, 'FD');
doc.setTextColor(100, 116, 139);
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.text(k.title, x + 3, boxY + 4.3);
doc.setTextColor(k.tc[0], k.tc[1], k.tc[2]);
doc.setFont('helvetica', 'bold');
doc.setFontSize(10.5);
doc.text(k.val, x + 3, boxY + 9.6);
doc.setFont('helvetica', 'normal');
doc.setFontSize(6.8);
doc.text(k.sub, x + 3, boxY + 13);
});
let cursorY = boxY + boxH + 5;
if (prokerCanViewAll.value && prokerFilterDivisi.value === 'Semua' && prokerDivisionSummary.value.length > 1) {
doc.setTextColor(40, 53, 147);
doc.setFont('helvetica', 'bold');
doc.setFontSize(9);
doc.text('Ringkasan Anggaran per Divisi', 12, cursorY + 2);
doc.autoTable({
startY: cursorY + 4,
margin: { left: 12, right: 12 },
head: [['No', 'Divisi / Seksi Pengurus', 'Jumlah Program', 'Total Anggaran']],
body: prokerDivisionSummary.value.map((ds, i) => [
i + 1,
ds.label,
ds.count + ' Program',
SiwargaAPI.formatRupiah(ds.total)
]),
foot: [['', 'TOTAL SELURUH DIVISI', prokerList.value.length + ' Program', SiwargaAPI.formatRupiah(prokerDivisionSummary.value.reduce((a, b) => a + Number(b.total || 0), 0))]],
theme: 'grid',
styles: { fontSize: 8, cellPadding: 2, textColor: [30, 41, 59] },
headStyles: { fillColor: [15, 118, 110], textColor: [255, 255, 255], fontStyle: 'bold' },
footStyles: { fillColor: [238, 242, 255], textColor: [30, 27, 75], fontStyle: 'bold' },
columnStyles: {
0: { halign: 'center', cellWidth: 12 },
2: { halign: 'center', cellWidth: 36 },
3: { halign: 'right', cellWidth: 46 }
}
});
cursorY = (doc.lastAutoTable && doc.lastAutoTable.finalY ? doc.lastAutoTable.finalY : cursorY) + 6;
}
doc.setTextColor(40, 53, 147);
doc.setFont('helvetica', 'bold');
doc.setFontSize(9.5);
doc.text('Daftar Program Kerja & Rincian Anggaran (' + rows.length + ' Program)', 12, cursorY + 2);
const bodyRows = rows.map((p, idx) => {
const descTxt = htmlToExportText(p.deskripsi);
const judulCell = descTxt ? (String(p.judul || '-') + '\n' + descTxt) : String(p.judul || '-');
const lokPic = [p.lokasi ? ('Lokasi: ' + p.lokasi) : '', p.penanggung_jawab ? ('PIC: ' + p.penanggung_jawab) : ''].filter(Boolean).join('\n') || '-';
return [
idx + 1,
p.divisi_label || '-',
judulCell,
SiwargaAPI.formatDateID(p.tanggal_kegiatan),
SiwargaAPI.formatRupiah(p.anggaran),
htmlToExportText(p.rincian_anggaran) || '-',
lokPic,
p.status || 'Rencana',
p.catatan_ketua_rt || '-'
];
});
doc.autoTable({
startY: cursorY + 4,
margin: { left: 12, right: 12, bottom: 14 },
head: [['No', 'Divisi', 'Program Kerja & Uraian', 'Tgl. Kegiatan', 'Anggaran', 'Rincian Anggaran', 'Lokasi & PIC', 'Status', 'Arahan Ketua RT']],
body: bodyRows,
foot: [['', '', 'TOTAL ANGGARAN DIBUTUHKAN (' + rows.length + ' Program)', '', SiwargaAPI.formatRupiah(sum.totalAnggaran), '', '', '', '']],
theme: 'grid',
styles: { fontSize: 7.5, cellPadding: 2.2, valign: 'top', overflow: 'linebreak', textColor: [30, 41, 59] },
headStyles: { fillColor: [40, 53, 147], textColor: [255, 255, 255], fontStyle: 'bold', valign: 'middle' },
footStyles: { fillColor: [238, 242, 255], textColor: [30, 27, 75], fontStyle: 'bold' },
alternateRowStyles: { fillColor: [248, 250, 252] },
columnStyles: {
0: { halign: 'center', cellWidth: 9 },
1: { cellWidth: 28 },
2: { cellWidth: 56 },
3: { halign: 'center', cellWidth: 22 },
4: { halign: 'right', cellWidth: 27, fontStyle: 'bold' },
5: { cellWidth: 46 },
6: { cellWidth: 34 },
7: { halign: 'center', cellWidth: 18 },
8: { cellWidth: 33 }
}
});
const totalPages = doc.internal.getNumberOfPages();
for (let i = 1; i <= totalPages; i++) {
doc.setPage(i);
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(100, 116, 139);
doc.text('SIWARGA GKA · ' + namaRt + ' · ' + namaLingk, 12, pageH - 6);
doc.text('Halaman ' + i + ' dari ' + totalPages, pageW - 12, pageH - 6, { align: 'right' });
}
const pdfName = 'Program_Kerja_Divisi_SIWARGA_' + today + '.pdf';
doc.save(pdfName);
$q.notify({ type: 'positive', message: 'File PDF "' + pdfName + '" berhasil diunduh!' });
} catch (err) {
$q.notify({ type: 'negative', message: 'Gagal export PDF: ' + ((err && err.message) || err) });
} finally {
exportingProkerPdf.value = false;
}
}
function printProker() {
window.print();
}
onMounted(() => {
loadData();
if (canAccessProker.value) loadProker();
});
return {
isAdmin, canRespond, canAccessProker, tab, kegView, saving, kegiatanList, pengaduanList,
loadingProker, exportingProkerExcel, exportingProkerPdf, prokerList, prokerPendingCount, prokerCanViewAll, prokerCanEditAll, prokerCanEditOwn, prokerCanCreate, canEditProker, prokerMyDivisiLabel, prokerDivisions,
prokerSearch, prokerFilterDivisi, prokerFilterStatus, prokerDialog, prokerDetailDialog, prokerDetailItem,
prokerFormRef, prokerDatePopupRef, prokerBudgetToolbar, prokerDescToolbar, prokerForm,
prokerColumns, prokerDivisionOptions, prokerFilterDivisiOptions, prokerFormStatusOptions,
filteredProkerList, prokerSummary, prokerDivisionSummary,
getDivisiColor, prokerStatusColor, prokerStatusHex, stripProkerHtml, sanitizeProkerHtml,
openProkerDetail, openProkerDialog, openProkerDatePicker, closeProkerDatePicker, triggerSubmitProker, submitProker, deleteProker, exportProkerExcel, exportProkerPdf, printProker,
upcomingKegiatanList, completedKegiatanList, displayedKegiatanList,
kegDialog, kegForm, rsvpLoadingId, pesertaDialog, pesertaTarget,
galeriDialog, galeriTarget, galeriCameraRef, galeriMultiRef, uploadingGaleri, uploadGaleriProgressText, removingPhotoId,
lightboxDialog, lightboxPhoto,
aduDialog, aduFile, aduForm, respDialog, respForm,
isCompletedItem, getPhotoPreviewUrl, aduanStatusColor, hasJoined,
openKegDialog, submitKeg, markKegiatanSelesai, openGaleriDialog, triggerGaleriCamera, triggerGaleriMulti, onPickGaleriFiles, removeGaleriPhoto, openPhotoLightbox,
openPesertaDialog, toggleRsvp, deleteKeg,
openAduDialog, submitAdu, openRespondDialog, submitRespond, deleteAdu,
formatRupiah: SiwargaAPI.formatRupiah, formatRibuan: SiwargaAPI.formatRibuan, parseRibuan: SiwargaAPI.parseRibuan, syncRibuanDom: SiwargaAPI.syncRibuanDom,
formatDateID: SiwargaAPI.formatDateID, formatDateTimeID: SiwargaAPI.formatDateTimeID
};
}
};