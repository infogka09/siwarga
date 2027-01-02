window.CompSurat = {
props: ['user', 'settings'],
emits: ['settings-updated'],
template: `
<div><div class="row items-center justify-between q-mb-md q-col-gutter-sm no-print"><div class="col-12 col-sm"><div class="text-subtitle1 text-sm-h6 text-weight-bold text-grey-9">Administrasi Surat Pengantar RT</div><div class="text-caption text-grey-6">Pengajuan surat RT dengan template dinamis resmi (KTP, KK, SKCK, Domisili, SKU, SKTM, Pindah, Izin Keramaian, dll.) &amp; PDF Drive</div></div><div class="col-12 col-sm-auto row q-gutter-xs" :class="$q.screen.lt.sm ? 'full-width' : ''"><q-btn
v-if="isAdmin"
outline no-caps color="indigo-8" icon="edit_document"
label="Kelola Template & Pejabat"
:class="$q.screen.lt.sm ? 'col' : ''"
@click="openTemplateManager"
/><q-btn
unelevated no-caps color="teal-8" icon="post_add"
label="Ajukan Surat Baru"
:class="$q.screen.lt.sm ? 'col' : ''"
@click="openCreateDialog"
/></div></div><q-card flat class="surface-card q-pa-sm q-pa-sm-md no-print"><div class="row q-col-gutter-sm q-mb-sm"><div class="col-12 col-sm-6"><q-input v-model="search" outlined dense clearable placeholder="Cari pemohon, jenis surat, nomor surat..."><template #prepend><q-icon name="search" /></template></q-input></div><div class="col-12 col-sm-4 gt-xs"><q-select v-model="filterStatus" :options="['Semua', 'Diajukan', 'Diproses', 'Disetujui', 'Ditolak']" outlined dense label="Status Surat" /></div></div><div v-if="$q.screen.lt.sm" class="row q-gutter-xs q-mb-md"><q-chip
v-for="st in ['Semua', 'Diajukan', 'Diproses', 'Disetujui', 'Ditolak']"
:key="'st-' + st"
clickable dense size="sm"
:outline="filterStatus !== st"
:color="filterStatus === st ? (st === 'Semua' ? 'teal-8' : statusColor(st)) : 'grey-5'"
:text-color="filterStatus === st ? 'white' : 'grey-8'"
@click="filterStatus = st"
>
{{ st }}
</q-chip></div><div v-if="$q.screen.lt.md"><div v-if="loading" class="text-center q-pa-lg"><q-spinner color="teal-8" size="32px" /><div class="text-caption text-grey-6 q-mt-sm">Memuat daftar pengajuan surat...</div></div><div v-else-if="!filteredSurat.length" class="text-center q-pa-lg text-grey-6"><q-icon name="description" size="42px" color="grey-4" /><div class="text-body2 q-mt-xs">Belum ada pengajuan surat pada filter ini.</div></div><div v-else class="q-gutter-sm"><div
v-for="row in filteredSurat.slice(0, mobileLimit)"
:key="row.id"
class="ipl-mobile-card"
:style="'border-left: 4px solid ' + statusBorderHex(row.status) + ';'"
><div class="row items-center justify-between no-wrap q-gutter-xs q-mb-xs"><div class="row items-center q-gutter-xs ellipsis"><q-badge color="teal-8" class="text-weight-bold">{{ row.no_rumah || '-' }}</q-badge><span class="text-subtitle2 text-weight-bold text-grey-9 ellipsis">{{ row.nama_pemohon }}</span></div><q-badge :color="statusColor(row.status)" class="q-px-sm q-py-xs">{{ row.status }}</q-badge></div><div class="row items-center q-gutter-xs q-mt-xs"><span class="text-body2 text-weight-bold text-teal-10">{{ row.jenis_surat }}</span><q-badge color="teal-1" text-color="teal-10" style="font-size: 10px;">
{{ getTemplateBadgeLabel(row) }}
</q-badge></div><div class="text-caption text-grey-7 q-mt-xs">
No: <strong class="mono-num text-grey-9">{{ row.nomor_surat || 'Menunggu nomor' }}</strong><span v-if="row.created_at"> · {{ formatDateID(row.created_at) }}</span></div><div class="q-pa-xs q-px-sm rounded-borders bg-grey-1 q-mt-xs text-caption text-grey-9" style="border: 1px solid #eef2f6; word-break: break-word;"><span class="text-grey-6">Keperluan:</span> <strong>{{ row.keperluan }}</strong><div v-for="ex in getExtraSummary(row)" :key="'ex-m-' + row.id + '-' + ex.label" class="text-grey-8"><span class="text-grey-6">{{ ex.label }}:</span> {{ ex.value }}
</div><div v-if="row.keterangan" class="text-grey-7 q-mt-xs">Ket: {{ row.keterangan }}</div><div v-if="row.catatan_admin" class="text-indigo-9 q-mt-xs"><q-icon name="comment" size="13px" class="q-mr-xs" />Pengurus: {{ row.catatan_admin }}
</div></div><div class="row items-center justify-between q-mt-sm q-pt-xs q-gutter-xs" style="border-top: 1px dashed #e2e8f0;"><div class="row items-center q-gutter-xs"><q-btn unelevated dense no-caps size="sm" color="teal-8" icon="visibility" label="Pratinjau / PDF" class="q-px-sm" @click="openPreview(row)" /><q-btn v-if="row.file_pdf_url" outline dense no-caps size="sm" color="red-7" icon="picture_as_pdf" label="PDF Drive" class="q-px-sm" @click="openSecureSuratPdf(row)" /></div><div v-if="isAdmin" class="row items-center q-gutter-xs"><q-btn outline dense no-caps size="sm" color="indigo-8" icon="rule" label="Proses" class="q-px-sm" @click="openProcessDialog(row)" /><q-btn flat dense round size="sm" icon="delete" color="negative" @click="deleteSurat(row)" /></div></div></div><div v-if="filteredSurat.length > mobileLimit" class="text-center q-pt-sm"><q-btn outline no-caps color="teal-8" size="sm" :label="'Tampilkan lebih banyak (' + (filteredSurat.length - mobileLimit) + ' lagi)'" @click="mobileLimit += 20" /></div></div></div><q-table v-else flat bordered wrap-cells :rows="filteredSurat" :columns="columns" row-key="id" :loading="loading" :pagination="{ rowsPerPage: 10 }"><template #body-cell-nomor_surat="props"><q-td :props="props" class="text-weight-medium">
{{ props.row.nomor_surat || 'Menunggu nomor' }}
</q-td></template><template #body-cell-jenis_surat="props"><q-td :props="props"><div class="text-weight-medium text-grey-9">{{ props.row.jenis_surat }}</div><q-badge color="teal-1" text-color="teal-10" style="font-size: 10px;">
{{ getTemplateBadgeLabel(props.row) }}
</q-badge></q-td></template><template #body-cell-keperluan="props"><q-td :props="props"><div>{{ props.row.keperluan }}</div><div v-for="ex in getExtraSummary(props.row)" :key="'ex-d-' + props.row.id + '-' + ex.label" class="text-caption text-grey-7">
{{ ex.label }}: <strong>{{ ex.value }}</strong></div></q-td></template><template #body-cell-status="props"><q-td :props="props"><q-badge :color="statusColor(props.row.status)">{{ props.row.status }}</q-badge></q-td></template><template #body-cell-actions="props"><q-td :props="props" class="q-gutter-xs no-wrap-cell"><q-btn flat dense round icon="print" color="teal-8" @click="openPreview(props.row)"><q-tooltip>Pratinjau / Download PDF / Cetak</q-tooltip></q-btn><q-btn v-if="props.row.file_pdf_url" flat dense round icon="picture_as_pdf" color="red-7" @click="openSecureSuratPdf(props.row)"><q-tooltip>Buka PDF Surat (Private)</q-tooltip></q-btn><q-btn v-if="isAdmin" flat dense round icon="rule" color="indigo-8" @click="openProcessDialog(props.row)"><q-tooltip>Proses / Setujui</q-tooltip></q-btn><q-btn v-if="isAdmin" flat dense round icon="delete" color="negative" @click="deleteSurat(props.row)" /></q-td></template></q-table></q-card><q-dialog v-model="createDialog" persistent><q-card style="width: 580px; max-width: 96vw; max-height: 92vh;" class="column no-wrap"><q-card-section class="bg-teal-8 text-white row items-center justify-between col-auto"><div><div class="text-subtitle1 text-weight-bold">Form Pengajuan Surat RT</div><div class="text-caption text-teal-2">Kolom isian otomatis menyesuaikan format surat yang dipilih</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="col scroll"><q-form @submit.prevent="submitCreate" class="q-gutter-sm"><q-select
v-model="form.warga_id"
:options="filteredWargaOptions"
option-value="value"
option-label="label"
emit-value
map-options
use-input
input-debounce="0"
@filter="filterWargaSelect"
outlined dense
label="Nama Warga Pemohon *"
:rules="[v=>!!v||'Pilih pemohon']"
/><q-select
v-model="form.template_id"
:options="activeTemplateOptions"
option-value="value"
option-label="label"
emit-value
map-options
outlined dense
label="Jenis Surat *"
:rules="[v=>!!v||'Pilih jenis surat']"
@update:model-value="onSelectTemplate"
><template #option="scope"><q-item v-bind="scope.itemProps"><q-item-section><q-item-label class="text-weight-medium">{{ scope.opt.label }}</q-item-label><q-item-label caption>{{ scope.opt.judul }}</q-item-label></q-item-section><q-item-section side v-if="scope.opt.extraCount"><q-badge color="indigo-1" text-color="indigo-9">+{{ scope.opt.extraCount }} isian</q-badge></q-item-section></q-item></template></q-select><div
v-if="selectedCreateTemplate && selectedCreateTemplate.custom_fields && selectedCreateTemplate.custom_fields.length"
class="q-pa-sm rounded-borders q-my-xs"
style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"
><div class="text-caption text-weight-bold text-teal-10 q-mb-xs row items-center q-gutter-xs"><q-icon name="assignment" size="16px" /><span>Rincian Khusus — {{ selectedCreateTemplate.nama }}</span></div><div class="q-gutter-xs"><q-input
v-for="cf in selectedCreateTemplate.custom_fields"
:key="'cf-' + selectedCreateTemplate.id + '-' + cf.key"
v-model="form.extra_data[cf.key]"
outlined dense bg-color="white"
:label="cf.label + (cf.required ? ' *' : ' (Opsional)')"
:placeholder="cf.placeholder || ''"
:rules="cf.required ? [v => !!(v && String(v).trim()) || (cf.label + ' wajib diisi')] : []"
/></div></div><q-input
v-model="form.keperluan"
outlined dense
:label="(selectedCreateTemplate?.keperluan_label || 'Maksud / Keperluan') + (selectedCreateTemplate?.keperluan_required !== false ? ' *' : ' (Opsional)')"
type="textarea" rows="2"
:rules="selectedCreateTemplate?.keperluan_required !== false ? [v=>!!(v && String(v).trim())||'Wajib diisi'] : []"
:placeholder="selectedCreateTemplate?.keperluan_placeholder || 'Tuliskan keperluan pengajuan surat'"
/><q-input v-model="form.keterangan" outlined dense label="Keterangan Tambahan (Opsional)" /><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat no-caps label="Batal" v-close-popup /><q-btn type="submit" unelevated no-caps color="teal-8" icon="send" label="Kirim Pengajuan" :loading="saving" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-model="processDialog" persistent><q-card style="width: 500px; max-width: 95vw;"><q-card-section class="bg-indigo-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">Verifikasi &amp; Persetujuan Surat</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><div class="q-mb-md bg-grey-1 q-pa-sm rounded-borders"><div class="text-weight-bold">{{ procForm.jenis_surat }}</div><div class="text-caption">Pemohon: {{ procForm.nama_pemohon }} (Rumah {{ procForm.no_rumah }})</div><div class="text-caption">Keperluan: {{ procForm.keperluan }}</div></div><div class="q-mb-sm q-pa-xs q-px-sm rounded-borders row items-center justify-between" style="background: #eef2ff; border: 1px solid #c7d2fe;"><div class="text-caption text-indigo-10"><div><strong>Kop &amp; Pejabat Aktif:</strong> {{ activeIdentitySummary.nama_rt }}</div><div>Ketua RT: <strong>{{ activeIdentitySummary.ketua_rt }}</strong> · Ketua RW: <strong>{{ activeIdentitySummary.ketua_rw }}</strong></div></div><q-btn flat dense no-caps size="sm" color="indigo-9" icon="edit" label="Ubah" @click="openTemplateManagerFromProcess" /></div><q-form @submit.prevent="submitProcess" class="q-gutter-sm"><q-select v-model="procForm.status" :options="['Diajukan', 'Diproses', 'Disetujui', 'Ditolak']" outlined dense label="Status Baru" /><q-input
v-if="procForm.status === 'Disetujui'"
v-model="procForm.nomor_surat"
outlined dense
label="Nomor Surat (Kosongkan agar terisi otomatis)"
:placeholder="procNomorPlaceholder"
/><q-input v-model="procForm.catatan_admin" outlined dense label="Catatan Pengurus RT" type="textarea" rows="2" /><div v-if="procForm.status === 'Disetujui'" class="column q-gutter-xs"><q-checkbox v-model="procForm.generate_pdf" dense label="Otomatis buat / perbarui file PDF resmi ke Google Drive" color="teal-8" /><q-checkbox v-if="procForm.generate_pdf" v-model="procForm.include_ttd" dense label="Sertakan TTD &amp; Stempel Ketua RT dari aplikasi pada PDF" color="indigo-8" /></div><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat label="Batal" v-close-popup /><q-btn type="submit" unelevated color="indigo-8" label="Simpan Keputusan" :loading="saving" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-model="previewDialog" maximized transition-show="slide-up" transition-hide="slide-down"><q-card class="bg-grey-2"><q-bar class="bg-teal-9 text-white no-print" style="min-height: 46px;"><div class="text-weight-bold ellipsis">Pratinjau — {{ previewItem.jenis_surat || previewRender.tpl.nama }}</div><q-space /><div class="row items-center q-gutter-xs gt-xs"><q-checkbox v-model="previewIncludeTtd" dark dense color="teal-3" label="TTD &amp; Stempel" class="q-mr-xs" /><q-btn dense unelevated no-caps color="indigo-7" icon="picture_as_pdf" label="Download PDF" :loading="exportingPdf" @click="downloadSuratPdf" class="q-px-sm" /><q-btn v-if="previewItem.file_pdf_url" dense flat no-caps icon="open_in_new" label="PDF Drive" @click="openSecureSuratPdf(previewItem)" /><q-btn dense flat no-caps icon="print" label="Cetak" @click="printSurat" /></div><q-btn dense flat icon="close" v-close-popup /></q-bar><div v-if="$q.screen.lt.sm" class="bg-white q-px-sm q-py-xs no-print" style="border-bottom: 1px solid #e2e8f0;"><div class="row items-center justify-between q-gutter-xs"><q-checkbox v-model="previewIncludeTtd" dense size="sm" color="teal-8" label="TTD &amp; Stempel" /><div class="row items-center q-gutter-xs"><q-btn dense unelevated no-caps size="sm" color="indigo-8" icon="picture_as_pdf" label="PDF" :loading="exportingPdf" class="q-px-sm" @click="downloadSuratPdf" /><q-btn v-if="previewItem.file_pdf_url" dense outline no-caps size="sm" color="red-7" icon="open_in_new" label="Drive" class="q-px-xs" @click="openSecureSuratPdf(previewItem)" /><q-btn dense outline no-caps size="sm" color="teal-8" icon="print" label="Cetak" class="q-px-sm" @click="printSurat" /></div></div></div><q-card-section class="row justify-center q-pa-sm q-pa-sm-md"><div
class="surat-paper"
style="width: 794px; max-width: 100%; font-family: 'Bookman Old Style', Georgia, 'Times New Roman', serif; color: #111; padding: 36px 44px; line-height: 1.52; font-size: 14px;"
><div style="border-bottom: 2px solid #111; padding-bottom: 10px; margin-bottom: 18px;"><div class="row items-center no-wrap"><div style="width: 82px; flex-shrink: 0;" class="text-left"><img :src="logoTangsel" alt="Logo Kota Tangerang Selatan" style="width: 72px; height: 70px; object-fit: contain;" /></div><div class="col text-center q-px-xs"><div style="font-size: 15.5px; font-weight: bold; line-height: 1.3; letter-spacing: 0.2px;">
RUKUN TETANGGA RT {{ previewRender.n.rt2 }} RUKUN WARGA RW {{ previewRender.n.rw2 }}
</div><div style="font-size: 14.5px; font-weight: bold; line-height: 1.3; letter-spacing: 0.2px;">
{{ previewRender.kop.kelKecUpper }}
</div><div style="font-size: 12px; line-height: 1.35;">Sekretariat: {{ previewRender.kop.sekretariat }}</div><div style="font-size: 12px; line-height: 1.35;">{{ previewRender.kop.kelKecClean }},</div><div style="font-size: 12px; line-height: 1.35;">{{ previewRender.kop.kotaWithProv }}&nbsp;&nbsp;Kode Pos: {{ previewRender.kop.kodePos }}</div></div><div style="width: 82px; flex-shrink: 0;" class="text-right"><siwarga-logo :src="logoRtSrc" :size="70" variant="color" /></div></div></div><div class="text-center" style="margin: 14px 0 20px;"><div style="font-size: 19px; font-weight: bold; text-decoration: underline; letter-spacing: 0.4px;">
{{ previewRender.judul }}
</div><div style="font-size: 14px; margin-top: 4px;">
No. {{ previewRender.nomorDisplay }}
</div></div><p
v-if="previewRender.pembuka"
:style="(previewRender.tpl.indent_pembuka ? 'text-indent: 40px;' : '') + ' text-align: justify; margin: 10px 0 12px;'"
>
{{ previewRender.pembuka }}
</p><table v-if="previewRender.bioRows.length" style="width: 100%; border-collapse: collapse; margin: 12px 0 16px; font-size: 14px;"><tr v-for="(r, idx) in previewRender.bioRows" :key="'bio-' + idx"><td style="width: 32%; padding: 4.5px 4px; vertical-align: top;">{{ r.label }}</td><td style="width: 4%; padding: 4.5px 4px; text-align: center; vertical-align: top;">:</td><td style="padding: 4.5px 4px; vertical-align: top;"><strong v-if="r.bold">{{ r.value }}</strong><span v-else>{{ r.value }}</span></td></tr></table><div
v-if="previewRender.sectionTitle"
:style="'margin: 14px 0 6px; text-align: justify;' + (previewRender.tpl.section_bold ? ' font-weight: bold;' : '')"
>
{{ previewRender.sectionTitle }}
</div><table v-if="previewRender.sectionRows.length" style="width: 100%; border-collapse: collapse; margin: 4px 0 16px; font-size: 14px;"><tr v-for="(r, idx) in previewRender.sectionRows" :key="'sec-' + idx"><td style="width: 32%; padding: 4.5px 4px; vertical-align: top;">{{ r.label }}</td><td style="width: 4%; padding: 4.5px 4px; text-align: center; vertical-align: top;">:</td><td style="padding: 4.5px 4px; vertical-align: top;"><strong v-if="r.bold">{{ r.value }}</strong><span v-else>{{ r.value }}</span><div v-if="r.sub" style="font-size: 12.5px; color: #334155; margin-top: 2px;">{{ r.sub }}</div></td></tr></table><p
v-if="previewRender.isiParagraf"
:style="(previewRender.tpl.indent_isi ? 'text-indent: 40px;' : '') + ' text-align: justify; margin: 12px 0;'"
>
{{ previewRender.isiParagraf }}
</p><ol v-if="previewRender.ketentuan.length" style="margin: 6px 0 14px 24px; padding: 0; text-align: justify;"><li v-for="(kt, kidx) in previewRender.ketentuan" :key="'kt-' + kidx" style="margin-bottom: 4px;">
{{ kt }}
</li></ol><p v-if="previewRender.penutup" style="text-align: justify; margin: 12px 0 18px;">
{{ previewRender.penutup }}
</p><div class="row q-mt-lg text-center" style="padding-top: 8px;"><div class="col-6"><template v-if="previewRender.tpl.ttd_kiri === 'sekretaris_rt'"><div>&nbsp;</div><div>Mengetahui,</div><div>Sekretaris RT.{{ previewRender.n.rt2 }} RW.{{ previewRender.n.rw2 }}</div><div class="row items-center justify-center no-wrap" style="height: 84px;"><img v-if="previewIncludeTtd && ttdSek1Src" :src="ttdSek1Src" alt="TTD Sekretaris 1" :style="previewSigImgStyle('sekretaris', 64, false)" /><img v-if="previewIncludeTtd && ttdSek2Src" :src="ttdSek2Src" alt="TTD Sekretaris 2" :style="previewSigImgStyle('sekretaris2', 64, false)" /></div><div><strong>{{ sekretarisDisplayName }}</strong></div></template><template v-else-if="previewRender.tpl.ttd_kiri !== 'none'"><div>&nbsp;</div><div>Mengetahui,</div><div>Ketua RW.{{ previewRender.n.rw2 }}</div><div style="height: 84px;"></div><div><strong>{{ previewRender.kop.ketuaRw }}</strong></div></template></div><div class="col-6"><div>{{ previewRender.kop.kotaShort }}, {{ previewRender.bio.tglLong }}</div><div>&nbsp;</div><div>Ketua RT.{{ previewRender.n.rt2 }} RW.{{ previewRender.n.rw2 }}</div><div class="row items-center justify-center no-wrap" style="height: 84px;"><img v-if="previewIncludeTtd && stempelSrc" :src="stempelSrc" alt="Stempel RT" :style="previewSigImgStyle('stempel', 70, true)" /><img v-if="previewIncludeTtd && ttdKetuaSrc" :src="ttdKetuaSrc" alt="TTD Ketua RT" :style="previewSigImgStyle('ketua', 70, false)" /></div><div><strong>{{ previewRender.kop.ketuaRt }}</strong></div></div></div></div></q-card-section></q-card></q-dialog><q-dialog v-model="templateMgrDialog" maximized persistent><q-card class="column no-wrap bg-grey-1"><q-bar class="bg-indigo-9 text-white col-auto" style="min-height: 50px;"><q-icon name="edit_document" size="22px" class="q-mr-xs" /><div class="text-weight-bold ellipsis">Kelola Master Template &amp; Identitas Pejabat Surat</div><q-space /><q-btn
outline dense no-caps color="amber-3" icon="restart_alt"
label="Reset 10 Format Resmi"
class="q-px-sm gt-xs q-mr-xs"
:loading="savingTemplates"
@click="confirmResetDefaultTemplates"
/><q-btn
unelevated dense no-caps color="teal-6" icon="save"
label="Simpan Semua"
class="q-px-md q-mr-xs"
:loading="savingTemplates"
@click="saveAllTemplates"
/><q-btn flat dense round icon="close" v-close-popup /></q-bar><q-card-section class="col scroll q-pa-sm q-pa-md-md"><q-card flat bordered class="bg-white q-mb-md"><q-expansion-item
v-model="identityPanelOpen"
header-class="bg-teal-1 text-teal-10 text-weight-bold"
icon="badge"
label="Identitas Kop Surat & Penandatangan (Nama RT/RW, Ketua RT, Ketua RW — Dinamis)"
:caption="identityDraft.nama_rt + ' · Ketua RT: ' + (identityDraft.ketua_rt || '-') + ' · Ketua RW: ' + (identityDraft.ketua_rw || '-')"
><q-card-section class="q-pt-sm"><div class="text-caption text-grey-7 q-mb-sm">
Jika <strong>Nama RT / RW</strong>, <strong>Ketua RT</strong>, atau <strong>Ketua RW</strong> berganti, cukup ubah di sini lalu klik <strong>Simpan Semua</strong> (atau <strong>Simpan Identitas Saja</strong>). Perubahan otomatis berlaku di seluruh Kop Surat, penomoran, isi surat, pratinjau, &amp; PDF tanpa edit kode.
</div><div class="row q-col-gutter-sm"><div class="col-12 col-sm-4"><q-input v-model="identityDraft.nama_rt" outlined dense label="Nama RT / RW *" placeholder="Contoh: RT 009 / RW 004" /></div><div class="col-12 col-sm-4"><q-input v-model="identityDraft.ketua_rt" outlined dense label="Nama Ketua RT *" placeholder="Nama lengkap Ketua RT aktif" /></div><div class="col-12 col-sm-4"><q-input v-model="identityDraft.ketua_rw" outlined dense label="Nama Ketua RW *" placeholder="Nama lengkap Ketua RW aktif" /></div><div class="col-12 col-sm-4"><q-input v-model="identityDraft.sekretaris_rt" outlined dense label="Nama Sekretaris RT (Opsional)" /></div><div class="col-12 col-sm-5"><q-input v-model="identityDraft.alamat_sekretariat" outlined dense label="Alamat Sekretariat (Kop Surat)" placeholder="Griya Kedaung Asri Blok B13 RT. 009 RW. 004" /></div><div class="col-12 col-sm-3"><q-input v-model="identityDraft.kode_pos" outlined dense label="Kode Pos" placeholder="15414" /></div><div class="col-12 col-sm-6"><q-input v-model="identityDraft.kelurahan" outlined dense label="Kelurahan & Kecamatan" placeholder="Kelurahan Serua Indah, Kecamatan Ciputat" /></div><div class="col-12 col-sm-6"><q-input v-model="identityDraft.kota" outlined dense label="Kota / Kabupaten" placeholder="Kota Tangerang Selatan" /></div></div><div class="row justify-end q-mt-sm"><q-btn outline dense no-caps color="teal-9" icon="save" label="Simpan Identitas Kop & Pejabat Saja" class="q-px-sm" :loading="savingTemplates" @click="saveIdentityOnly" /></div></q-card-section></q-expansion-item></q-card><div class="row q-col-gutter-md"><div class="col-12 col-md-4"><q-card flat bordered class="bg-white"><q-card-section class="q-py-sm row items-center justify-between bg-grey-2"><div class="text-subtitle2 text-weight-bold text-grey-9">
Daftar Format Surat ({{ templatesDraft.length }})
</div><div class="row q-gutter-xs"><q-btn unelevated dense no-caps size="sm" color="teal-8" icon="add" label="Tambah" class="q-px-sm" @click="addNewTemplate" /><q-btn flat dense round size="sm" color="amber-9" icon="restart_alt" class="lt-sm" @click="confirmResetDefaultTemplates"><q-tooltip>Reset 10 Format Resmi</q-tooltip></q-btn></div></q-card-section><q-separator /><q-list ref="tplListRef" separator style="max-height: 70vh; overflow-y: auto;"><q-item
v-for="(tpl, idx) in templatesDraft"
:key="'tpl-list-' + tpl.id + '-' + idx"
clickable
:active="selectedTplIndex === idx"
active-class="bg-teal-1 text-teal-10"
:style="tpl._isNew ? 'border-left: 4px solid #f59e0b; background: #fffbeb;' : ''"
@click="selectTemplateForEdit(idx)"
><q-item-section><q-item-label class="text-weight-bold row items-center q-gutter-xs"><span>{{ tpl.nama || '(Tanpa Nama)' }}</span><q-badge v-if="tpl._isNew" color="deep-orange-7" text-color="white" style="font-size: 10px;">BARU</q-badge></q-item-label><q-item-label caption class="ellipsis">{{ tpl.judul }}</q-item-label><div class="row q-gutter-xs q-mt-xs"><q-badge :color="tpl.aktif !== false ? 'positive' : 'grey-6'">
{{ tpl.aktif !== false ? 'Aktif' : 'Nonaktif' }}
</q-badge><q-badge v-if="tpl.custom_fields && tpl.custom_fields.length" color="indigo-1" text-color="indigo-9">
{{ tpl.custom_fields.length }} isian khusus
</q-badge><q-badge v-if="tpl.ketentuan && tpl.ketentuan.length" color="amber-1" text-color="amber-10">
{{ tpl.ketentuan.length }} ketentuan
</q-badge></div></q-item-section><q-item-section side><div class="column items-end q-gutter-xs"><div class="row no-wrap"><q-btn flat dense round size="xs" icon="arrow_upward" color="grey-7" :disable="idx === 0" @click.stop="moveTemplate(idx, -1)" /><q-btn flat dense round size="xs" icon="arrow_downward" color="grey-7" :disable="idx === templatesDraft.length - 1" @click.stop="moveTemplate(idx, 1)" /></div><div class="row no-wrap"><q-btn flat dense round size="xs" icon="content_copy" color="indigo-7" @click.stop="duplicateTemplate(idx)"><q-tooltip>Duplikat</q-tooltip></q-btn><q-btn flat dense round size="xs" icon="delete" color="negative" :disable="templatesDraft.length <= 1" @click.stop="removeTemplate(idx)"><q-tooltip>Hapus</q-tooltip></q-btn></div></div></q-item-section></q-item></q-list></q-card></div><div ref="tplEditorRef" class="col-12 col-md-8" v-if="editingTpl"><q-card flat bordered class="bg-white q-pa-md" :style="editingTpl._isNew ? 'border: 2px solid #f59e0b;' : ''"><q-banner v-if="editingTpl._isNew" dense rounded class="bg-amber-1 text-amber-10 q-mb-md" style="border: 1px solid #fbbf24;"><template #avatar><q-icon name="fiber_new" color="deep-orange-7" size="26px" /></template><div class="text-caption"><strong>Format Surat Baru (Belum Disimpan):</strong> Silakan ubah <strong>Nama Jenis Surat</strong>, <strong>Judul Resmi</strong>, dan isi paragraf di bawah ini, lalu klik tombol <strong>Simpan Semua</strong> di kanan atas.
</div></q-banner><div class="row items-center justify-between q-mb-sm q-col-gutter-xs"><div class="col-12 col-sm"><div class="text-subtitle1 text-weight-bold text-indigo-9 row items-center q-gutter-xs"><span>{{ editingTpl._isNew ? 'Buat Format Baru:' : 'Edit Format:' }} {{ editingTpl.nama || 'Template Baru' }}</span><q-badge v-if="editingTpl._isNew" color="deep-orange-7" text-color="white">BARU</q-badge></div><div class="text-caption text-grey-6">Setiap perubahan isi teks, biodata, atau kolom isian akan langsung berlaku di pratinjau, cetak, &amp; PDF.</div></div><div class="col-12 col-sm-auto row q-gutter-xs items-center"><q-toggle v-model="editingTpl.aktif" dense color="positive" label="Aktif di Form Warga" class="text-caption text-weight-medium" /><q-btn outline dense no-caps color="teal-8" icon="visibility" label="Pratinjau Contoh" class="q-px-sm" @click="previewEditingTemplate" /></div></div><q-separator class="q-mb-md" /><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-input ref="tplNamaInputRef" v-model="editingTpl.nama" outlined dense label="Nama Jenis Surat (di Pilihan Warga) *" /></div><div class="col-12 col-sm-6"><q-input v-model="editingTpl.judul" outlined dense label="Judul Resmi di Atas Surat (Huruf Kapital) *" /></div><div class="col-12 col-sm-6"><q-select
v-model="editingTpl.nomor_format"
:options="nomorFormatOptions"
emit-value map-options outlined dense label="Format Penomoran Otomatis"
/></div><div class="col-12 col-sm-6"><q-select
v-model="editingTpl.ttd_kiri"
:options="[{ label: 'Mengetahui: Ketua RW (Standar Resmi)', value: 'ketua_rw' }, { label: 'Mengetahui: Sekretaris RT', value: 'sekretaris_rt' }, { label: 'Tanpa TTD Kiri (Hanya Ketua RT)', value: 'none' }]"
emit-value map-options outlined dense label="Kolom Tanda Tangan Sebelah Kiri"
/></div></div><div class="q-pa-sm rounded-borders bg-blue-grey-1 q-my-md" style="border: 1px solid #cbd5e1;"><div class="text-caption text-weight-bold text-blue-grey-9 q-mb-xs">
Variabel Otomatis (bisa dipakai di Pembuka, Judul Bagian, Paragraf Isi, Ketentuan, &amp; Penutup — klik untuk salin):
</div><div class="row q-gutter-xs"><q-chip
v-for="vChip in availableVarChips"
:key="'var-' + vChip"
clickable dense size="sm" color="white" text-color="indigo-9"
style="border: 1px solid #c7d2fe; font-family: monospace;"
@click="copyPlaceholderToken(vChip)"
>
{{ vChip }}
</q-chip></div></div><div class="text-caption text-weight-bold text-teal-9 q-mb-xs">1. Paragraf Pembuka</div><q-input v-model="editingTpl.pembuka" outlined dense type="textarea" rows="2" /><q-checkbox v-model="editingTpl.indent_pembuka" dense size="sm" label="Beri indentasi menjorok di awal paragraf pembuka" class="q-mt-xs q-mb-md text-caption" /><div class="row items-center justify-between q-mb-xs"><div class="text-caption text-weight-bold text-teal-9">2. Daftar Biodata Warga yang Ditampilkan</div><q-btn outline dense no-caps size="sm" color="teal-8" icon="add" label="Tambah Field Biodata" @click="addBioFieldRow" /></div><div class="q-gutter-xs q-mb-md"><div
v-for="(bf, bIdx) in editingTpl.bio_fields"
:key="'bf-' + bIdx"
class="row q-col-gutter-xs items-center"
><div class="col-5"><q-select
v-model="bf.key"
:options="bioCatalogOptions"
emit-value map-options outlined dense
label="Data Sumber"
@update:model-value="val => onBioFieldKeyChange(bf, val)"
/></div><div class="col-5"><q-input v-model="bf.label" outlined dense label="Label Tampil di Surat" /></div><div class="col-2 row no-wrap justify-end"><q-btn flat dense round size="sm" icon="arrow_upward" color="grey-7" :disable="bIdx === 0" @click="moveArrayItem(editingTpl.bio_fields, bIdx, -1)" /><q-btn flat dense round size="sm" icon="delete" color="negative" @click="editingTpl.bio_fields.splice(bIdx, 1)" /></div></div></div><q-separator class="q-my-md" /><div class="row items-center justify-between q-mb-xs"><div><div class="text-caption text-weight-bold text-indigo-9">3. Kolom Isian Khusus di Form Warga (Opsional)</div><div class="text-caption text-grey-6" style="font-size: 11px;">Contoh: Nama Usaha &amp; Lokasi Usaha (SKU), Nama Orang Tua (SKTM), Alamat Tujuan Pindah, Rincian Acara (Izin Keramaian).</div></div><q-btn outline dense no-caps size="sm" color="indigo-8" icon="add" label="Tambah Isian Khusus" @click="addCustomFieldRow" /></div><div v-if="editingTpl.custom_fields.length" class="q-gutter-xs q-mb-md"><div
v-for="(cf, cIdx) in editingTpl.custom_fields"
:key="'cf-ed-' + cIdx"
class="q-pa-xs rounded-borders bg-grey-1"
style="border: 1px solid #e2e8f0;"
><div class="row q-col-gutter-xs items-center"><div class="col-12 col-sm-4"><q-input v-model="cf.label" outlined dense bg-color="white" label="Label Isian *" @update:model-value="val => autoSyncCustomKey(cf, val)" /></div><div class="col-6 col-sm-3"><q-input v-model="cf.key" outlined dense bg-color="white" label="Kode Variabel" hint="Dipakai sbg {kode}" /></div><div class="col-6 col-sm-4"><q-select
v-model="cf.display_mode"
:options="[
{ label: 'Di Tabel Biodata', value: 'bio' },
{ label: 'Di Tabel Bagian Khusus', value: 'section' },
{ label: 'Sisipkan di Paragraf ({kode})', value: 'inline' }
]"
emit-value map-options outlined dense bg-color="white" label="Posisi Tampil"
/></div><div class="col-12 col-sm-1 text-right"><q-btn flat dense round size="sm" icon="delete" color="negative" @click="editingTpl.custom_fields.splice(cIdx, 1)" /></div><div class="col-8 col-sm-9"><q-input v-model="cf.placeholder" outlined dense bg-color="white" label="Contoh / Placeholder" /></div><div class="col-4 col-sm-3"><q-checkbox v-model="cf.required" dense size="sm" label="Wajib diisi" class="text-caption" /></div></div></div></div><div class="row q-col-gutter-sm q-mb-md"><div class="col-12"><q-input v-model="editingTpl.section_title" outlined dense label="Kalimat Pengantar Bagian Rincian (Opsional, misal: 'Mengajukan Permohonan:')" /></div><div class="col-12 col-sm-6"><q-checkbox v-model="editingTpl.section_bold" dense size="sm" label="Cetak tebal judul bagian rincian" class="text-caption" /></div><div class="col-12 col-sm-6"><q-checkbox v-model="editingTpl.show_keperluan_row" dense size="sm" label="Tampilkan baris 'Maksud / Keperluan' di tabel rincian" class="text-caption" /></div></div><q-separator class="q-my-md" /><div class="text-caption text-weight-bold text-teal-9 q-mb-xs">4. Paragraf Isi Utama</div><q-input v-model="editingTpl.isi_paragraf" outlined dense type="textarea" rows="3" placeholder="Kosongkan jika seluruh informasi sudah tampil di tabel rincian" /><q-checkbox v-model="editingTpl.indent_isi" dense size="sm" label="Beri indentasi menjorok di awal paragraf isi" class="q-mt-xs q-mb-md text-caption" /><div class="text-caption text-weight-bold text-teal-9 q-mb-xs">5. Daftar Poin Ketentuan Bernomor (Opsional — 1 Baris = 1 Poin)</div><q-input
v-model="editingKetentuanText"
outlined dense type="textarea" rows="3"
placeholder="Contoh (Izin Keramaian):&#10;Menjaga keamanan, ketertiban, dan kenyamanan warga sekitar.&#10;Menyesuaikan volume hiburan serta menghormati waktu ibadah."
class="q-mb-md"
/><div class="text-caption text-weight-bold text-teal-9 q-mb-xs">6. Paragraf Penutup</div><q-input v-model="editingTpl.penutup" outlined dense type="textarea" rows="2" class="q-mb-md" /><div class="row q-col-gutter-sm"><div class="col-12 col-sm-5"><q-input v-model="editingTpl.keperluan_label" outlined dense label="Label Kolom Keperluan di Form Warga" /></div><div class="col-12 col-sm-5"><q-input v-model="editingTpl.keperluan_placeholder" outlined dense label="Contoh Isian Keperluan" /></div><div class="col-12 col-sm-2 row items-center"><q-checkbox v-model="editingTpl.keperluan_required" dense size="sm" label="Wajib" class="text-caption" /></div></div></q-card></div></div></q-card-section></q-card></q-dialog></div>
`,
setup(props, { emit }) {
const { ref, reactive, computed, onMounted, watch, nextTick } = Vue;
const $q = Quasar.useQuasar();
const isAdmin = computed(() => SiwargaAPI.isAdminRole(props.user, props.settings));
const loading = ref(false);
const saving = ref(false);
const exportingPdf = ref(false);
const suratList = ref([]);
const wargaList = ref([]);
const kkList = ref([]);
const templatesList = ref(SiwargaAPI.parseSuratTemplates(props.settings));
const wargaSearchFilter = ref('');
const search = ref('');
const filterStatus = ref('Semua');
const mobileLimit = ref(20);
const createDialog = ref(false);
const form = reactive({ warga_id: '', template_id: '', jenis_surat: '', keperluan: '', keterangan: '', extra_data: {} });
const processDialog = ref(false);
const procForm = reactive({ id: '', template_id: '', jenis_surat: '', nama_pemohon: '', no_rumah: '', keperluan: '', nomor_surat: '', status: 'Disetujui', catatan_admin: '', generate_pdf: true, include_ttd: true });
const previewDialog = ref(false);
const previewItem = ref({});
const previewIncludeTtd = ref(true);
const templateMgrDialog = ref(false);
const savingTemplates = ref(false);
const templatesDraft = ref([]);
const selectedTplIndex = ref(0);
const editingKetentuanText = ref('');
const tplListRef = ref(null);
const tplEditorRef = ref(null);
const tplNamaInputRef = ref(null);
const identityPanelOpen = ref(false);
const serverIdentity = reactive({
nama_rt: '', nama_lingkungan: '', ketua_rt: '', ketua_rw: '',
sekretaris_rt: '', alamat_sekretariat: '', kelurahan: '', kota: '', kode_pos: ''
});
const identityDraft = reactive({
nama_rt: '', nama_lingkungan: '', ketua_rt: '', ketua_rw: '',
sekretaris_rt: '', alamat_sekretariat: '', kelurahan: '', kota: '', kode_pos: ''
});
function parseRtRwLocal(namaRtStr) {
const s = String(namaRtStr || 'RT 009 / RW 004');
const mRt = s.match(/RT\.?\s*0*(\d+)/i);
const mRw = s.match(/RW\.?\s*0*(\d+)/i);
const rtNum = mRt ? parseInt(mRt[1], 10) : 9;
const rwNum = mRw ? parseInt(mRw[1], 10) : 4;
return {
rt2: String(rtNum).padStart(2, '0'),
rw2: String(rwNum).padStart(2, '0'),
rt3: String(rtNum).padStart(3, '0'),
rw3: String(rwNum).padStart(3, '0')
};
}
function getEffectiveSettings(overrideCfg) {
const base = Object.assign({}, props.settings || {});
Object.keys(serverIdentity).forEach(k => {
if (serverIdentity[k]) base[k] = serverIdentity[k];
});
if (overrideCfg && typeof overrideCfg === 'object') {
Object.keys(overrideCfg).forEach(k => {
if (overrideCfg[k] !== undefined) base[k] = overrideCfg[k];
});
}
return base;
}
const activeIdentitySummary = computed(() => {
const cfg = getEffectiveSettings();
const n = parseRtRwLocal(cfg.nama_rt);
return {
nama_rt: String(cfg.nama_rt || ('RT ' + n.rt3 + ' / RW ' + n.rw3)),
ketua_rt: String(cfg.ketua_rt || ('Ketua RT.' + n.rt2)).trim(),
ketua_rw: String(cfg.ketua_rw || ('Ketua RW.' + n.rw2)).trim()
};
});
const nomorFormatOptions = computed(() => {
const n = parseRtRwLocal(identityDraft.nama_rt || (props.settings && props.settings.nama_rt));
const yr = new Date().getFullYear();
const rom = ROMAN_MONTHS[new Date().getMonth()] || 'I';
return [
{ label: 'Resmi RT/RW (001/RT.' + n.rt2 + ' - RW.' + n.rw2 + '/' + yr + ')', value: 'rt_rw' },
{ label: 'Internal GKA (001/RT-GKA/' + rom + '/' + yr + ')', value: 'rt_gka' }
];
});
const sigAssets = reactive({
loaded: false,
logo_rt: '',
ttd_ketua_rt: '',
stempel_rt: '',
ttd_sekretaris_rt: '',
ttd_sekretaris2_rt: ''
});
const MONTH_NAMES_FULL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const bioCatalogOptions = (SiwargaAPI.SURAT_BIO_FIELD_CATALOG || []).map(c => ({
value: c.key,
label: c.label + ' (' + c.desc + ')'
}));
const columns = [
{ name: 'nomor_surat', label: 'No. Surat', field: 'nomor_surat', align: 'left' },
{ name: 'nama_pemohon', label: 'Pemohon', field: 'nama_pemohon', align: 'left', sortable: true },
{ name: 'no_rumah', label: 'Rumah', field: 'no_rumah', align: 'center' },
{ name: 'jenis_surat', label: 'Jenis Surat', field: 'jenis_surat', align: 'left' },
{ name: 'keperluan', label: 'Keperluan', field: 'keperluan', align: 'left' },
{ name: 'status', label: 'Status', field: 'status', align: 'center' },
{ name: 'actions', label: 'Aksi', field: 'id', align: 'right' }
];
const logoRtSrc = computed(() => sigAssets.logo_rt || (props.settings && props.settings.logo_url) || '');
const stempelSrc = computed(() => sigAssets.stempel_rt || (props.settings && props.settings.stempel_rt_url) || '');
const ttdKetuaSrc = computed(() => sigAssets.ttd_ketua_rt || (props.settings && props.settings.ttd_ketua_rt_url) || '');
const ttdSek1Src = computed(() => sigAssets.ttd_sekretaris_rt || (props.settings && props.settings.ttd_sekretaris_rt_url) || '');
const ttdSek2Src = computed(() => sigAssets.ttd_sekretaris2_rt || (props.settings && props.settings.ttd_sekretaris2_rt_url) || '');
const activeTemplates = computed(() => {
const list = templatesList.value.filter(t => t && t.aktif !== false);
return list.length ? list : templatesList.value;
});
const activeTemplateOptions = computed(() => activeTemplates.value.map(t => ({
value: t.id,
label: t.nama,
judul: t.judul,
extraCount: Array.isArray(t.custom_fields) ? t.custom_fields.length : 0
})));
const selectedCreateTemplate = computed(() => {
return activeTemplates.value.find(t => t.id === form.template_id) || activeTemplates.value[0] || null;
});
const editingTpl = computed(() => templatesDraft.value[selectedTplIndex.value] || null);
watch(editingKetentuanText, val => {
if (!editingTpl.value) return;
editingTpl.value.ketentuan = String(val || '').split('\n').map(s => s.trim()).filter(Boolean);
});
const availableVarChips = computed(() => {
const base = ['{nama}', '{nik}', '{no_kk}', '{ttl}', '{alamat}', '{keperluan}', '{rt2}', '{rw2}', '{kelurahan}', '{kota}', '{ketua_rt}', '{ketua_rw}', '{sekretaris_rt}', '{tanggal}'];
const tpl = editingTpl.value;
if (tpl && Array.isArray(tpl.custom_fields)) {
tpl.custom_fields.forEach(cf => {
if (cf && cf.key) base.push('{' + cf.key + '}');
});
}
return base;
});
function formatCombinedName(n1, n2) {
const a = String(n1 || '').trim().replace(/\s*&\s*$/, '').trim();
const b = String(n2 || '').trim().replace(/^\s*&\s*/, '').trim();
if (a && b) return a + ' & ' + b;
return a || b || '';
}
const sekretarisDisplayName = computed(() =>
formatCombinedName(props.settings && props.settings.sekretaris_rt, props.settings && props.settings.sekretaris2_rt) || 'Sekretaris RT'
);
function parseTtdStyles() {
const def = {
ketua: { scale: 100, bold: 0 },
stempel: { scale: 100, bold: 0 },
sekretaris: { scale: 100, bold: 0 },
sekretaris2: { scale: 100, bold: 0 }
};
try {
const raw = props.settings && props.settings.ttd_styles_json ? JSON.parse(props.settings.ttd_styles_json) : {};
Object.keys(def).forEach(k => {
if (raw && raw[k]) {
def[k] = {
scale: Math.max(50, Math.min(180, Number(raw[k].scale) || 100)),
bold: Math.max(0, Math.min(5, Number(raw[k].bold) || 0))
};
}
});
} catch (e) {}
return def;
}
function buildBoldCssFilter(boldLevel, isStempel) {
const b = Math.min(5, Math.max(0, Number(boldLevel) || 0));
if (b <= 0) return '';
const r = (isStempel ? 0.25 : 0.32) * b;
const col = isStempel ? 'rgba(30,58,138,0.55)' : 'rgba(15,23,42,0.75)';
const parts = [
'drop-shadow(' + r.toFixed(2) + 'px 0 0 ' + col + ')',
'drop-shadow(-' + r.toFixed(2) + 'px 0 0 ' + col + ')',
'drop-shadow(0 ' + r.toFixed(2) + 'px 0 ' + col + ')',
'drop-shadow(0 -' + r.toFixed(2) + 'px 0 ' + col + ')'
];
if (b >= 3) parts.push('contrast(' + (100 + b * 12) + '%)');
return parts.join(' ');
}
function previewSigImgStyle(styleKey, basePx, isStempel) {
const styles = parseTtdStyles();
const s = styles[styleKey] || { scale: 100, bold: 0 };
const h = Math.round(basePx * (s.scale / 100));
const styleObj = {
height: h + 'px',
maxWidth: isStempel ? '46%' : '70%',
objectFit: 'contain'
};
if (isStempel) {
styleObj.opacity = 0.84;
styleObj.marginRight = '-' + Math.round(h * 0.3) + 'px';
}
const flt = buildBoldCssFilter(s.bold, isStempel);
if (flt) styleObj.filter = flt;
return styleObj;
}
async function ensureSigAssetsLoaded() {
if (sigAssets.loaded) return sigAssets;
try {
const res = await SiwargaAPI.call('getReportSignatureDataUrls');
if (res) {
sigAssets.logo_rt = res.logo_rt || '';
sigAssets.ttd_ketua_rt = res.ttd_ketua_rt || '';
sigAssets.stempel_rt = res.stempel_rt || '';
sigAssets.ttd_sekretaris_rt = res.ttd_sekretaris_rt || '';
sigAssets.ttd_sekretaris2_rt = res.ttd_sekretaris2_rt || '';
}
sigAssets.loaded = true;
} catch (e) {}
return sigAssets;
}
const wargaOptions = computed(() => wargaList.value.map(w => ({
value: w.id, label: w.nama_lengkap + ' (' + (w.no_rumah || '-') + ')'
})));
const filteredWargaOptions = computed(() => {
const q = (wargaSearchFilter.value || '').toLowerCase();
if (!q) return wargaOptions.value;
return wargaOptions.value.filter(o => o.label.toLowerCase().includes(q));
});
function filterWargaSelect(val, update) {
update(() => { wargaSearchFilter.value = val || ''; });
}
function parseExtraDataObj(row) {
if (!row) return {};
if (row.extra_data && typeof row.extra_data === 'object' && !Array.isArray(row.extra_data)) return row.extra_data;
if (row.extra_data_json) {
try {
const p = JSON.parse(String(row.extra_data_json));
if (p && typeof p === 'object' && !Array.isArray(p)) return p;
} catch (e) {}
}
return {};
}
function getResolvedTemplate(row) {
return SiwargaAPI.resolveSuratTemplate(row, templatesList.value);
}
function getTemplateBadgeLabel(row) {
const tpl = getResolvedTemplate(row);
return tpl ? ('Format: ' + tpl.judul) : 'Format Resmi RT';
}
function getExtraSummary(row) {
const ex = parseExtraDataObj(row);
const keys = Object.keys(ex).filter(k => String(ex[k] || '').trim());
if (!keys.length) return [];
const tpl = getResolvedTemplate(row);
const labelMap = {};
if (tpl && Array.isArray(tpl.custom_fields)) {
tpl.custom_fields.forEach(cf => { labelMap[cf.key] = cf.label; });
}
return keys.map(k => ({ label: labelMap[k] || k.replace(/_/g, ' '), value: ex[k] }));
}
const procNomorPlaceholder = computed(() => {
const tpl = getResolvedTemplate({ jenis_surat: procForm.jenis_surat, template_id: procForm.template_id });
const cfg = getEffectiveSettings();
const n = parseRtRwLocal(cfg.nama_rt);
const yr = new Date().getFullYear();
const rom = ROMAN_MONTHS[new Date().getMonth()] || 'I';
if (tpl && tpl.nomor_format === 'rt_gka') return 'Contoh: 001/RT-GKA/' + rom + '/' + yr;
return 'Contoh: 001/RT.' + n.rt2 + ' - RW.' + n.rw2 + '/' + yr;
});
function formatLongDateID(val) {
if (!val) return '-';
const s = String(val).trim().substring(0, 10);
const p = s.split('-');
if (p.length !== 3 || p[0].length !== 4) return s;
const mIdx = parseInt(p[1], 10) - 1;
return parseInt(p[2], 10) + ' ' + (MONTH_NAMES_FULL[mIdx] || p[1]) + ' ' + p[0];
}
function buildSuratRenderModel(it, overrideTemplate, overrideSettings) {
const item = it || {};
const cfg = getEffectiveSettings(overrideSettings);
const tpl = overrideTemplate || getResolvedTemplate(item);
const extraData = parseExtraDataObj(item);
const n = parseRtRwLocal(cfg.nama_rt);
const kelKec = String(cfg.kelurahan || 'Kelurahan Serua Indah, Kecamatan Ciputat').trim();
const kelKecClean = kelKec.replace(/,/g, '');
const kotaFull = String(cfg.kota || 'Kota Tangerang Selatan').trim();
const kotaWithProv = kotaFull.toLowerCase().indexOf('banten') !== -1 ? kotaFull : (kotaFull + ' - Banten');
const kotaShort = kotaFull.replace(/^Kota\s+/i, '').split(',')[0].trim() || 'Tangerang Selatan';
const kop = {
kelKecClean,
kelKecUpper: kelKecClean.toUpperCase(),
kotaFull,
kotaWithProv,
kotaShort,
sekretariat: String(cfg.alamat_sekretariat || ('Griya Kedaung Asri Blok B13 RT. ' + n.rt3 + ' RW. ' + n.rw3)).trim(),
kodePos: String(cfg.kode_pos || '15414').trim(),
ketuaRw: String(cfg.ketua_rw || ('Ketua RW.' + n.rw2)).trim().toUpperCase(),
ketuaRt: String(cfg.ketua_rt || ('Ketua RT.' + n.rt2)).trim().toUpperCase()
};
const w = wargaList.value.find(x => String(x.id) === String(item.warga_id)) || {};
const k = kkList.value.find(x => String(x.id) === String(item.kk_id || w.kk_id)) || {};
const jkRaw = String(item.jenis_kelamin || w.jenis_kelamin || '').trim().toUpperCase();
const jk = (jkRaw === 'P' || jkRaw === 'PEREMPUAN') ? 'Perempuan' : ((jkRaw === 'L' || jkRaw === 'LAKI-LAKI') ? 'Laki-laki' : '-');
const tempat = item.tempat_lahir || w.tempat_lahir || '-';
const tglLahirRaw = item.tanggal_lahir || w.tanggal_lahir || '';
const ttl = tempat + ', ' + (tglLahirRaw ? formatLongDateID(tglLahirRaw) : '-');
const nik = item.nik_pemohon || w.nik || '-';
const noKk = item.no_kk || k.no_kk || w.no_kk || '-';
const nikKk = nik + (noKk && noKk !== '-' ? (' / ' + noKk) : '');
const noHp = item.no_hp || w.no_hp || k.no_hp || '-';
const noRumah = item.no_rumah || k.no_rumah || '-';
const alamat = item.alamat || k.alamat || ((cfg.nama_lingkungan || 'Perumahan Griya Kedaung Asri') + ' Blok ' + noRumah + ' RT. ' + n.rt3 + ' RW. ' + n.rw3);
const kepClean = String(item.keperluan || '-').trim().replace(/\.+$/, '');
const ketTambahan = String(item.keterangan || '').trim();
const dateRef = item.updated_at || item.created_at || new Date().toISOString().substring(0, 10);
const tglLong = formatLongDateID(dateRef);
const bio = {
nama: item.nama_pemohon || w.nama_lengkap || '-',
nik, no_kk: noKk, nik_kk: nikKk, jk, ttl,
pekerjaan: item.pekerjaan || w.pekerjaan || '-',
agama: item.agama || w.agama || '-',
status_kawin: item.status_perkawinan || w.status_perkawinan || '-',
kewarganegaraan: item.kewarganegaraan || 'Indonesia',
no_hp: noHp,
no_rumah: noRumah,
alamat,
tglLong
};
const vars = Object.assign({}, bio, {
keperluan: kepClean,
keterangan: ketTambahan,
rt2: n.rt2,
rw2: n.rw2,
rt3: n.rt3,
rw3: n.rw3,
nama_rt: String(cfg.nama_rt || ('RT ' + n.rt3 + ' / RW ' + n.rw3)),
nama_lingkungan: String(cfg.nama_lingkungan || 'Perumahan Griya Kedaung Asri'),
kelurahan: kop.kelKecClean,
kota: kop.kotaFull,
kota_short: kop.kotaShort,
tanggal: tglLong,
ketua_rt: String(cfg.ketua_rt || '').trim() || ('Ketua RT.' + n.rt2),
ketua_rw: String(cfg.ketua_rw || '').trim() || ('Ketua RW.' + n.rw2),
sekretaris_rt: String(cfg.sekretaris_rt || '').trim() || 'Sekretaris RT',
sekretariat: kop.sekretariat,
kode_pos: kop.kodePos
});
Object.keys(extraData).forEach(ek => { vars[ek] = extraData[ek] || '-'; });
const bioRows = (tpl.bio_fields || []).map(bf => ({
label: bf.label || bf.key,
value: bio[bf.key] !== undefined ? bio[bf.key] : (vars[bf.key] || '-'),
bold: bf.key === 'nama'
}));
const sectionRows = [];
(tpl.custom_fields || []).forEach(cf => {
const val = String(extraData[cf.key] || '-').trim() || '-';
if (cf.display_mode === 'bio') {
bioRows.push({ label: cf.label, value: val, bold: false });
} else if (cf.display_mode === 'section') {
sectionRows.push({ label: cf.label, value: val, bold: false });
}
});
if (tpl.show_keperluan_row) {
sectionRows.push({
label: tpl.keperluan_label || 'Maksud / Keperluan',
value: kepClean,
bold: true,
sub: ketTambahan ? ('Keterangan: ' + ketTambahan) : ''
});
}
const judul = SiwargaAPI.renderSuratPlaceholders(tpl.judul || item.jenis_surat || 'SURAT KETERANGAN', vars).toUpperCase();
const curYear = new Date().getFullYear();
const curRoman = ROMAN_MONTHS[new Date().getMonth()] || 'I';
const nomorDisplay = item.nomor_surat || (tpl.nomor_format === 'rt_gka'
? ('____/RT-GKA/' + curRoman + '/' + curYear)
: ('____/RT.' + n.rt2 + ' - RW.' + n.rw2 + '/' + curYear));
const pembuka = SiwargaAPI.renderSuratPlaceholders(tpl.pembuka || '', vars);
const sectionTitle = SiwargaAPI.renderSuratPlaceholders(tpl.section_title || '', vars);
let isiParagraf = SiwargaAPI.renderSuratPlaceholders(tpl.isi_paragraf || '', vars);
if (ketTambahan && !tpl.show_keperluan_row && String(tpl.isi_paragraf || '').indexOf('{keterangan}') === -1) {
isiParagraf = isiParagraf ? (isiParagraf + ' ' + ketTambahan) : ('Keterangan tambahan: ' + ketTambahan);
}
const ketentuan = (tpl.ketentuan || []).map(kItem => SiwargaAPI.renderSuratPlaceholders(kItem, vars)).filter(Boolean);
const penutup = SiwargaAPI.renderSuratPlaceholders(tpl.penutup || '', vars);
return { tpl, n, kop, bio, judul, nomorDisplay, pembuka, bioRows, sectionTitle, sectionRows, isiParagraf, ketentuan, penutup };
}
const previewOverrideTpl = ref(null);
const previewOverrideSettings = ref(null);
const previewRender = computed(() => buildSuratRenderModel(previewItem.value, previewOverrideTpl.value, previewOverrideSettings.value));
function loadExternalScript(src) {
return new Promise((resolve, reject) => {
const existing = document.querySelector('script[src="' + src + '"]');
if (existing) {
if (existing.getAttribute('data-loaded') === 'true') return resolve();
existing.addEventListener('load', () => resolve());
existing.addEventListener('error', () => reject(new Error('Gagal memuat library PDF.')));
return;
}
const s = document.createElement('script');
s.src = src;
if (window.SIWARGA_SRI && window.SIWARGA_SRI[src]) {
s.integrity = window.SIWARGA_SRI[src];
s.crossOrigin = 'anonymous';
}
s.onload = () => { s.setAttribute('data-loaded', 'true'); resolve(); };
s.onerror = () => reject(new Error('Gagal memuat library PDF.'));
document.head.appendChild(s);
});
}
async function ensureJsPdf() {
if (!(window.jspdf && window.jspdf.jsPDF)) {
await loadExternalScript('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
}
if (!(window.jspdf && window.jspdf.jsPDF)) throw new Error('Library jsPDF tidak tersedia.');
return window.jspdf.jsPDF;
}
function applyBoldnessToDataUrl(dataUrl, boldLevel, isStempel) {
return new Promise(resolve => {
if (!dataUrl || typeof dataUrl !== 'string' || dataUrl.indexOf('data:image/') !== 0 || !boldLevel || boldLevel <= 0) {
return resolve(dataUrl);
}
const img = new Image();
img.onload = () => {
try {
const w = img.naturalWidth || img.width || 200;
const h = img.naturalHeight || img.height || 100;
const pad = Math.ceil(Math.max(w, h) * 0.04) + 6;
const canvas = document.createElement('canvas');
canvas.width = w + pad * 2;
canvas.height = h + pad * 2;
const ctx = canvas.getContext('2d');
const b = Math.min(5, Math.max(0, Number(boldLevel) || 0));
const baseR = Math.max(0.6, (Math.max(w, h) / 420) * (isStempel ? 0.55 : 0.72) * (0.5 + b * 0.35));
ctx.drawImage(img, pad, pad, w, h);
const passes = isStempel ? Math.min(3, b) : b;
for (let p = 0; p < passes; p++) ctx.drawImage(img, pad, pad, w, h);
if (!isStempel || b >= 2) {
[[baseR, 0], [-baseR, 0], [0, baseR], [0, -baseR], [baseR * 0.7, baseR * 0.7], [-baseR * 0.7, baseR * 0.7], [baseR * 0.7, -baseR * 0.7], [-baseR * 0.7, -baseR * 0.7]]
.forEach(o => ctx.drawImage(img, pad + o[0], pad + o[1], w, h));
}
resolve(canvas.toDataURL('image/png'));
} catch (e) { resolve(dataUrl); }
};
img.onerror = () => resolve(dataUrl);
img.src = dataUrl;
});
}
async function buildSuratJsPdfDoc(item, includeTtdFlag, overrideTpl, overrideSettings) {
const jsPDF = await ensureJsPdf();
await ensureSigAssetsLoaded();
const styles = parseTtdStyles();
const assets = {
logo_tangsel: SiwargaAPI.LOGO_TANGSEL_DATA_URL,
logo_rt: sigAssets.logo_rt || '',
stempel_rt: sigAssets.stempel_rt || '',
ttd_ketua_rt: sigAssets.ttd_ketua_rt || '',
ttd_sekretaris_rt: sigAssets.ttd_sekretaris_rt || '',
ttd_sekretaris2_rt: sigAssets.ttd_sekretaris2_rt || ''
};
if (includeTtdFlag) {
if (assets.stempel_rt && styles.stempel.bold > 0) {
assets.stempel_rt = await applyBoldnessToDataUrl(assets.stempel_rt, styles.stempel.bold, true);
}
if (assets.ttd_ketua_rt && styles.ketua.bold > 0) {
assets.ttd_ketua_rt = await applyBoldnessToDataUrl(assets.ttd_ketua_rt, styles.ketua.bold, false);
}
if (assets.ttd_sekretaris_rt && styles.sekretaris.bold > 0) {
assets.ttd_sekretaris_rt = await applyBoldnessToDataUrl(assets.ttd_sekretaris_rt, styles.sekretaris.bold, false);
}
if (assets.ttd_sekretaris2_rt && styles.sekretaris2.bold > 0) {
assets.ttd_sekretaris2_rt = await applyBoldnessToDataUrl(assets.ttd_sekretaris2_rt, styles.sekretaris2.bold, false);
}
}
const model = buildSuratRenderModel(item, overrideTpl, overrideSettings);
const { tpl, n, kop, bio } = model;
const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
const pageW = doc.internal.pageSize.getWidth();
const pageH = doc.internal.pageSize.getHeight();
const margin = 20;
const contentW = pageW - margin * 2;
function fitImg(dataUrl, cx, cy, maxW, maxH, scalePct) {
if (!dataUrl || typeof dataUrl !== 'string' || dataUrl.indexOf('data:image/') !== 0) return;
try {
const mult = Math.max(0.5, Math.min(1.8, (Number(scalePct) || 100) / 100));
const effW = maxW * mult;
const effH = maxH * mult;
const pr = doc.getImageProperties(dataUrl);
const ratio = (pr.width || 1) / (pr.height || 1);
let dw = effW;
let dh = dw / ratio;
if (dh > effH) { dh = effH; dw = dh * ratio; }
const fmt = dataUrl.indexOf('image/jpeg') !== -1 || dataUrl.indexOf('image/jpg') !== -1 ? 'JPEG' : 'PNG';
doc.addImage(dataUrl, fmt, cx - dw / 2, cy - dh / 2, dw, dh);
} catch (e) {}
}
fitImg(assets.logo_tangsel, margin + 10, 22, 19, 19, 100);
if (assets.logo_rt) fitImg(assets.logo_rt, pageW - margin - 10, 22, 19, 19, 100);
doc.setTextColor(17, 17, 17);
doc.setFont('times', 'bold');
doc.setFontSize(12);
doc.text('RUKUN TETANGGA RT ' + n.rt2 + ' RUKUN WARGA RW ' + n.rw2, pageW / 2, 15.5, { align: 'center' });
doc.setFontSize(11.5);
doc.text(kop.kelKecUpper, pageW / 2, 20.6, { align: 'center' });
doc.setFont('times', 'normal');
doc.setFontSize(9.5);
doc.text('Sekretariat: ' + kop.sekretariat, pageW / 2, 25.4, { align: 'center' });
doc.text(kop.kelKecClean + ',', pageW / 2, 29.6, { align: 'center' });
doc.text(kop.kotaWithProv + '   Kode Pos: ' + kop.kodePos, pageW / 2, 33.8, { align: 'center' });
doc.setDrawColor(17, 17, 17);
doc.setLineWidth(0.6);
doc.line(margin, 37.5, pageW - margin, 37.5);
const titleFontSize = model.judul.length > 34 ? 13 : 14.5;
doc.setFont('times', 'bold');
doc.setFontSize(titleFontSize);
doc.text(model.judul, pageW / 2, 47.5, { align: 'center' });
const tw = doc.getTextWidth(model.judul);
doc.setLineWidth(0.45);
doc.line(pageW / 2 - tw / 2, 48.7, pageW / 2 + tw / 2, 48.7);
doc.setFont('times', 'normal');
doc.setFontSize(11);
doc.text('No. ' + model.nomorDisplay, pageW / 2, 54, { align: 'center' });
let y = 63;
const denseLayout = (model.bioRows.length + model.sectionRows.length + model.ketentuan.length) >= 12;
const bodyFontSize = denseLayout ? 10.2 : 11;
const lineStep = denseLayout ? 4.8 : 5.3;
const rowStep = denseLayout ? 6.1 : 6.9;
function ensureSpace(neededMm) {
if (y + neededMm > pageH - 18) {
doc.addPage();
y = 20;
}
}
function drawTableRows(rowsArr) {
const lblX = margin;
const sepX = margin + 52;
const valX = margin + 57;
const valW = contentW - 57;
doc.setFontSize(bodyFontSize);
doc.setTextColor(17, 17, 17);
rowsArr.forEach(r => {
doc.setFont('times', r.bold ? 'bold' : 'normal');
const lines = doc.splitTextToSize(String(r.value || '-'), valW);
const subLines = r.sub ? doc.splitTextToSize(String(r.sub), valW) : [];
const hNeeded = Math.max(rowStep, (lines.length + subLines.length) * lineStep + 1.8);
ensureSpace(hNeeded);
doc.setFont('times', 'normal');
doc.text(String(r.label || ''), lblX, y);
doc.text(':', sepX, y);
doc.setFont('times', r.bold ? 'bold' : 'normal');
doc.text(lines, valX, y);
if (subLines.length) {
doc.setFont('times', 'normal');
doc.setFontSize(bodyFontSize - 1);
doc.text(subLines, valX, y + lines.length * lineStep);
doc.setFontSize(bodyFontSize);
}
y += hNeeded;
});
}
if (model.pembuka) {
doc.setFont('times', 'normal');
doc.setFontSize(bodyFontSize);
const pLines = doc.splitTextToSize((tpl.indent_pembuka ? '        ' : '') + model.pembuka, contentW);
ensureSpace(pLines.length * lineStep + 4);
doc.text(pLines, margin, y);
y += pLines.length * lineStep + 4;
}
if (model.bioRows.length) {
drawTableRows(model.bioRows);
y += 2.5;
}
if (model.sectionTitle) {
doc.setFont('times', tpl.section_bold ? 'bold' : 'normal');
doc.setFontSize(bodyFontSize);
const sLines = doc.splitTextToSize(model.sectionTitle, contentW);
ensureSpace(sLines.length * lineStep + 3);
doc.text(sLines, margin, y);
y += sLines.length * lineStep + 2.5;
}
if (model.sectionRows.length) {
drawTableRows(model.sectionRows);
y += 2.5;
}
if (model.isiParagraf) {
doc.setFont('times', 'normal');
doc.setFontSize(bodyFontSize);
const iLines = doc.splitTextToSize((tpl.indent_isi ? '        ' : '') + model.isiParagraf, contentW);
ensureSpace(iLines.length * lineStep + 4);
doc.text(iLines, margin, y);
y += iLines.length * lineStep + 3;
}
if (model.ketentuan.length) {
doc.setFont('times', 'normal');
doc.setFontSize(bodyFontSize);
model.ketentuan.forEach((kt, idx) => {
const numStr = (idx + 1) + '.';
const kLines = doc.splitTextToSize(kt, contentW - 8);
ensureSpace(kLines.length * lineStep + 2);
doc.text(numStr, margin + 1, y);
doc.text(kLines, margin + 8, y);
y += kLines.length * lineStep + 1.5;
});
y += 2;
}
if (model.penutup) {
doc.setFont('times', 'normal');
doc.setFontSize(bodyFontSize);
const cLines = doc.splitTextToSize(model.penutup, contentW);
ensureSpace(cLines.length * lineStep + 6);
doc.text(cLines, margin, y);
y += cLines.length * lineStep + 7;
}
ensureSpace(46);
const leftCenterX = margin + contentW * 0.24;
const rightCenterX = margin + contentW * 0.76;
doc.setFont('times', 'normal');
doc.setFontSize(bodyFontSize);
if (tpl.ttd_kiri === 'sekretaris_rt') {
doc.text('Mengetahui,', leftCenterX, y + 5.5, { align: 'center' });
doc.text('Sekretaris RT.' + n.rt2 + ' RW.' + n.rw2, leftCenterX, y + 11, { align: 'center' });
if (includeTtdFlag) {
const imgLeftY = y + 24;
if (assets.ttd_sekretaris_rt && assets.ttd_sekretaris2_rt) {
fitImg(assets.ttd_sekretaris_rt, leftCenterX - 12, imgLeftY, 22, 18, styles.sekretaris.scale);
fitImg(assets.ttd_sekretaris2_rt, leftCenterX + 12, imgLeftY, 22, 18, styles.sekretaris2.scale);
} else if (assets.ttd_sekretaris_rt) {
fitImg(assets.ttd_sekretaris_rt, leftCenterX, imgLeftY, 30, 19, styles.sekretaris.scale);
} else if (assets.ttd_sekretaris2_rt) {
fitImg(assets.ttd_sekretaris2_rt, leftCenterX, imgLeftY, 30, 19, styles.sekretaris2.scale);
}
}
} else if (tpl.ttd_kiri !== 'none') {
doc.text('Mengetahui,', leftCenterX, y + 5.5, { align: 'center' });
doc.text('Ketua RW.' + n.rw2, leftCenterX, y + 11, { align: 'center' });
}
doc.text(kop.kotaShort + ', ' + bio.tglLong, rightCenterX, y, { align: 'center' });
doc.text('Ketua RT.' + n.rt2 + ' RW.' + n.rw2, rightCenterX, y + 11, { align: 'center' });
const imgCenterY = y + 24.5;
if (includeTtdFlag) {
if (assets.stempel_rt && assets.ttd_ketua_rt) {
fitImg(assets.stempel_rt, rightCenterX - 13, imgCenterY, 20, 20, styles.stempel.scale);
fitImg(assets.ttd_ketua_rt, rightCenterX + 4, imgCenterY, 33, 20, styles.ketua.scale);
} else if (assets.stempel_rt) {
fitImg(assets.stempel_rt, rightCenterX, imgCenterY, 20, 20, styles.stempel.scale);
} else if (assets.ttd_ketua_rt) {
fitImg(assets.ttd_ketua_rt, rightCenterX, imgCenterY, 33, 20, styles.ketua.scale);
}
}
const nameY = y + 39;
doc.setFont('times', 'bold');
if (tpl.ttd_kiri === 'sekretaris_rt') {
doc.text(sekretarisDisplayName.value, leftCenterX, nameY, { align: 'center' });
} else if (tpl.ttd_kiri !== 'none') {
doc.text(kop.ketuaRw, leftCenterX, nameY, { align: 'center' });
}
doc.text(kop.ketuaRt, rightCenterX, nameY, { align: 'center' });
return doc;
}
async function downloadSuratPdf() {
exportingPdf.value = true;
try {
const doc = await buildSuratJsPdfDoc(previewItem.value, previewIncludeTtd.value, previewOverrideTpl.value, previewOverrideSettings.value);
const safeName = ('Surat_' + (previewItem.value.nomor_surat || previewItem.value.id || 'Draft') + '_' + (previewItem.value.nama_pemohon || 'Warga')).replace(/[^a-zA-Z0-9_-]+/g, '_');
doc.save(safeName + '.pdf');
$q.notify({ type: 'positive', message: 'PDF surat berhasil diunduh: ' + safeName + '.pdf' });
} catch (err) {
$q.notify({ type: 'negative', message: 'Gagal membuat PDF surat: ' + err.message });
} finally {
exportingPdf.value = false;
}
}
const filteredSurat = computed(() => {
const q = (search.value || '').toLowerCase();
return suratList.value.filter(s => {
if (filterStatus.value !== 'Semua' && s.status !== filterStatus.value) return false;
if (!q) return true;
return [s.nomor_surat, s.nama_pemohon, s.jenis_surat, s.keperluan, s.no_rumah].some(v => String(v || '').toLowerCase().includes(q));
});
});
function statusColor(st) {
if (st === 'Disetujui') return 'positive';
if (st === 'Ditolak') return 'negative';
if (st === 'Diproses') return 'info';
return 'amber-9';
}
function statusBorderHex(st) {
if (st === 'Disetujui') return '#16a34a';
if (st === 'Ditolak') return '#dc2626';
if (st === 'Diproses') return '#0284c7';
return '#d97706';
}
async function loadData() {
loading.value = true;
try {
const [suratRes, wargaRes, tplRes] = await Promise.all([
SiwargaAPI.call('getSuratList'),
SiwargaAPI.call('getWargaData'),
SiwargaAPI.call('getSuratTemplates').catch(() => null)
]);
suratList.value = suratRes || [];
wargaList.value = (wargaRes && wargaRes.warga) || [];
kkList.value = (wargaRes && wargaRes.keluarga) || [];
if (tplRes && Array.isArray(tplRes.templates) && tplRes.templates.length) {
templatesList.value = tplRes.templates;
} else {
templatesList.value = SiwargaAPI.parseSuratTemplates(props.settings);
}
if (tplRes && tplRes.identity && typeof tplRes.identity === 'object') {
Object.assign(serverIdentity, tplRes.identity);
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loading.value = false;
}
}
function onSelectTemplate(tplId) {
const tpl = activeTemplates.value.find(t => t.id === tplId);
form.jenis_surat = tpl ? tpl.nama : '';
const nextExtra = {};
if (tpl && Array.isArray(tpl.custom_fields)) {
tpl.custom_fields.forEach(cf => { nextExtra[cf.key] = ''; });
}
form.extra_data = nextExtra;
}
function openCreateDialog() {
wargaSearchFilter.value = '';
const firstTpl = activeTemplates.value[0];
Object.assign(form, {
warga_id: wargaList.value[0]?.id || '',
template_id: firstTpl ? firstTpl.id : '',
jenis_surat: firstTpl ? firstTpl.nama : 'Surat Pengantar',
keperluan: '',
keterangan: '',
extra_data: {}
});
if (firstTpl) onSelectTemplate(firstTpl.id);
createDialog.value = true;
}
async function submitCreate() {
saving.value = true;
try {
const tpl = selectedCreateTemplate.value;
await SiwargaAPI.call('createSurat', {
warga_id: form.warga_id,
template_id: tpl ? tpl.id : form.template_id,
jenis_surat: tpl ? tpl.nama : form.jenis_surat,
keperluan: form.keperluan,
keterangan: form.keterangan,
extra_data: Object.assign({}, form.extra_data || {})
});
$q.notify({ type: 'positive', message: 'Pengajuan surat berhasil dikirim ke pengurus RT.' });
createDialog.value = false;
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
function openProcessDialog(row) {
Object.assign(procForm, {
id: row.id,
template_id: row.template_id || '',
jenis_surat: row.jenis_surat,
nama_pemohon: row.nama_pemohon,
no_rumah: row.no_rumah,
keperluan: row.keperluan,
nomor_surat: row.nomor_surat || '',
status: row.status === 'Diajukan' ? 'Disetujui' : row.status,
catatan_admin: row.catatan_admin || '',
generate_pdf: true,
include_ttd: true
});
processDialog.value = true;
}
async function submitProcess() {
saving.value = true;
try {
if (procForm.status === 'Disetujui' && procForm.generate_pdf) {
const approved = await SiwargaAPI.call('processSurat', Object.assign({}, procForm, { generate_pdf: false }));
const srcRow = suratList.value.find(x => String(x.id) === String(procForm.id)) || {};
const mergedItem = Object.assign({}, srcRow, approved || {});
let pdfFilePayload = null;
try {
const doc = await buildSuratJsPdfDoc(mergedItem, Boolean(procForm.include_ttd));
const b64 = String(doc.output('datauristring')).split(',')[1] || '';
const safeName = ('Surat_' + (mergedItem.nomor_surat || mergedItem.id) + '_' + (mergedItem.nama_pemohon || 'Warga')).replace(/[^a-zA-Z0-9_-]+/g, '_');
pdfFilePayload = {
fileName: safeName + '.pdf',
mimeType: 'application/pdf',
base64Data: 'data:application/pdf;base64,' + b64
};
} catch (pdfErr) {
pdfFilePayload = null;
}
await SiwargaAPI.call('processSurat', Object.assign({}, procForm, {
nomor_surat: mergedItem.nomor_surat || procForm.nomor_surat,
generate_pdf: true,
pdfFilePayload: pdfFilePayload
}));
} else {
await SiwargaAPI.call('processSurat', Object.assign({}, procForm));
}
$q.notify({ type: 'positive', message: 'Status surat diperbarui & PDF resmi tersimpan ke Google Drive.' });
processDialog.value = false;
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
function openPreview(row, overrideTpl, overrideCfg) {
previewOverrideTpl.value = overrideTpl || null;
previewOverrideSettings.value = overrideCfg || null;
previewItem.value = row;
previewIncludeTtd.value = true;
previewDialog.value = true;
ensureSigAssetsLoaded();
}
async function openSecureSuratPdf(row) {
if (!row) return;
try {
await SiwargaAPI.openPrivateDriveFile(row.file_pdf_id, row.file_pdf_url, (row.jenis_surat || 'Surat') + ' — ' + (row.nama_pemohon || ''));
} catch (err) {
$q.notify({ type: 'negative', message: err.message || 'Gagal membuka PDF surat.' });
}
}
function printSurat() {
window.print();
}
function deleteSurat(row) {
$q.dialog({ title: 'Hapus Pengajuan Surat?', message: 'Hapus surat ' + row.jenis_surat + ' milik ' + row.nama_pemohon + '?', cancel: true }).onOk(async () => {
try {
await SiwargaAPI.call('deleteSurat', { id: row.id });
$q.notify({ type: 'positive', message: 'Data surat dihapus.' });
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
});
}
function syncIdentityDraftFromActive() {
const cfg = getEffectiveSettings();
Object.assign(identityDraft, {
nama_rt: String(cfg.nama_rt || ''),
nama_lingkungan: String(cfg.nama_lingkungan || ''),
ketua_rt: String(cfg.ketua_rt || ''),
ketua_rw: String(cfg.ketua_rw || ''),
sekretaris_rt: String(cfg.sekretaris_rt || ''),
alamat_sekretariat: String(cfg.alamat_sekretariat || ''),
kelurahan: String(cfg.kelurahan || ''),
kota: String(cfg.kota || ''),
kode_pos: String(cfg.kode_pos || '')
});
}
function openTemplateManager() {
templatesDraft.value = JSON.parse(JSON.stringify(templatesList.value || []));
if (!templatesDraft.value.length) {
templatesDraft.value = JSON.parse(JSON.stringify(SiwargaAPI.DEFAULT_SURAT_TEMPLATES || []));
}
syncIdentityDraftFromActive();
selectTemplateForEdit(0);
templateMgrDialog.value = true;
}
function openTemplateManagerFromProcess() {
identityPanelOpen.value = true;
openTemplateManager();
}
function selectTemplateForEdit(idx) {
selectedTplIndex.value = Math.max(0, Math.min(idx, templatesDraft.value.length - 1));
const cur = templatesDraft.value[selectedTplIndex.value];
editingKetentuanText.value = cur && Array.isArray(cur.ketentuan) ? cur.ketentuan.join('\n') : '';
}
function focusNewTemplateEditor() {
identityPanelOpen.value = false;
nextTick(() => {
try {
const listEl = tplListRef.value && tplListRef.value.$el ? tplListRef.value.$el : tplListRef.value;
if (listEl && typeof listEl.scrollTop === 'number') listEl.scrollTop = 0;
} catch (e) {}
try {
const edEl = tplEditorRef.value;
if (edEl && typeof edEl.scrollIntoView === 'function') {
edEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
} catch (e) {}
setTimeout(() => {
try {
if (tplNamaInputRef.value && typeof tplNamaInputRef.value.focus === 'function') {
tplNamaInputRef.value.focus();
if (typeof tplNamaInputRef.value.select === 'function') tplNamaInputRef.value.select();
}
} catch (e) {}
}, 120);
});
}
function addNewTemplate() {
const num = templatesDraft.value.length + 1;
templatesDraft.value.unshift({
id: 'surat_baru_' + Date.now().toString(36),
nama: 'Surat Keterangan Baru ' + num,
judul: 'SURAT KETERANGAN',
nomor_format: 'rt_rw',
pembuka: 'Yang bertanda tangan di bawah ini, Pengurus RT.{rt2} RW.{rw2}, {kelurahan}, {kota}, dengan ini menerangkan bahwa:',
indent_pembuka: true,
bio_fields: [
{ key: 'nama', label: 'Nama' },
{ key: 'nik', label: 'NIK' },
{ key: 'ttl', label: 'Tempat / Tgl. Lahir' },
{ key: 'jk', label: 'Jenis Kelamin' },
{ key: 'agama', label: 'Agama' },
{ key: 'pekerjaan', label: 'Pekerjaan' },
{ key: 'alamat', label: 'Alamat' }
],
section_title: '',
section_bold: false,
custom_fields: [],
show_keperluan_row: false,
keperluan_label: 'Maksud / Keperluan',
keperluan_placeholder: 'Tuliskan keperluan pengajuan surat',
keperluan_required: true,
isi_paragraf: 'Orang tersebut di atas adalah benar-benar warga RT.{rt2} RW.{rw2} {kelurahan}. Surat keterangan ini dibuat untuk keperluan {keperluan}.',
indent_isi: true,
ketentuan: [],
penutup: 'Demikian surat keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.',
ttd_kiri: 'ketua_rw',
aktif: true,
_isNew: true
});
selectTemplateForEdit(0);
focusNewTemplateEditor();
$q.notify({
type: 'info',
icon: 'fiber_new',
message: 'Format surat baru ditambahkan di urutan paling atas (berlabel BARU). Silakan ubah nama & isinya lalu klik Simpan Semua.'
});
}
function duplicateTemplate(idx) {
const src = templatesDraft.value[idx];
if (!src) return;
const copy = JSON.parse(JSON.stringify(src));
copy.id = (src.id || 'tpl') + '_copy_' + Date.now().toString(36).slice(-4);
copy.nama = (src.nama || 'Template') + ' (Salinan)';
copy._isNew = true;
templatesDraft.value.splice(idx + 1, 0, copy);
selectTemplateForEdit(idx + 1);
focusNewTemplateEditor();
$q.notify({
type: 'info',
icon: 'content_copy',
message: 'Template berhasil diduplikat (berlabel BARU). Silakan sesuaikan lalu klik Simpan Semua.'
});
}
function removeTemplate(idx) {
if (templatesDraft.value.length <= 1) return;
const nm = templatesDraft.value[idx]?.nama || 'template ini';
$q.dialog({ title: 'Hapus Template Surat?', message: 'Hapus template "' + nm + '" dari daftar? (Perubahan berlaku setelah klik Simpan Semua Template)', cancel: true }).onOk(() => {
templatesDraft.value.splice(idx, 1);
selectTemplateForEdit(Math.min(idx, templatesDraft.value.length - 1));
});
}
function moveTemplate(idx, dir) {
const target = idx + dir;
if (target < 0 || target >= templatesDraft.value.length) return;
const arr = templatesDraft.value;
const tmp = arr[idx];
arr[idx] = arr[target];
arr[target] = tmp;
if (selectedTplIndex.value === idx) selectedTplIndex.value = target;
else if (selectedTplIndex.value === target) selectedTplIndex.value = idx;
}
function moveArrayItem(arr, idx, dir) {
const target = idx + dir;
if (!Array.isArray(arr) || target < 0 || target >= arr.length) return;
const tmp = arr[idx];
arr[idx] = arr[target];
arr[target] = tmp;
}
function addBioFieldRow() {
if (!editingTpl.value) return;
editingTpl.value.bio_fields.push({ key: 'nik', label: 'NIK' });
}
function onBioFieldKeyChange(bf, keyVal) {
const found = (SiwargaAPI.SURAT_BIO_FIELD_CATALOG || []).find(c => c.key === keyVal);
if (found) bf.label = found.label;
}
function addCustomFieldRow() {
if (!editingTpl.value) return;
const idx = editingTpl.value.custom_fields.length + 1;
editingTpl.value.custom_fields.push({
key: 'kolom_' + idx,
label: 'Kolom Tambahan ' + idx,
placeholder: '',
required: true,
display_mode: 'section'
});
}
function autoSyncCustomKey(cf, labelVal) {
if (!cf) return;
if (!cf.key || cf.key.indexOf('kolom_') === 0) {
const slug = String(labelVal || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 28);
if (slug) cf.key = slug;
}
}
function copyPlaceholderToken(tok) {
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(tok).then(() => {
$q.notify({ type: 'info', message: 'Variabel ' + tok + ' disalin — tempel di teks surat.', timeout: 1500 });
}).catch(() => {});
}
}
function previewEditingTemplate() {
if (!editingTpl.value) return;
const sampleW = wargaList.value[0] || {};
const sampleEx = {};
(editingTpl.value.custom_fields || []).forEach(cf => {
sampleEx[cf.key] = (cf.placeholder || 'Contoh ' + cf.label).replace(/^Contoh:\s*/i, '');
});
const sampleRow = {
id: 'CONTOH',
nomor_surat: '',
warga_id: sampleW.id || '',
kk_id: sampleW.kk_id || '',
nama_pemohon: sampleW.nama_lengkap || 'Budi Santoso',
nik_pemohon: sampleW.nik || '3674011234560001',
no_rumah: sampleW.no_rumah || 'B13',
jenis_surat: editingTpl.value.nama,
keperluan: (editingTpl.value.keperluan_placeholder || 'Administrasi Kelurahan').replace(/^Contoh:\s*/i, ''),
keterangan: '',
template_id: editingTpl.value.id,
extra_data: sampleEx,
created_at: new Date().toISOString()
};
openPreview(sampleRow, JSON.parse(JSON.stringify(editingTpl.value)), Object.assign({}, identityDraft));
}
async function saveIdentityOnly() {
savingTemplates.value = true;
try {
const res = await SiwargaAPI.call('saveSuratTemplates', {
identity: Object.assign({}, identityDraft)
});
if (res && res.identity) Object.assign(serverIdentity, res.identity);
const patch = (res && res.settings_patch) || Object.assign({}, identityDraft);
emit('settings-updated', Object.assign({}, props.settings || {}, patch));
$q.notify({ type: 'positive', message: 'Identitas RT/RW, Ketua RT, & Ketua RW berhasil diperbarui dan otomatis berlaku di seluruh surat.' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingTemplates.value = false;
}
}
async function saveAllTemplates() {
savingTemplates.value = true;
try {
const cleanTemplates = (templatesDraft.value || []).map(t => {
const c = Object.assign({}, t);
delete c._isNew;
return c;
});
const res = await SiwargaAPI.call('saveSuratTemplates', {
templates: cleanTemplates,
identity: Object.assign({}, identityDraft)
});
templatesList.value = (res && res.templates) || templatesDraft.value;
if (res && res.identity) Object.assign(serverIdentity, res.identity);
const patch = Object.assign(
{},
(res && res.settings_patch) || {},
res && res.surat_templates_json !== undefined ? { surat_templates_json: res.surat_templates_json } : {}
);
emit('settings-updated', Object.assign({}, props.settings || {}, patch));
$q.notify({ type: 'positive', message: 'Identitas Pejabat & Master Template Surat (' + templatesList.value.length + ' format) berhasil disimpan.' });
templateMgrDialog.value = false;
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingTemplates.value = false;
}
}
function confirmResetDefaultTemplates() {
$q.dialog({
title: 'Reset ke 10 Format Resmi Bawaan?',
message: 'Semua perubahan kustom akan dikembalikan ke 10 format resmi dari folder format surat (KTP, KK, SKCK, Domisili, Pengantar Tempat Tinggal, SKU, SKTM, Pindah, Izin Keramaian, Pengantar Umum). Lanjutkan?',
cancel: true
}).onOk(async () => {
savingTemplates.value = true;
try {
const res = await SiwargaAPI.call('saveSuratTemplates', { reset_default: true });
templatesList.value = (res && res.templates) || SiwargaAPI.DEFAULT_SURAT_TEMPLATES;
templatesDraft.value = JSON.parse(JSON.stringify(templatesList.value));
selectTemplateForEdit(0);
if (res && res.surat_templates_json !== undefined) {
emit('settings-updated', Object.assign({}, props.settings || {}, { surat_templates_json: res.surat_templates_json }));
}
$q.notify({ type: 'positive', message: 'Berhasil mengembalikan 10 template format surat resmi.' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingTemplates.value = false;
}
});
}
onMounted(() => {
loadData();
ensureSigAssetsLoaded();
});
return {
isAdmin, loading, saving, exportingPdf, search, filterStatus, mobileLimit, columns, filteredSurat,
activeTemplateOptions, selectedCreateTemplate, wargaOptions, filteredWargaOptions, filterWargaSelect,
createDialog, form, processDialog, procForm, procNomorPlaceholder,
previewDialog, previewItem, previewIncludeTtd, previewRender,
logoTangsel: SiwargaAPI.LOGO_TANGSEL_DATA_URL, logoRtSrc, stempelSrc, ttdKetuaSrc, ttdSek1Src, ttdSek2Src,
sekretarisDisplayName, previewSigImgStyle, getTemplateBadgeLabel, getExtraSummary,
statusColor, statusBorderHex, onSelectTemplate, openCreateDialog, submitCreate,
openProcessDialog, submitProcess, openPreview, openSecureSuratPdf, downloadSuratPdf, printSurat, deleteSurat,
templateMgrDialog, savingTemplates, templatesDraft, selectedTplIndex, editingTpl, editingKetentuanText,
tplListRef, tplEditorRef, tplNamaInputRef,
identityPanelOpen, identityDraft, activeIdentitySummary, nomorFormatOptions, openTemplateManagerFromProcess, saveIdentityOnly,
bioCatalogOptions, availableVarChips, openTemplateManager, selectTemplateForEdit, addNewTemplate,
duplicateTemplate, removeTemplate, moveTemplate, moveArrayItem, addBioFieldRow, onBioFieldKeyChange,
addCustomFieldRow, autoSyncCustomKey, copyPlaceholderToken, previewEditingTemplate, saveAllTemplates,
confirmResetDefaultTemplates, formatDateID: SiwargaAPI.formatDateID
};
}
};