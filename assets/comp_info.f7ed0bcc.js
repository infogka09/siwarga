window.CompInfo = {
props: ['user', 'settings', 'openPopupEditor'],
emits: ['settings-updated', 'preview-popup', 'clear-open-popup-editor'],
template: `
<div><div class="row items-center justify-between q-mb-md q-col-gutter-sm no-print"><div class="col-12 col-sm"><div class="text-subtitle1 text-sm-h6 text-weight-bold text-grey-9">Informasi &amp; Pengumuman RT</div><div class="text-caption text-grey-6">Pengumuman warga, dokumentasi kegiatan, arsip berita lama, dan bagan struktur organisasi RT</div></div><div class="col-12 col-sm-auto row items-center q-gutter-xs"><q-btn
v-if="canEditOrg"
:outline="!popupSummary.enabled"
:unelevated="popupSummary.enabled"
no-caps
:color="popupSummary.enabled ? 'amber-9' : 'teal-9'"
icon="notifications_active"
:class="$q.screen.lt.sm ? 'full-width' : ''"
@click="openPopupEditorDialog"
><span>Pop-Up Ketua RT</span><q-badge :color="popupSummary.enabled ? 'positive' : 'grey-6'" class="q-ml-xs text-weight-bold">
{{ popupSummary.enabled ? 'AKTIF' : 'OFF' }}
</q-badge></q-btn><q-btn v-if="canManage && activeTab !== 'struktur'" unelevated no-caps color="teal-8" icon="campaign" label="Buat Pengumuman" :class="$q.screen.lt.sm ? 'full-width' : ''" @click="openForm()" /><q-btn v-else-if="canEditOrg && activeTab === 'struktur'" unelevated no-caps color="teal-8" icon="person_add" label="Tambah Pengurus" :class="$q.screen.lt.sm ? 'full-width' : ''" @click="openOrgMemberDialog()" /></div></div><q-card flat class="surface-card q-mb-md no-print"><q-tabs
v-model="activeTab"
dense align="left"
active-color="teal-8" indicator-color="teal-8"
class="text-grey-7 q-px-sm q-pt-xs"
mobile-arrows outside-arrows
><q-tab name="aktif" icon="campaign" no-caps><div class="row items-center q-gutter-xs"><span>Berita &amp; Info Terbaru ({{ activeNewsList.length }})</span><q-badge v-if="unreadNewCount > 0" color="deep-orange-7" rounded>{{ unreadNewCount }} Baru</q-badge></div></q-tab><q-tab name="arsip" icon="inventory_2" no-caps :label="'Arsip Berita Lama (' + archivedNewsList.length + ')'" /><q-tab name="struktur" icon="account_tree" no-caps label="Struktur Organisasi RT" /></q-tabs><q-separator v-if="activeTab !== 'struktur'" /><div v-if="activeTab !== 'struktur'" class="q-pa-sm q-pa-sm-md"><div class="row q-col-gutter-sm items-center"><div class="col-12 col-sm-6 col-md-5"><q-input v-model="search" outlined dense clearable bg-color="white" placeholder="Cari judul atau isi pengumuman..."><template #prepend><q-icon name="search" /></template></q-input></div><div class="col-12 col-sm-4 col-md-3"><q-select v-model="filterKategori" :options="['Semua', 'Umum', 'Kegiatan', 'Keamanan', 'Kebersihan', 'Keuangan', 'Darurat']" outlined dense bg-color="white" label="Kategori" /></div><div v-if="activeTab === 'aktif' && unreadNewCount > 0" class="col-12 col-sm-auto"><q-btn flat dense no-caps size="sm" color="teal-8" icon="done_all" label="Tandai Semua Dibaca" @click="markAllAsRead" /></div></div><div v-if="activeTab === 'arsip'" class="q-mt-sm q-pa-xs q-px-sm rounded-borders bg-blue-grey-1 text-blue-grey-9 text-caption"><q-icon name="info" size="15px" class="q-mr-xs" />
Menampilkan pengumuman yang <strong>diarsipkan oleh Pengurus RT</strong> atau berita lama yang berusia <strong>lebih dari 30 hari</strong> (kecuali yang disematkan).
</div></div></q-card><template v-if="activeTab !== 'struktur'"><div v-if="loading" class="text-center q-pa-xl"><q-spinner color="teal-8" size="36px" /></div><div v-else class="row q-col-gutter-md"><div v-for="item in filteredList" :key="item.id" class="col-12 col-md-6"><q-card
flat
v-ripple
class="surface-card full-height column justify-between cursor-pointer"
:style="cardAccentStyle(item)"
@click="openReadDialog(item)"
><q-card-section class="q-pb-sm"><div class="row items-center justify-between no-wrap q-gutter-xs q-mb-sm"><div class="row wrap items-center q-gutter-xs"><q-badge v-if="isNewBadgeVisible(item)" color="deep-orange-7" class="text-weight-bold"><q-icon name="fiber_new" size="14px" class="q-mr-xs" />BARU
</q-badge><q-badge v-if="item.sumber_kegiatan_id" color="indigo-7"><q-icon name="event_available" size="12px" class="q-mr-xs" />Dokumentasi Kegiatan
</q-badge><q-badge v-if="isArchivedItem(item)" color="blue-grey-6"><q-icon name="inventory_2" size="12px" class="q-mr-xs" />{{ item.status === 'Arsip' ? 'Arsip' : 'Arsip Otomatis' }}
</q-badge><q-badge v-if="isPinned(item)" color="teal-8"><q-icon name="push_pin" size="12px" class="q-mr-xs" />Disematkan
</q-badge><q-badge :color="priorityColor(item.prioritas)">{{ item.prioritas }}</q-badge><q-chip dense size="sm" color="grey-2" text-color="grey-8" class="q-ma-none">{{ item.kategori }}</q-chip></div><div class="text-right" style="white-space: nowrap;"><div class="text-caption text-grey-7 text-weight-medium">{{ formatDateID(item.tanggal_publish) }}</div><div class="text-caption" :class="isRecentInfo(item) ? 'text-deep-orange-8 text-weight-bold' : 'text-grey-5'" style="font-size: 10.5px;">
{{ formatRelativeAge(item.tanggal_publish) }}
</div></div></div><div class="row items-start no-wrap q-gutter-sm"><div class="col"><div class="text-subtitle1 text-weight-bold text-grey-9 q-mb-xs" style="line-height: 1.3;"><span v-if="isUnreadNews(item) && !isArchivedItem(item)" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#ea580c;margin-right:6px;vertical-align:middle;"></span>
{{ item.judul }}
</div><div
class="text-body2 text-grey-8"
style="white-space: pre-line; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.5;"
>{{ item.isi }}</div></div><div v-if="getCardCoverUrl(item)" class="col-auto relative-position"><img
:src="getCardCoverUrl(item)"
alt="Foto pengumuman"
style="width: 76px; height: 76px; object-fit: cover; border-radius: 8px; border: 1px solid #e2e8f0; background: #f8fafc;"
/><q-badge
v-if="(item.galeri_foto || []).length > 1"
color="indigo-9"
style="position: absolute; right: 4px; bottom: 4px; font-size: 10px;"
>
+{{ item.galeri_foto.length - 1 }}
</q-badge></div></div><div v-if="(item.galeri_foto || []).length" class="q-mt-sm row items-center q-gutter-xs text-caption text-indigo-9 text-weight-medium"><q-icon name="photo_library" size="15px" /><span>{{ item.galeri_foto.length }} foto dokumentasi kegiatan (klik untuk lihat galeri)</span></div><div v-else-if="item.lampiran_url" class="q-mt-sm row items-center q-gutter-xs text-caption text-teal-9"><q-icon :name="isImageLampiran(item) ? 'image' : 'attach_file'" size="15px" /><span class="ellipsis">{{ item.lampiran_nama || 'Lampiran tersedia (klik untuk lihat)' }}</span></div><div v-else-if="item.sumber_kegiatan_id && canManage" class="q-mt-sm row items-center q-gutter-xs text-caption text-amber-10"><q-icon name="add_a_photo" size="15px" /><span>Belum ada foto dokumentasi — klik untuk menambahkan foto kegiatan</span></div><div class="q-mt-sm q-pt-xs row items-center wrap" style="gap: 5px; border-top: 1px dashed #e2e8f0;" @click.stop><button
v-for="opt in reactionOptions"
:key="opt.key"
type="button"
class="row items-center no-wrap cursor-pointer"
:disabled="reactingId === item.id"
:style="getMyReaction(item) === opt.key
? 'background: var(--siwarga-primary-soft2, #ccfbf1); border: 1.5px solid var(--siwarga-primary, #0f766e); color: var(--siwarga-primary-dark, #115e59); border-radius: 999px; padding: 2px 8px; font-size: 13px; line-height: 1.3; font-weight: 700; transition: all .15s;'
: (getReactionCount(item, opt.key) > 0
? 'background: #f1f5f9; border: 1px solid #cbd5e1; color: #334155; border-radius: 999px; padding: 2px 8px; font-size: 13px; line-height: 1.3; font-weight: 600; transition: all .15s;'
: 'background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; border-radius: 999px; padding: 2px 6px; font-size: 13px; line-height: 1.3; opacity: 0.85; transition: all .15s;')"
@click.stop="toggleReaction(item, opt.key)"
><span>{{ opt.emoji }}</span><span v-if="getReactionCount(item, opt.key) > 0" style="margin-left: 4px; font-size: 11px;">{{ getReactionCount(item, opt.key) }}</span><q-tooltip>{{ getReactionTooltip(item, opt) }}</q-tooltip></button><span
v-if="getTotalReactions(item) > 0"
class="text-caption text-teal-9 cursor-pointer q-ml-xs"
style="font-size: 11px;"
@click.stop="openReadDialog(item)"
>
({{ getTotalReactions(item) }} reaksi)
</span></div></q-card-section><q-separator /><q-card-actions class="q-px-md q-py-xs justify-between"><div class="text-caption text-grey-6 ellipsis">
Oleh: <strong>{{ item.penulis }}</strong><span v-if="isReadByMe(item) && !isArchivedItem(item)" class="text-teal-7 q-ml-xs">· Dibaca</span></div><div class="row items-center q-gutter-xs no-wrap"><q-btn flat dense no-caps size="sm" color="teal-8" label="Baca" icon-right="chevron_right" @click.stop="openReadDialog(item)" /><template v-if="canManage"><q-btn flat dense round size="sm" icon="add_a_photo" color="teal-9" @click.stop="openReadDialog(item)"><q-tooltip>Tambah / Kelola Foto Kegiatan</q-tooltip></q-btn><q-btn
v-if="!isManuallyArchived(item)"
flat dense round size="sm" icon="archive" color="blue-grey-7"
@click.stop="toggleArchiveItem(item, true)"
><q-tooltip>Pindahkan ke Arsip</q-tooltip></q-btn><q-btn
v-else
flat dense round size="sm" icon="unarchive" color="teal-8"
@click.stop="toggleArchiveItem(item, false)"
><q-tooltip>Pulihkan ke Berita Aktif</q-tooltip></q-btn><q-btn flat dense round size="sm" icon="edit" color="indigo-7" @click.stop="openForm(item)"><q-tooltip>Edit Pengumuman</q-tooltip></q-btn><q-btn v-if="isAdmin" flat dense round size="sm" icon="delete" color="negative" @click.stop="deleteItem(item)"><q-tooltip>Hapus Pengumuman</q-tooltip></q-btn></template></div></q-card-actions></q-card></div><div v-if="!filteredList.length" class="col-12"><q-card flat class="surface-card q-pa-xl text-center text-grey-6"><q-icon :name="activeTab === 'arsip' ? 'inventory_2' : 'campaign'" size="44px" color="grey-4" /><div class="q-mt-sm">
{{ activeTab === 'arsip' ? 'Belum ada berita lama di dalam Arsip.' : 'Belum ada pengumuman terbaru yang sesuai filter.' }}
</div></q-card></div></div></template><template v-else><div v-if="orgLoading" class="text-center q-pa-xl"><q-spinner color="teal-8" size="36px" /></div><q-card v-else flat class="surface-card q-pa-md q-pa-sm-lg"><div class="row items-center justify-between q-col-gutter-md q-mb-md"><div class="col-12 col-md row items-center no-wrap" style="gap: 14px;"><siwarga-logo :src="settings && settings.logo_url" :size="54" variant="color" /><div style="min-width: 0;"><div class="row items-center q-gutter-xs"><div class="text-subtitle1 text-sm-h6 text-weight-bolder text-teal-10 leading-tight">{{ orgData.judul || 'Struktur Organisasi Pengurus RT' }}</div><q-badge v-if="orgData.periode" color="teal-8" class="q-px-sm q-py-xs">Periode {{ orgData.periode }}</q-badge></div><div class="text-caption text-grey-7 q-mt-xs">
{{ orgData.subjudul || [settings && settings.nama_rt, settings && settings.nama_lingkungan].filter(Boolean).join(' · ') }}
</div></div></div><div class="col-12 col-md-auto row wrap items-center q-gutter-xs no-print"><q-btn outline dense no-caps size="sm" color="teal-9" icon="print" label="Cetak Bagan" class="q-px-sm" @click="printOrgChart" /><template v-if="canEditOrg"><q-btn outline dense no-caps size="sm" color="indigo-8" icon="edit_note" label="Edit Info &amp; Periode" class="q-px-sm" @click="openOrgMetaDialog" /><q-btn outline dense no-caps size="sm" color="blue-grey-8" icon="sync" label="Sinkron Default" class="q-px-sm" :loading="orgSaving" @click="confirmResetOrgDefault"><q-tooltip>Isi cepat struktur dari Pengaturan RT &amp; daftar akun Pengurus aktif</q-tooltip></q-btn></template></div></div><div v-if="canEditOrg" class="q-mb-md q-pa-xs q-px-sm rounded-borders bg-teal-1 text-teal-10 text-caption row items-center justify-between q-gutter-xs no-print"><div><q-icon name="admin_panel_settings" size="16px" class="q-mr-xs" /><strong>Akses Edit Aktif (Superadmin / Ketua RT):</strong> Klik tombol kamera/edit/hapus/geser pada tiap kartu pengurus, atau klik <strong>Tambah Pengurus</strong> untuk menambah jabatan baru.
</div></div><div v-else-if="canUpdateOrgPhoto" class="q-mb-md q-pa-xs q-px-sm rounded-borders bg-indigo-1 text-indigo-10 text-caption row items-center justify-between q-gutter-xs no-print"><div><q-icon name="photo_camera" size="16px" class="q-mr-xs" /><strong>Akses Pengurus RT:</strong> Anda dapat memperbarui foto profil di Bagan Struktur Organisasi dengan menekan ikon <strong>kamera</strong> pada kartu pengurus.
</div></div><div class="org-chart-canvas"><template v-if="orgPenasehat.length"><div class="text-center"><div class="org-tier-label bg-blue-grey-1 text-blue-grey-9"><q-icon name="shield" size="13px" /> Penasehat / Pembina
</div></div><div class="row justify-center q-col-gutter-md"><div v-for="(m, idx) in orgPenasehat" :key="m.id" class="col-12 col-sm-6 col-md-4" style="max-width: 340px;"><div class="org-node-card org-node-penasehat cursor-pointer text-center" @click="openOrgDetail(m)"><div v-if="canEditOrg || canUpdateOrgPhoto" class="row justify-end q-gutter-xs no-print" style="margin: -4px -4px 4px 0;" @click.stop><q-btn v-if="canUpdateOrgPhoto" flat dense round size="xs" icon="photo_camera" color="teal-8" @click="openOrgQuickPhotoDialog(m)"><q-tooltip>Ubah Foto Profil</q-tooltip></q-btn><template v-if="canEditOrg"><q-btn v-if="idx > 0" flat dense round size="xs" icon="chevron_left" color="grey-7" @click="moveOrgMember(m, -1)"><q-tooltip>Geser Kiri</q-tooltip></q-btn><q-btn v-if="idx < orgPenasehat.length - 1" flat dense round size="xs" icon="chevron_right" color="grey-7" @click="moveOrgMember(m, 1)"><q-tooltip>Geser Kanan</q-tooltip></q-btn><q-btn flat dense round size="xs" icon="edit" color="indigo-7" @click="openOrgMemberDialog(m)"><q-tooltip>Edit Pengurus</q-tooltip></q-btn><q-btn flat dense round size="xs" icon="delete" color="negative" @click="deleteOrgMember(m)"><q-tooltip>Hapus</q-tooltip></q-btn></template></div><q-avatar size="58px" color="blue-grey-7" text-color="white" class="text-subtitle1 text-weight-bold shadow-1 overflow-hidden q-mb-xs"><img v-if="m.foto_url" :src="getPhotoPreviewUrl({ url: m.foto_url, id: m.foto_id })" alt="Foto pengurus" style="width:100%;height:100%;object-fit:cover;" /><span v-else>{{ getInitials(m.nama) }}</span></q-avatar><div><q-badge color="blue-grey-7" class="q-px-sm">{{ m.jabatan }}</q-badge></div><div class="text-subtitle1 text-weight-bold text-grey-9 q-mt-xs leading-tight">{{ m.nama || '-' }}</div><div v-if="m.no_rumah" class="text-caption text-grey-6">Rumah {{ m.no_rumah }}</div><div v-if="m.tugas" class="text-caption text-grey-7 q-mt-xs" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">{{ m.tugas }}</div><div v-if="m.no_hp" class="q-mt-xs no-print" @click.stop><q-btn flat dense no-caps size="xs" color="green-8" icon="chat" :label="m.no_hp" type="a" :href="buildWaUrl(m.no_hp)" target="_blank" /></div></div></div></div><div v-if="orgKetua.length || orgInti.length || orgSeksi.length" class="org-connector-dashed"></div></template><template v-if="orgKetua.length"><div class="text-center"><div class="org-tier-label bg-teal-1 text-teal-10"><q-icon name="workspace_premium" size="14px" /> Pimpinan RT
</div></div><div class="row justify-center q-col-gutter-md"><div v-for="(m, idx) in orgKetua" :key="m.id" class="col-12 col-sm-8 col-md-5" style="max-width: 380px;"><div class="org-node-card org-node-ketua cursor-pointer text-center" @click="openOrgDetail(m)"><div v-if="canEditOrg || canUpdateOrgPhoto" class="row justify-end q-gutter-xs no-print" style="margin: -4px -4px 4px 0;" @click.stop><q-btn v-if="canUpdateOrgPhoto" flat dense round size="xs" icon="photo_camera" color="teal-8" @click="openOrgQuickPhotoDialog(m)"><q-tooltip>Ubah Foto Profil</q-tooltip></q-btn><template v-if="canEditOrg"><q-btn v-if="idx > 0" flat dense round size="xs" icon="chevron_left" color="grey-7" @click="moveOrgMember(m, -1)"><q-tooltip>Geser Kiri</q-tooltip></q-btn><q-btn v-if="idx < orgKetua.length - 1" flat dense round size="xs" icon="chevron_right" color="grey-7" @click="moveOrgMember(m, 1)"><q-tooltip>Geser Kanan</q-tooltip></q-btn><q-btn flat dense round size="xs" icon="edit" color="indigo-7" @click="openOrgMemberDialog(m)"><q-tooltip>Edit Pengurus</q-tooltip></q-btn><q-btn flat dense round size="xs" icon="delete" color="negative" @click="deleteOrgMember(m)"><q-tooltip>Hapus</q-tooltip></q-btn></template></div><q-avatar size="72px" color="teal-8" text-color="white" class="text-h6 text-weight-bold shadow-2 overflow-hidden q-mb-xs" style="border: 3px solid #ffffff;"><img v-if="m.foto_url" :src="getPhotoPreviewUrl({ url: m.foto_url, id: m.foto_id })" alt="Foto Ketua RT" style="width:100%;height:100%;object-fit:cover;" /><span v-else>{{ getInitials(m.nama) }}</span></q-avatar><div><q-badge color="teal-9" class="q-px-md q-py-xs text-weight-bold">{{ m.jabatan }}</q-badge></div><div class="text-h6 text-weight-bolder text-grey-9 q-mt-xs leading-tight">{{ m.nama || '-' }}</div><div v-if="m.no_rumah" class="text-caption text-teal-9 text-weight-medium">Rumah {{ m.no_rumah }}</div><div v-if="m.tugas" class="text-caption text-grey-7 q-mt-xs" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">{{ m.tugas }}</div><div v-if="m.no_hp" class="q-mt-xs no-print" @click.stop><q-btn outline dense no-caps size="xs" color="green-8" icon="chat" :label="'WA: ' + m.no_hp" class="q-px-sm" type="a" :href="buildWaUrl(m.no_hp)" target="_blank" /></div></div></div></div><div v-if="orgInti.length || orgSeksi.length" class="org-connector-v"></div></template><template v-if="orgInti.length"><div class="text-center"><div class="org-tier-label bg-indigo-1 text-indigo-10"><q-icon name="groups" size="14px" /> Pengurus Inti (Sekretaris &amp; Bendahara)
</div></div><div :class="orgInti.length > 1 ? 'org-branch-wrap' : ''"><div class="row justify-center q-col-gutter-md"><div
v-for="(m, idx) in orgInti"
:key="m.id"
class="col-12 col-sm-6 col-md-4 col-lg-3"
:class="orgInti.length > 1 ? 'org-branch-item' : ''"
><div class="org-node-card org-node-inti full-height column justify-between cursor-pointer text-center" @click="openOrgDetail(m)"><div><div v-if="canEditOrg || canUpdateOrgPhoto" class="row justify-end q-gutter-xs no-print" style="margin: -4px -4px 4px 0;" @click.stop><q-btn v-if="canUpdateOrgPhoto" flat dense round size="xs" icon="photo_camera" color="teal-8" @click="openOrgQuickPhotoDialog(m)"><q-tooltip>Ubah Foto Profil</q-tooltip></q-btn><template v-if="canEditOrg"><q-btn v-if="idx > 0" flat dense round size="xs" icon="chevron_left" color="grey-7" @click="moveOrgMember(m, -1)"><q-tooltip>Geser Kiri</q-tooltip></q-btn><q-btn v-if="idx < orgInti.length - 1" flat dense round size="xs" icon="chevron_right" color="grey-7" @click="moveOrgMember(m, 1)"><q-tooltip>Geser Kanan</q-tooltip></q-btn><q-btn flat dense round size="xs" icon="edit" color="indigo-7" @click="openOrgMemberDialog(m)"><q-tooltip>Edit Pengurus</q-tooltip></q-btn><q-btn flat dense round size="xs" icon="delete" color="negative" @click="deleteOrgMember(m)"><q-tooltip>Hapus</q-tooltip></q-btn></template></div><q-avatar size="58px" color="indigo-8" text-color="white" class="text-subtitle1 text-weight-bold shadow-1 overflow-hidden q-mb-xs"><img v-if="m.foto_url" :src="getPhotoPreviewUrl({ url: m.foto_url, id: m.foto_id })" alt="Foto pengurus" style="width:100%;height:100%;object-fit:cover;" /><span v-else>{{ getInitials(m.nama) }}</span></q-avatar><div><q-badge color="indigo-8" class="q-px-sm">{{ m.jabatan }}</q-badge></div><div class="text-subtitle1 text-weight-bold text-grey-9 q-mt-xs leading-tight">{{ m.nama || '-' }}</div><div v-if="m.no_rumah" class="text-caption text-grey-6">Rumah {{ m.no_rumah }}</div><div v-if="m.tugas" class="text-caption text-grey-7 q-mt-xs" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">{{ m.tugas }}</div></div><div v-if="m.no_hp" class="q-mt-xs no-print" @click.stop><q-btn flat dense no-caps size="xs" color="green-8" icon="chat" :label="m.no_hp" type="a" :href="buildWaUrl(m.no_hp)" target="_blank" /></div></div></div></div></div><div v-if="orgSeksi.length" class="org-connector-v"></div></template><template v-if="orgSeksiGroups.length"><div class="text-center"><div class="org-tier-label bg-teal-1 text-teal-9"><q-icon name="diversity_3" size="14px" /> Koordinator Seksi / Bidang
</div></div><div :class="orgSeksiGroups.length > 1 ? 'org-branch-wrap' : ''"><div class="row justify-center q-col-gutter-md"><div
v-for="(g, gIdx) in orgSeksiGroups"
:key="g.key"
class="col-12 col-sm-6 col-md-4"
:class="orgSeksiGroups.length > 1 && gIdx < 3 ? 'org-branch-item' : ''"
><div class="org-node-card org-node-seksi full-height column justify-between"><div><div class="row items-center justify-between no-wrap q-mb-sm q-pb-xs" style="border-bottom: 1px solid #e2e8f0;"><div class="row items-center q-gutter-xs" style="min-width: 0;"><q-badge color="teal-8" class="q-py-xs q-px-sm" style="white-space: normal;">{{ g.label }}</q-badge><q-badge v-if="g.members.length > 1" color="teal-1" text-color="teal-9" class="text-weight-bold">{{ g.members.length }}</q-badge></div><div v-if="canEditOrg" class="row no-wrap no-print"><q-btn flat dense round size="xs" icon="person_add" color="teal-8" @click="openOrgMemberDialog(null, g.label, g.tugas)"><q-tooltip>Tambah Pengurus di {{ g.label }}</q-tooltip></q-btn><q-btn v-if="gIdx > 0" flat dense round size="xs" icon="chevron_left" color="grey-7" @click="moveOrgSeksiGroup(g.key, -1)"><q-tooltip>Geser Kelompok Kiri</q-tooltip></q-btn><q-btn v-if="gIdx < orgSeksiGroups.length - 1" flat dense round size="xs" icon="chevron_right" color="grey-7" @click="moveOrgSeksiGroup(g.key, 1)"><q-tooltip>Geser Kelompok Kanan</q-tooltip></q-btn></div></div><div
v-for="(m, mIdx) in g.members"
:key="m.id"
class="cursor-pointer rounded-borders q-pa-xs"
:style="mIdx > 0 ? 'border-top: 1px dashed #cbd5e1; margin-top: 8px; padding-top: 10px;' : ''"
@click="openOrgDetail(m)"
><div class="row items-start no-wrap q-gutter-sm"><q-avatar size="46px" color="teal-7" text-color="white" class="text-body2 text-weight-bold shadow-1 overflow-hidden"><img v-if="m.foto_url" :src="getPhotoPreviewUrl({ url: m.foto_url, id: m.foto_id })" alt="Foto seksi" style="width:100%;height:100%;object-fit:cover;" /><span v-else>{{ getInitials(m.nama) }}</span></q-avatar><div class="col" style="min-width: 0;"><div class="row items-start justify-between no-wrap"><div class="col" style="min-width: 0;"><div class="text-body1 text-weight-bold text-grey-9 leading-tight">{{ m.nama || '-' }}</div><div v-if="m.no_rumah" class="text-caption text-grey-6">Rumah {{ m.no_rumah }}</div></div><div v-if="canEditOrg || canUpdateOrgPhoto" class="row no-wrap no-print" @click.stop><q-btn v-if="canUpdateOrgPhoto" flat dense round size="xs" icon="photo_camera" color="teal-8" @click="openOrgQuickPhotoDialog(m)"><q-tooltip>Ubah Foto Profil</q-tooltip></q-btn><template v-if="canEditOrg"><q-btn v-if="g.members.length > 1 && mIdx > 0" flat dense round size="xs" icon="keyboard_arrow_up" color="grey-7" @click="moveOrgMember(m, -1)"><q-tooltip>Geser Atas</q-tooltip></q-btn><q-btn v-if="g.members.length > 1 && mIdx < g.members.length - 1" flat dense round size="xs" icon="keyboard_arrow_down" color="grey-7" @click="moveOrgMember(m, 1)"><q-tooltip>Geser Bawah</q-tooltip></q-btn><q-btn flat dense round size="xs" icon="edit" color="indigo-7" @click="openOrgMemberDialog(m)"><q-tooltip>Edit</q-tooltip></q-btn><q-btn flat dense round size="xs" icon="delete" color="negative" @click="deleteOrgMember(m)"><q-tooltip>Hapus</q-tooltip></q-btn></template></div></div><div v-if="m.no_hp" class="q-mt-xs no-print" @click.stop><q-btn flat dense no-caps size="xs" color="green-8" icon="chat" :label="m.no_hp" type="a" :href="buildWaUrl(m.no_hp)" target="_blank" /></div></div></div></div></div><div v-if="g.tugas" class="text-caption text-grey-7 q-mt-sm q-pt-xs" style="border-top: 1px solid #f1f5f9; display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">{{ g.tugas }}</div></div></div></div></div></template><div v-if="!(orgData.members || []).length" class="text-center text-grey-6 q-py-xl"><q-icon name="account_tree" size="48px" color="grey-4" /><div class="q-mt-sm">Belum ada data pengurus pada struktur organisasi RT.</div><q-btn v-if="canEditOrg" unelevated no-caps color="teal-8" icon="person_add" label="Tambah Pengurus Pertama" class="q-mt-md" @click="openOrgMemberDialog()" /></div></div><div v-if="orgData.catatan || orgData.updated_by" class="q-mt-md q-pt-sm row items-center justify-between q-gutter-xs text-caption text-grey-6" style="border-top: 1px dashed #cbd5e1;"><div v-if="orgData.catatan" class="text-grey-8">{{ orgData.catatan }}</div><div v-if="orgData.updated_by">
Terakhir diperbarui oleh <strong>{{ orgData.updated_by }}</strong><span v-if="orgData.updated_at"> ({{ formatDateID(orgData.updated_at) }})</span></div></div></q-card></template><q-dialog v-model="orgDetailDialog"><q-card style="width: 420px; max-width: 94vw; border-radius: 16px;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">Profil Pengurus RT</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="text-center q-pt-lg"><q-avatar size="92px" color="teal-8" text-color="white" class="text-h4 text-weight-bold shadow-2 overflow-hidden q-mb-sm" style="border: 3px solid var(--siwarga-primary-soft, #f0fdfa);"><img v-if="orgDetailItem.foto_url" :src="getPhotoPreviewUrl({ url: orgDetailItem.foto_url, id: orgDetailItem.foto_id })" alt="Foto pengurus" style="width:100%;height:100%;object-fit:cover;" /><span v-else>{{ getInitials(orgDetailItem.nama) }}</span></q-avatar><div><q-badge color="teal-9" class="q-px-md q-py-xs">{{ orgDetailItem.jabatan }}</q-badge></div><div class="text-h6 text-weight-bolder text-grey-9 q-mt-xs">{{ orgDetailItem.nama || '-' }}</div><div v-if="orgDetailItem.no_rumah" class="text-body2 text-grey-7">Rumah {{ orgDetailItem.no_rumah }}</div><div v-if="orgDetailItem.tugas" class="q-mt-md q-pa-sm rounded-borders bg-grey-1 text-body2 text-grey-8 text-left" style="border: 1px solid #e2e8f0;"><div class="text-caption text-weight-bold text-teal-9 q-mb-xs">Bidang Tugas &amp; Tanggung Jawab</div><div style="white-space: pre-line;">{{ orgDetailItem.tugas }}</div></div><div v-if="orgDetailItem.no_hp" class="q-mt-md"><q-btn
unelevated no-caps color="green-7" icon="chat"
:label="'Hubungi via WhatsApp (' + orgDetailItem.no_hp + ')'"
class="full-width"
type="a" :href="buildWaUrl(orgDetailItem.no_hp)" target="_blank"
/></div></q-card-section><q-card-actions align="right" class="q-px-md q-pb-md q-gutter-xs"><q-btn v-if="canUpdateOrgPhoto" outline dense no-caps color="teal-8" icon="photo_camera" label="Ubah Foto" class="q-px-sm" @click="orgDetailDialog = false; openOrgQuickPhotoDialog(orgDetailItem);" /><q-btn v-if="canEditOrg" outline dense no-caps color="indigo-8" icon="edit" label="Edit Data" class="q-px-sm" @click="orgDetailDialog = false; openOrgMemberDialog(orgDetailItem);" /><q-btn flat no-caps color="grey-8" label="Tutup" v-close-popup /></q-card-actions></q-card></q-dialog><q-dialog v-model="orgQuickPhotoDialog" persistent><q-card style="width: 420px; max-width: 94vw; border-radius: 16px;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold row items-center q-gutter-xs"><q-icon name="photo_camera" size="20px" /><span>Ubah Foto Profil Pengurus</span></div><q-btn flat round dense icon="close" :disable="orgQuickPhotoSaving" v-close-popup /></q-card-section><q-card-section class="text-center q-pt-lg"><input ref="orgQuickCamRef" type="file" accept="image/*" capture="user" style="display:none;" @change="onPickOrgQuickPhoto" /><input ref="orgQuickFileRef" type="file" accept="image/*" style="display:none;" @change="onPickOrgQuickPhoto" /><q-avatar size="104px" color="teal-8" text-color="white" class="text-h4 text-weight-bold shadow-2 overflow-hidden q-mb-sm" style="border: 3px solid var(--siwarga-primary-soft2, #ccfbf1);"><img v-if="orgQuickPhotoTarget.foto_url" :src="getPhotoPreviewUrl({ url: orgQuickPhotoTarget.foto_url, id: orgQuickPhotoTarget.foto_id })" alt="Foto pengurus" style="width:100%;height:100%;object-fit:cover;" /><span v-else>{{ getInitials(orgQuickPhotoTarget.nama) }}</span></q-avatar><div><q-badge color="teal-9" class="q-px-md q-py-xs">{{ orgQuickPhotoTarget.jabatan }}</q-badge></div><div class="text-subtitle1 text-weight-bold text-grey-9 q-mt-xs">{{ orgQuickPhotoTarget.nama || '-' }}</div><div v-if="orgQuickPhotoTarget.no_rumah" class="text-caption text-grey-6">Rumah {{ orgQuickPhotoTarget.no_rumah }}</div><div class="text-caption text-grey-7 q-mt-md q-mb-sm">
Pilih foto dari kamera atau galeri (otomatis dikompres &lt; 1 MB dan langsung tersimpan ke Bagan Struktur Organisasi).
</div><div class="row q-col-gutter-sm q-mt-xs"><div class="col-6"><q-btn unelevated no-caps color="teal-8" icon="photo_camera" label="Ambil Foto" class="full-width" :loading="orgQuickPhotoSaving" @click="triggerOrgQuickCam" /></div><div class="col-6"><q-btn outline no-caps color="indigo-8" icon="photo_library" label="Pilih Galeri" class="full-width" :loading="orgQuickPhotoSaving" @click="triggerOrgQuickFile" /></div></div><div v-if="orgQuickPhotoTarget.foto_url" class="q-mt-sm"><q-btn flat dense no-caps size="sm" color="negative" icon="delete_outline" label="Hapus Foto Saat Ini" :disable="orgQuickPhotoSaving" @click="removeOrgQuickPhoto" /></div></q-card-section><q-card-actions align="right" class="q-px-md q-pb-md"><q-btn flat no-caps color="grey-8" label="Tutup" :disable="orgQuickPhotoSaving" v-close-popup /></q-card-actions></q-card></q-dialog><q-dialog v-model="orgMemberDialog" persistent><q-card style="width: 540px; max-width: 96vw;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">{{ orgMemberForm.id ? 'Edit Pengurus RT' : 'Tambah Pengurus ke Bagan RT' }}</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section style="max-height: 78vh; overflow-y: auto;"><q-form @submit.prevent="submitOrgMember" class="q-gutter-sm"><div class="row items-center q-gutter-md q-pa-sm rounded-borders bg-grey-1" style="border: 1px solid #e2e8f0;"><input ref="orgPhotoCamRef" type="file" accept="image/*" capture="user" style="display:none;" @change="onPickOrgMemberPhoto" /><input ref="orgPhotoFileRef" type="file" accept="image/*" style="display:none;" @change="onPickOrgMemberPhoto" /><q-avatar size="64px" color="teal-8" text-color="white" class="text-h6 text-weight-bold overflow-hidden"><img v-if="orgMemberForm.foto_url" :src="getPhotoPreviewUrl({ url: orgMemberForm.foto_url, id: orgMemberForm.foto_id })" alt="Foto pengurus" style="width:100%;height:100%;object-fit:cover;" /><span v-else>{{ getInitials(orgMemberForm.nama) }}</span></q-avatar><div class="col"><div class="text-caption text-weight-bold text-grey-8 q-mb-xs">Foto Profil Pengurus (Opsional, &lt; 1 MB)</div><div class="row q-gutter-xs"><q-btn outline dense no-caps size="sm" color="teal-8" icon="photo_camera" label="Kamera" :loading="orgPhotoUploading" @click="triggerOrgPhotoCam" /><q-btn outline dense no-caps size="sm" color="indigo-8" icon="photo_library" label="Pilih Foto" :loading="orgPhotoUploading" @click="triggerOrgPhotoFile" /><q-btn v-if="orgMemberForm.foto_url" flat dense no-caps size="sm" color="negative" icon="delete" label="Hapus" @click="orgMemberForm.foto_url = ''; orgMemberForm.foto_id = '';" /></div></div></div><q-select
v-model="orgMemberForm.level"
:options="orgLevelOptions"
option-value="value"
option-label="label"
emit-value map-options
outlined dense
label="Tingkat / Posisi di Bagan *"
/><q-input v-model="orgMemberForm.jabatan" outlined dense label="Nama Jabatan *" :rules="[v=>!!v||'Jabatan wajib diisi']" placeholder="Contoh: Ketua RT, Sekretaris 1, Seksi Keamanan" /><div class="row wrap q-gutter-xs"><q-chip
v-for="preset in orgJabatanSuggestions"
:key="preset"
clickable dense size="sm" color="teal-1" text-color="teal-10" class="q-ma-none"
@click="orgMemberForm.jabatan = preset"
>
{{ preset }}
</q-chip></div><q-input v-model="orgMemberForm.nama" outlined dense label="Nama Lengkap Pengurus *" :rules="[v=>!!v||'Nama wajib diisi']" /><div class="row q-col-gutter-sm"><div class="col-12 col-sm-5"><q-input v-model="orgMemberForm.no_rumah" outlined dense label="No. Rumah (Opsional)" placeholder="Contoh: C20" /></div><div class="col-12 col-sm-7"><q-input v-model="orgMemberForm.no_hp" outlined dense label="No. HP / WhatsApp (Opsional)" placeholder="0812xxxxxxxx" /></div></div><q-input v-model="orgMemberForm.tugas" type="textarea" rows="3" outlined dense label="Uraian Tugas Singkat (Opsional)" placeholder="Tugas dan tanggung jawab singkat jabatan ini..." /><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat no-caps label="Batal" v-close-popup /><q-btn type="submit" unelevated no-caps color="teal-8" icon="save" label="Simpan ke Bagan" :loading="orgSaving" :disable="orgPhotoUploading" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-model="orgMetaDialog" persistent><q-card style="width: 500px; max-width: 95vw;"><q-card-section class="bg-indigo-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">Edit Judul &amp; Periode Bagan RT</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><q-form @submit.prevent="submitOrgMeta" class="q-gutter-sm"><q-input v-model="orgMetaForm.judul" outlined dense label="Judul Bagan *" :rules="[v=>!!v||'Wajib diisi']" /><q-input v-model="orgMetaForm.subjudul" outlined dense label="Subjudul / Wilayah RT" /><q-input v-model="orgMetaForm.periode" outlined dense label="Masa Bakti / Periode" placeholder="Contoh: 2026 - 2029" /><q-input v-model="orgMetaForm.catatan" type="textarea" rows="2" outlined dense label="Catatan Kaki / Nomor SK (Opsional)" placeholder="Contoh: Berdasarkan SK Lurah Serua Indah No. ..." /><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat no-caps label="Batal" v-close-popup /><q-btn type="submit" unelevated no-caps color="indigo-8" icon="save" label="Simpan Info Bagan" :loading="orgSaving" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-model="readDialog" :maximized="$q.screen.lt.sm" transition-show="slide-up" transition-hide="slide-down"><q-card style="width: 720px; max-width: 96vw;"><q-card-section :class="readerHeaderClass(readItem)" class="text-white row items-start justify-between no-wrap q-gutter-sm"><div class="col"><div class="row wrap items-center q-gutter-xs q-mb-xs"><q-badge v-if="isRecentInfo(readItem) && !isArchivedItem(readItem)" color="deep-orange-7">BARU</q-badge><q-badge v-if="readItem.sumber_kegiatan_id" color="indigo-9">Dokumentasi Kegiatan</q-badge><q-badge v-if="isArchivedItem(readItem)" color="blue-grey-9">ARSIP</q-badge><q-badge v-if="isPinned(readItem)" color="teal-10">Disematkan</q-badge><q-badge color="white" text-color="grey-9">{{ readItem.kategori || 'Umum' }}</q-badge><q-badge :color="priorityColor(readItem.prioritas)">{{ readItem.prioritas }}</q-badge></div><div class="text-h6 text-weight-bold" style="line-height: 1.3;">{{ readItem.judul }}</div><div class="text-caption q-mt-xs" style="opacity: 0.9;">
Dipublikasikan {{ formatDateLongID(readItem.tanggal_publish) }} ({{ formatRelativeAge(readItem.tanggal_publish) }}) · Oleh <strong>{{ readItem.penulis || 'Pengurus RT' }}</strong></div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="scroll" :style="$q.screen.lt.sm ? 'max-height: calc(100vh - 155px);' : 'max-height: 72vh;'"><div class="text-body1 text-grey-9 q-mb-md" style="white-space: pre-line; line-height: 1.75; word-break: break-word;">
{{ readItem.isi }}
</div><div
v-if="(readItem.galeri_foto || []).length || canManage"
class="q-pa-sm rounded-borders q-mb-md"
style="background: #f8fafc; border: 1px solid #cbd5e1;"
><div class="row items-center justify-between q-gutter-xs q-mb-sm"><div class="text-caption text-weight-bold text-indigo-9 row items-center q-gutter-xs"><q-icon name="photo_library" size="16px" /><span>Galeri Foto Kegiatan ({{ (readItem.galeri_foto || []).length }})</span></div><div v-if="canManage" class="row items-center q-gutter-xs"><input
ref="infoCameraRef"
type="file"
accept="image/*"
capture="environment"
style="display:none;"
@change="onPickInfoGaleriFiles"
/><input
ref="infoMultiRef"
type="file"
accept="image/*"
multiple
style="display:none;"
@change="onPickInfoGaleriFiles"
/><q-btn
unelevated dense no-caps size="sm" color="teal-8" icon="photo_camera" label="Kamera"
class="q-px-sm" :disable="uploadingGaleri" @click="triggerInfoCamera"
/><q-btn
outline dense no-caps size="sm" color="teal-9" icon="add_photo_alternate" label="Tambah Foto"
class="q-px-sm bg-white" :disable="uploadingGaleri" @click="triggerInfoMulti"
/></div></div><div v-if="uploadingGaleri" class="q-mb-sm row items-center q-gutter-sm text-caption text-teal-9 bg-teal-1 q-pa-xs q-px-sm rounded-borders"><q-spinner color="teal-8" size="16px" /><span>{{ uploadGaleriProgressText }}</span></div><div v-if="(readItem.galeri_foto || []).length" class="row q-col-gutter-sm"><div v-for="(foto, idx) in readItem.galeri_foto" :key="foto.id || idx" class="col-6 col-sm-4"><div class="rounded-borders overflow-hidden relative-position bg-white" style="border: 1px solid #cbd5e1;"><img
:src="getPhotoPreviewUrl(foto)"
:alt="foto.nama || 'Foto kegiatan'"
class="cursor-pointer block full-width"
style="height: 145px; object-fit: cover;"
@click="openPhotoLightbox(foto)"
/><q-btn
v-if="canManage"
round dense size="xs" color="negative" icon="delete"
style="position: absolute; top: 6px; right: 6px;"
:loading="removingPhotoId === (foto.id || foto.url)"
@click.stop="removeInfoGaleriPhoto(foto)"
><q-tooltip>Hapus Foto</q-tooltip></q-btn></div></div></div><div v-else-if="canManage" class="text-caption text-grey-6 q-py-xs">
Belum ada foto dokumentasi. Klik <strong>Kamera</strong> atau <strong>Tambah Foto</strong> untuk mengunggah beberapa foto kegiatan sekaligus (otomatis dikompres &lt; 1 MB).
</div></div><div v-if="shouldShowSingleLampiran(readItem)" class="q-pa-sm rounded-borders bg-grey-1" style="border: 1px solid #e2e8f0;"><div class="row items-center justify-between q-mb-sm"><div class="text-caption text-weight-bold text-teal-9 row items-center q-gutter-xs"><q-icon :name="isImageLampiran(readItem) ? 'image' : 'picture_as_pdf'" size="16px" /><span>Lampiran: {{ readItem.lampiran_nama || 'Dokumen Pengumuman' }}</span></div><q-btn
outline dense no-caps size="sm" color="indigo-8" icon="open_in_new"
label="Buka Asli di Drive"
type="a" :href="readItem.lampiran_url" target="_blank"
/></div><div v-if="isImageLampiran(readItem)" class="text-center"><a :href="readItem.lampiran_url" target="_blank" title="Klik untuk memperbesar gambar"><img
:src="getLampiranPreviewUrl(readItem)"
alt="Lampiran pengumuman"
style="max-width: 100%; max-height: 420px; object-fit: contain; border-radius: 8px; border: 1px solid #cbd5e1; background: #ffffff;"
/></a><div class="text-caption text-grey-6 q-mt-xs">Klik gambar untuk membuka ukuran penuh di Google Drive</div></div><div v-else class="row items-center q-gutter-sm q-pa-sm bg-white rounded-borders" style="border: 1px solid #e2e8f0;"><q-icon name="description" color="teal-8" size="30px" /><div class="col ellipsis"><div class="text-body2 text-weight-bold ellipsis">{{ readItem.lampiran_nama || 'Lampiran Surat Edaran' }}</div><div class="text-caption text-grey-6">Klik "Buka Asli di Drive" untuk melihat atau mengunduh dokumen</div></div></div></div><div class="q-mt-md q-pa-sm rounded-borders bg-grey-1" style="border: 1px solid #e2e8f0;"><div class="row items-center justify-between q-mb-xs"><div class="text-caption text-weight-bold text-teal-9 row items-center q-gutter-xs"><q-icon name="add_reaction" size="17px" /><span>Reaksi Emoticon Warga</span></div><q-badge v-if="getTotalReactions(readItem) > 0" color="teal-8">{{ getTotalReactions(readItem) }} reaksi</q-badge><span v-else class="text-caption text-grey-6">Ketuk emoticon untuk memberi reaksi</span></div><div class="row wrap q-gutter-xs q-mt-xs"><button
v-for="opt in reactionOptions"
:key="opt.key"
type="button"
class="row items-center no-wrap cursor-pointer"
:disabled="reactingId === readItem.id"
:style="getMyReaction(readItem) === opt.key
? 'background: var(--siwarga-primary-soft2, #ccfbf1); border: 1.5px solid var(--siwarga-primary, #0f766e); color: var(--siwarga-primary-dark, #115e59); border-radius: 999px; padding: 4px 11px; font-size: 13px; font-weight: 700;'
: 'background: #ffffff; border: 1px solid #cbd5e1; color: #334155; border-radius: 999px; padding: 4px 10px; font-size: 13px; font-weight: 500;'"
@click="toggleReaction(readItem, opt.key)"
><span style="font-size: 15px;">{{ opt.emoji }}</span><span style="margin-left: 5px; font-size: 12px;">{{ opt.label }}</span><span
v-if="getReactionCount(readItem, opt.key) > 0"
style="margin-left: 5px; background: var(--siwarga-primary, #0f766e); color: #ffffff; border-radius: 999px; padding: 0 6px; font-size: 11px; font-weight: 700;"
>
{{ getReactionCount(readItem, opt.key) }}
</span></button></div><div v-if="(readItem.reaksi || []).length" class="q-mt-sm q-pt-xs row wrap q-gutter-xs" style="border-top: 1px dashed #cbd5e1;"><q-chip
v-for="(r, rIdx) in (readItem.reaksi || []).slice(0, 24)"
:key="(r.user_id || r.username || rIdx) + '-' + r.emoji_key"
dense size="sm" color="white" text-color="grey-9" class="q-ma-none"
style="border: 1px solid #e2e8f0;"
><span class="q-mr-xs">{{ getReactionEmoji(r.emoji_key) }}</span><span class="text-weight-medium">{{ r.nama }}</span><span v-if="r.no_rumah && r.no_rumah !== 'SEKRETARIAT'" class="text-grey-6 q-ml-xs">({{ r.no_rumah }})</span></q-chip><span v-if="(readItem.reaksi || []).length > 24" class="text-caption text-grey-6 self-center q-ml-xs">
+{{ readItem.reaksi.length - 24 }} lainnya
</span></div></div></q-card-section><q-separator /><q-card-actions align="right" class="q-px-md q-py-sm bg-grey-1 q-gutter-xs"><q-btn
v-if="canManage && !isManuallyArchived(readItem)"
outline dense no-caps size="sm" color="blue-grey-8" icon="archive" label="Arsipkan"
@click="toggleArchiveItem(readItem, true); readDialog = false;"
/><q-btn
v-if="canManage && isManuallyArchived(readItem)"
outline dense no-caps size="sm" color="teal-8" icon="unarchive" label="Pulihkan"
@click="toggleArchiveItem(readItem, false); readDialog = false;"
/><q-btn unelevated no-caps color="teal-8" label="Tutup" v-close-popup /></q-card-actions></q-card></q-dialog><q-dialog v-model="lightboxDialog"><q-card style="width: 780px; max-width: 96vw;"><q-bar class="bg-grey-10 text-white"><div class="text-caption ellipsis">{{ lightboxPhoto.nama || 'Foto Dokumentasi Kegiatan' }}</div><q-space /><q-btn
v-if="lightboxPhoto.url"
flat dense size="sm" icon="open_in_new"
type="a" :href="lightboxPhoto.url" target="_blank"
><q-tooltip>Buka Asli di Google Drive</q-tooltip></q-btn><q-btn flat dense icon="close" v-close-popup /></q-bar><q-card-section class="bg-grey-10 text-center q-pa-sm"><img
:src="getPhotoPreviewUrl(lightboxPhoto)"
alt="Foto dokumentasi"
style="max-width: 100%; max-height: 78vh; object-fit: contain; border-radius: 6px;"
/></q-card-section></q-card></q-dialog><q-dialog v-model="dialog" persistent><q-card style="width: 560px; max-width: 95vw;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">{{ form.id ? 'Edit Pengumuman' : 'Buat Pengumuman Baru' }}</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section style="max-height: 78vh; overflow-y: auto;"><q-form @submit.prevent="submitForm" class="q-gutter-sm"><q-input v-model="form.judul" outlined dense label="Judul Pengumuman *" :rules="[v=>!!v||'Wajib diisi']" /><div class="row q-col-gutter-sm"><div class="col-6"><q-select v-model="form.kategori" :options="['Umum', 'Kegiatan', 'Keamanan', 'Kebersihan', 'Keuangan', 'Darurat']" outlined dense label="Kategori" /></div><div class="col-6"><q-select v-model="form.prioritas" :options="['Normal', 'Penting', 'Mendesak']" outlined dense label="Prioritas" /></div></div><q-input v-model="form.isi" type="textarea" rows="5" outlined dense label="Isi Pengumuman *" :rules="[v=>!!v||'Wajib diisi']" /><q-file v-model="uploadFile" outlined dense clearable accept=".jpg,.jpeg,.png,.webp,.pdf" label="Lampiran Foto / Surat Edaran PDF (Foto otomatis dikompres < 1 MB)"><template #prepend><q-icon name="cloud_upload" /></template></q-file><div class="row items-center justify-between q-gutter-sm"><q-checkbox v-model="form.pinned" label="Sematkan (Pin) di paling atas" color="teal-8" /><q-select
v-if="form.id"
v-model="form.status"
:options="['Aktif', 'Arsip']"
outlined dense
label="Status Berita"
style="min-width: 140px;"
/></div><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat label="Batal" v-close-popup /><q-btn type="submit" unelevated color="teal-8" :label="form.id ? 'Simpan Perubahan' : 'Publikasikan'" :loading="saving" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-model="popupEditorDialog" persistent><q-card style="width: 660px; max-width: 96vw; border-radius: 14px;"><q-card-section class="bg-teal-9 text-white row items-center justify-between no-wrap"><div class="row items-center q-gutter-sm"><q-icon name="notifications_active" size="26px" /><div><div class="text-subtitle1 text-weight-bold">Pop-Up Informasi Ketua RT</div><div class="text-caption text-teal-1">Muncul otomatis saat warga &amp; pengurus berhasil login</div></div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="scroll" style="max-height: 76vh;"><div v-if="popupLoading" class="text-center q-pa-lg"><q-spinner color="teal-8" size="34px" /><div class="text-caption text-grey-6 q-mt-xs">Memuat pengaturan pop-up...</div></div><q-form v-else @submit.prevent="submitPopupInfo" class="q-gutter-sm"><div class="q-pa-sm rounded-borders row items-center justify-between" :class="popupForm.enabled ? 'bg-green-1' : 'bg-grey-2'" :style="popupForm.enabled ? 'border: 1px solid #86efac;' : 'border: 1px solid #e2e8f0;'"><div><div class="text-body2 text-weight-bold" :class="popupForm.enabled ? 'text-green-10' : 'text-grey-8'">
{{ popupForm.enabled ? 'Pop-Up Informasi AKTIF' : 'Pop-Up Informasi NONAKTIF' }}
</div><div class="text-caption text-grey-7">
{{ popupForm.enabled ? 'Akan tampil otomatis ke semua warga & pengurus setelah login.' : 'Aktifkan saklar di samping agar pop-up tampil setelah warga/pengurus login.' }}
</div></div><q-toggle v-model="popupForm.enabled" color="positive" keep-color size="md" /></div><q-input
v-model="popupForm.title"
outlined dense
label="Judul Informasi Pop-Up *"
placeholder="Contoh: Informasi Penting Kerja Bakti & Iuran IPL Bulan Ini"
maxlength="140"
counter
:rules="[v => !popupForm.enabled || !!String(v || '').trim() || 'Judul wajib diisi saat pop-up aktif']"
/><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-input
v-model="popupForm.badge"
outlined dense
label="Label / Kategori Singkat"
placeholder="Contoh: Informasi Ketua RT"
maxlength="40"
/></div><div class="col-12 col-sm-6"><q-select
v-model="popupForm.theme"
:options="popupThemeOptions"
emit-value map-options
outlined dense
label="Warna Tema Header Pop-Up"
/></div></div><q-input
v-model="popupForm.content"
type="textarea"
rows="5"
autogrow
outlined dense
label="Isi Pesan / Informasi dari Ketua RT *"
placeholder="Tulis informasi penting, himbauan, jadwal, atau pengumuman apa saja untuk warga & pengurus..."
maxlength="4000"
counter
:rules="[v => !popupForm.enabled || !!String(v || '').trim() || 'Isi informasi wajib diisi saat pop-up aktif']"
/><div class="q-pa-sm rounded-borders bg-grey-1" style="border: 1px dashed #cbd5e1;"><div class="row items-center justify-between q-mb-xs"><div class="text-caption text-weight-bold text-teal-9">Lampiran Gambar / Poster (Opsional)</div><q-btn
v-if="popupImagePreview || popupForm.image_url"
flat dense no-caps size="sm" color="negative" icon="delete" label="Hapus Gambar"
@click="clearPopupImage"
/></div><q-file
v-model="popupImageFile"
outlined dense clearable
bg-color="white"
accept="image/*"
label="Pilih gambar poster / foto (JPG, PNG, WEBP — otomatis dikompres)"
@update:model-value="onPickPopupImage"
><template #prepend><q-icon name="add_photo_alternate" color="teal-8" /></template></q-file><div v-if="popupImagePreview || popupForm.image_url" class="q-mt-sm text-center"><img
:src="popupImagePreview || popupForm.image_url"
alt="Preview gambar pop-up"
style="max-width: 100%; max-height: 200px; object-fit: contain; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff;"
/></div></div><q-select
v-model="popupForm.display_mode"
:options="popupDisplayModeOptions"
emit-value map-options
outlined dense
label="Aturan Muncul Setelah Login"
/><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-input v-model="popupForm.start_date" type="date" outlined dense label="Mulai Berlaku (Opsional)" hint="Kosongkan agar langsung berlaku" /></div><div class="col-12 col-sm-6"><q-input v-model="popupForm.end_date" type="date" outlined dense label="Berakhir Tanggal (Opsional)" hint="Kosongkan jika berlaku terus sampai dimatikan" /></div></div><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-select
v-model="popupForm.link_menu"
:options="popupLinkMenuOptions"
emit-value map-options
outlined dense
label="Tombol Pintasan ke Menu (Opsional)"
/></div><div class="col-12 col-sm-6"><q-input
v-model="popupForm.link_label"
outlined dense
:disable="!popupForm.link_menu"
label="Teks Tombol Pintasan"
placeholder="Contoh: Buka Menu Terkait"
maxlength="50"
/></div></div><div v-if="popupForm.updated_at" class="text-caption text-grey-6 q-pt-xs">
Terakhir diperbarui oleh <strong>{{ popupForm.updated_by || 'Ketua RT' }}</strong> · {{ formatDateID(popupForm.updated_at) }}
</div><q-separator class="q-my-sm" /><div class="row items-center justify-between q-gutter-xs"><q-btn outline no-caps color="indigo-8" icon="visibility" label="Pratinjau Pop-Up" @click="triggerPreviewPopup" /><div class="row q-gutter-xs"><q-btn flat no-caps color="grey-8" label="Batal" v-close-popup /><q-btn type="submit" unelevated no-caps color="teal-8" icon="save" label="Simpan Pop-Up" :loading="popupSaving" /></div></div></q-form></q-card-section></q-card></q-dialog></div>
`,
setup(props, { emit }) {
const { ref, reactive, computed, watch, onMounted } = Vue;
const $q = Quasar.useQuasar();
const isAdmin = computed(() => SiwargaAPI.isAdminRole(props.user));
const canManage = computed(() => SiwargaAPI.isFinanceStaff(props.user));
const canEditOrg = computed(() => {
const r = String((props.user && props.user.role) || '').trim().toLowerCase();
const lbl = String((props.user && props.user.role_label) || '').trim().toLowerCase();
return r === 'superadmin' || r === 'ketua_rt' || lbl === 'ketua rt';
});
const canUpdateOrgPhoto = computed(() => {
const r = String((props.user && props.user.role) || '').trim().toLowerCase();
return Boolean(r) && r !== 'warga';
});
const loading = ref(false);
const saving = ref(false);
const list = ref([]);
const activeTab = ref('aktif');
const search = ref('');
const filterKategori = ref('Semua');
const dialog = ref(false);
const readDialog = ref(false);
const readItem = ref({});
const uploadFile = ref(null);
const infoCameraRef = ref(null);
const infoMultiRef = ref(null);
const uploadingGaleri = ref(false);
const uploadGaleriProgressText = ref('');
const removingPhotoId = ref('');
const lightboxDialog = ref(false);
const lightboxPhoto = ref({});
const form = reactive({ id: '', judul: '', kategori: 'Umum', prioritas: 'Normal', isi: '', pinned: false, status: 'Aktif', lampiran_url: '', lampiran_id: '', lampiran_nama: '' });
const orgLoading = ref(false);
const orgLoaded = ref(false);
const orgSaving = ref(false);
const orgData = ref({
periode: '',
judul: 'Struktur Organisasi Pengurus RT',
subjudul: '',
catatan: '',
updated_at: '',
updated_by: '',
members: []
});
const orgDetailDialog = ref(false);
const orgDetailItem = ref({});
const orgMemberDialog = ref(false);
const orgMemberForm = reactive({ id: '', level: 'seksi', jabatan: '', nama: '', no_rumah: '', no_hp: '', tugas: '', foto_url: '', foto_id: '', order: 1 });
const orgPhotoCamRef = ref(null);
const orgPhotoFileRef = ref(null);
const orgPhotoUploading = ref(false);
const orgQuickPhotoDialog = ref(false);
const orgQuickPhotoTarget = ref({});
const orgQuickPhotoSaving = ref(false);
const orgQuickCamRef = ref(null);
const orgQuickFileRef = ref(null);
const orgMetaDialog = ref(false);
const orgMetaForm = reactive({ judul: '', subjudul: '', periode: '', catatan: '' });
const orgLevelOptions = [
{ value: 'penasehat', label: 'Penasehat / Pembina RT (Atas · Garis Koordinasi)' },
{ value: 'ketua', label: 'Ketua RT (Pimpinan Utama)' },
{ value: 'inti', label: 'Pengurus Inti (Wakil Ketua / Sekretaris / Bendahara)' },
{ value: 'seksi', label: 'Koordinator Seksi / Bidang' }
];
function normalizeOrgGroupKey(jabatan) {
return String(jabatan || '')
.trim()
.toLowerCase()
.replace(/\s*&\s*/g, ' dan ')
.replace(/^(koordinator\s+)?(seksi|bidang)\s+/i, '')
.replace(/\s+/g, ' ')
.trim();
}
function groupOrgMembersByBidang(members) {
const list = Array.isArray(members) ? members.slice() : [];
const levelOrder = ['penasehat', 'ketua', 'inti', 'seksi'];
const groupedAll = [];
levelOrder.forEach(lvl => {
const sameLevel = list.filter(m => {
const ml = String((m && m.level) || 'seksi').toLowerCase();
if (lvl === 'seksi') return ml === 'seksi' || (ml !== 'penasehat' && ml !== 'ketua' && ml !== 'inti');
return ml === lvl;
});
const buckets = [];
const bucketMap = {};
sameLevel.forEach(m => {
const key = lvl === 'seksi'
? (normalizeOrgGroupKey(m.jabatan) || String(m.id || ''))
: (String(m.jabatan || '').trim().toLowerCase().replace(/\s+/g, ' ') || String(m.id || ''));
if (!bucketMap[key]) {
bucketMap[key] = [];
buckets.push(bucketMap[key]);
}
bucketMap[key].push(m);
});
buckets.forEach(arr => arr.forEach(item => groupedAll.push(item)));
});
return groupedAll.map((m, idx) => Object.assign({}, m, { order: idx + 1 }));
}
const orgPenasehat = computed(() => (orgData.value.members || []).filter(m => m.level === 'penasehat'));
const orgKetua = computed(() => (orgData.value.members || []).filter(m => m.level === 'ketua'));
const orgInti = computed(() => (orgData.value.members || []).filter(m => m.level === 'inti'));
const orgSeksi = computed(() => (orgData.value.members || []).filter(m => m.level === 'seksi' || (m.level !== 'penasehat' && m.level !== 'ketua' && m.level !== 'inti')));
const orgSeksiGroups = computed(() => {
const groups = [];
const map = {};
orgSeksi.value.forEach(m => {
const key = normalizeOrgGroupKey(m.jabatan) || String(m.id || '');
if (!map[key]) {
map[key] = {
key: key,
label: String(m.jabatan || 'Seksi / Bidang').trim(),
tugas: String(m.tugas || '').trim(),
members: []
};
groups.push(map[key]);
}
if (!map[key].tugas && m.tugas) map[key].tugas = String(m.tugas).trim();
map[key].members.push(m);
});
return groups;
});
const orgJabatanSuggestions = computed(() => {
if (orgMemberForm.level === 'penasehat') return ['Penasehat RT', 'Pembina RT', 'Sesepuh Lingkungan'];
if (orgMemberForm.level === 'ketua') return ['Ketua RT'];
if (orgMemberForm.level === 'inti') return ['Wakil Ketua RT', 'Sekretaris 1', 'Sekretaris 2', 'Bendahara 1', 'Bendahara 2'];
const defaults = [
'Seksi Keamanan & Ketertiban',
'Seksi Sarana & Lingkungan',
'Seksi Humas & Komunikasi',
'Seksi Sosial & Kemasyarakatan',
'Seksi Pemuda & Olahraga',
'Seksi Kerohanian',
'Seksi PKK / Pemberdayaan'
];
const seen = {};
const out = [];
orgSeksiGroups.value.forEach(g => {
const k = normalizeOrgGroupKey(g.label);
if (g.label && !seen[k]) {
seen[k] = true;
out.push(g.label);
}
});
defaults.forEach(d => {
const k = normalizeOrgGroupKey(d);
if (!seen[k]) {
seen[k] = true;
out.push(d);
}
});
return out;
});
function getInitials(name) {
const s = String(name || '').trim();
if (!s || s === '-') return 'RT';
return s.split(/\s+/).slice(0, 2).map(w => (w[0] || '').toUpperCase()).join('') || 'RT';
}
function buildWaUrl(phone) {
const digits = String(phone || '').replace(/[^0-9]/g, '');
if (!digits) return '#';
const normalized = digits.startsWith('0') ? ('62' + digits.slice(1)) : (digits.startsWith('62') ? digits : ('62' + digits));
return 'https://wa.me/' + normalized;
}
async function loadOrgStructure() {
orgLoading.value = true;
try {
const res = await SiwargaAPI.call('getOrgStructure');
if (res && res.structure) {
orgData.value = res.structure;
}
orgLoaded.value = true;
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
orgLoading.value = false;
}
}
async function persistOrgStructure(nextStructure, successMsg) {
orgSaving.value = true;
try {
const res = await SiwargaAPI.call('saveOrgStructure', { structure: nextStructure });
if (res && res.structure) {
orgData.value = res.structure;
}
$q.notify({ type: 'positive', message: successMsg || 'Struktur Organisasi RT berhasil disimpan.' });
return true;
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
return false;
} finally {
orgSaving.value = false;
}
}
function openOrgDetail(member) {
orgDetailItem.value = member || {};
orgDetailDialog.value = true;
}
function openOrgMemberDialog(member, presetJabatan, presetTugas) {
if (!canEditOrg.value) return;
if (member) {
Object.assign(orgMemberForm, {
id: member.id || '',
level: member.level || 'seksi',
jabatan: member.jabatan || '',
nama: member.nama === '-' ? '' : (member.nama || ''),
no_rumah: member.no_rumah || '',
no_hp: member.no_hp || '',
tugas: member.tugas || '',
foto_url: member.foto_url || '',
foto_id: member.foto_id || '',
order: Number(member.order || 1)
});
} else {
Object.assign(orgMemberForm, {
id: '',
level: 'seksi',
jabatan: presetJabatan || '',
nama: '',
no_rumah: '',
no_hp: '',
tugas: presetTugas || '',
foto_url: '',
foto_id: '',
order: (orgData.value.members || []).length + 1
});
}
orgMemberDialog.value = true;
}
function triggerOrgPhotoCam() {
if (orgPhotoCamRef.value) {
orgPhotoCamRef.value.value = '';
orgPhotoCamRef.value.click();
}
}
function triggerOrgPhotoFile() {
if (orgPhotoFileRef.value) {
orgPhotoFileRef.value.value = '';
orgPhotoFileRef.value.click();
}
}
function openOrgQuickPhotoDialog(member) {
if (!canUpdateOrgPhoto.value || !member) return;
orgQuickPhotoTarget.value = Object.assign({}, member);
orgQuickPhotoDialog.value = true;
}
function triggerOrgQuickCam() {
if (orgQuickCamRef.value) {
orgQuickCamRef.value.value = '';
orgQuickCamRef.value.click();
}
}
function triggerOrgQuickFile() {
if (orgQuickFileRef.value) {
orgQuickFileRef.value.value = '';
orgQuickFileRef.value.click();
}
}
async function onPickOrgQuickPhoto(evt) {
const files = evt && evt.target && evt.target.files;
const file = files && files[0];
if (!file || !orgQuickPhotoTarget.value || !orgQuickPhotoTarget.value.id) return;
orgQuickPhotoSaving.value = true;
try {
const fp = await SiwargaAPI.readFileAsPayload(file, { maxBytes: 850 * 1024, maxDim: 800 });
const res = await SiwargaAPI.call('updateOrgMemberPhoto', {
member_id: orgQuickPhotoTarget.value.id,
filePayload: fp
});
if (res && res.structure) {
orgData.value = res.structure;
}
if (res && res.member) {
orgQuickPhotoTarget.value = Object.assign({}, res.member);
if (orgDetailItem.value && String(orgDetailItem.value.id) === String(res.member.id)) {
orgDetailItem.value = Object.assign({}, res.member);
}
}
$q.notify({ type: 'positive', message: 'Foto profil pengurus berhasil diperbarui di Bagan Struktur Organisasi!' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
orgQuickPhotoSaving.value = false;
}
}
function removeOrgQuickPhoto() {
if (!orgQuickPhotoTarget.value || !orgQuickPhotoTarget.value.id) return;
$q.dialog({
title: 'Hapus Foto Pengurus?',
message: 'Hapus foto profil "' + (orgQuickPhotoTarget.value.nama || orgQuickPhotoTarget.value.jabatan) + '" dari Bagan Struktur Organisasi?',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Ya, Hapus', color: 'negative', unelevated: true }
}).onOk(async () => {
orgQuickPhotoSaving.value = true;
try {
const res = await SiwargaAPI.call('updateOrgMemberPhoto', {
member_id: orgQuickPhotoTarget.value.id,
remove_photo: true
});
if (res && res.structure) {
orgData.value = res.structure;
}
if (res && res.member) {
orgQuickPhotoTarget.value = Object.assign({}, res.member);
if (orgDetailItem.value && String(orgDetailItem.value.id) === String(res.member.id)) {
orgDetailItem.value = Object.assign({}, res.member);
}
}
$q.notify({ type: 'info', message: 'Foto profil pengurus dihapus.' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
orgQuickPhotoSaving.value = false;
}
});
}
async function onPickOrgMemberPhoto(evt) {
const files = evt && evt.target && evt.target.files;
const file = files && files[0];
if (!file) return;
orgPhotoUploading.value = true;
try {
const fp = await SiwargaAPI.readFileAsPayload(file, { maxBytes: 850 * 1024, maxDim: 800 });
const res = await SiwargaAPI.call('uploadOrgMemberPhoto', {
filePayload: fp,
old_foto_id: orgMemberForm.foto_id || ''
});
if (res && res.foto_url) {
orgMemberForm.foto_url = res.foto_url;
orgMemberForm.foto_id = res.foto_id || '';
$q.notify({ type: 'positive', message: 'Foto pengurus berhasil diunggah.' });
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
orgPhotoUploading.value = false;
}
}
async function submitOrgMember() {
if (!canEditOrg.value) return;
const members = (orgData.value.members || []).map(m => Object.assign({}, m));
let tugasVal = String(orgMemberForm.tugas || '').trim();
const levelVal = orgMemberForm.level || 'seksi';
const jabatanVal = String(orgMemberForm.jabatan || '').trim();
if (!tugasVal && levelVal === 'seksi' && jabatanVal) {
const gKey = normalizeOrgGroupKey(jabatanVal);
const sibling = members.find(m =>
(m.level === 'seksi' || (m.level !== 'penasehat' && m.level !== 'ketua' && m.level !== 'inti')) &&
normalizeOrgGroupKey(m.jabatan) === gKey &&
String(m.tugas || '').trim()
);
if (sibling) tugasVal = String(sibling.tugas).trim();
}
const cleanItem = {
id: orgMemberForm.id || ('ORG-' + Date.now().toString(36).toUpperCase()),
level: levelVal,
jabatan: jabatanVal,
nama: String(orgMemberForm.nama || '').trim() || '-',
no_rumah: String(orgMemberForm.no_rumah || '').trim(),
no_hp: String(orgMemberForm.no_hp || '').trim(),
tugas: tugasVal,
foto_url: orgMemberForm.foto_url || '',
foto_id: orgMemberForm.foto_id || '',
order: Number(orgMemberForm.order || (members.length + 1))
};
const idx = members.findIndex(m => String(m.id) === String(cleanItem.id));
if (idx >= 0) members[idx] = cleanItem;
else members.push(cleanItem);
const groupedMembers = groupOrgMembersByBidang(members);
const nextStruct = Object.assign({}, orgData.value, { members: groupedMembers });
const ok = await persistOrgStructure(nextStruct, idx >= 0 ? 'Data pengurus diperbarui.' : 'Pengurus baru ditambahkan dan otomatis dikelompokkan sesuai bidangnya.');
if (ok) orgMemberDialog.value = false;
}
function moveOrgMember(member, delta) {
if (!canEditOrg.value || !member) return;
const allMembers = (orgData.value.members || []).map(m => Object.assign({}, m));
const ml = String(member.level || 'seksi').toLowerCase();
if (ml === 'seksi' || (ml !== 'penasehat' && ml !== 'ketua' && ml !== 'inti')) {
const gKey = normalizeOrgGroupKey(member.jabatan) || String(member.id || '');
const groupIndices = [];
allMembers.forEach((m, i) => {
const curLvl = String(m.level || 'seksi').toLowerCase();
const isSeksi = curLvl === 'seksi' || (curLvl !== 'penasehat' && curLvl !== 'ketua' && curLvl !== 'inti');
if (isSeksi && (normalizeOrgGroupKey(m.jabatan) || String(m.id || '')) === gKey) {
groupIndices.push(i);
}
});
const posInGroup = groupIndices.findIndex(i => String(allMembers[i].id) === String(member.id));
const targetPosInGroup = posInGroup + delta;
if (posInGroup < 0 || targetPosInGroup < 0 || targetPosInGroup >= groupIndices.length) return;
const idxA = groupIndices[posInGroup];
const idxB = groupIndices[targetPosInGroup];
const tmp = allMembers[idxA];
allMembers[idxA] = allMembers[idxB];
allMembers[idxB] = tmp;
const grouped = groupOrgMembersByBidang(allMembers);
persistOrgStructure(Object.assign({}, orgData.value, { members: grouped }), 'Urutan pengurus dalam bidang diperbarui.');
return;
}
const sameLevel = allMembers.filter(m => m.level === member.level);
const pos = sameLevel.findIndex(m => String(m.id) === String(member.id));
const targetPos = pos + delta;
if (pos < 0 || targetPos < 0 || targetPos >= sameLevel.length) return;
const swapped = sameLevel.slice();
const tmp = swapped[pos];
swapped[pos] = swapped[targetPos];
swapped[targetPos] = tmp;
const others = allMembers.filter(m => m.level !== member.level);
const merged = groupOrgMembersByBidang(others.concat(swapped));
persistOrgStructure(Object.assign({}, orgData.value, { members: merged }), 'Urutan bagan diperbarui.');
}
function moveOrgSeksiGroup(groupKey, delta) {
if (!canEditOrg.value || !groupKey) return;
const groups = orgSeksiGroups.value.map(g => ({ key: g.key, members: g.members.slice() }));
const pos = groups.findIndex(g => g.key === groupKey);
const targetPos = pos + delta;
if (pos < 0 || targetPos < 0 || targetPos >= groups.length) return;
const tmp = groups[pos];
groups[pos] = groups[targetPos];
groups[targetPos] = tmp;
const nonSeksi = (orgData.value.members || []).filter(m => {
const ml = String(m.level || 'seksi').toLowerCase();
return ml === 'penasehat' || ml === 'ketua' || ml === 'inti';
});
const reorderedSeksi = [];
groups.forEach(g => g.members.forEach(m => reorderedSeksi.push(m)));
const merged = nonSeksi.concat(reorderedSeksi).map((m, i) => Object.assign({}, m, { order: i + 1 }));
persistOrgStructure(Object.assign({}, orgData.value, { members: merged }), 'Urutan kelompok bidang diperbarui.');
}
function deleteOrgMember(member) {
if (!canEditOrg.value || !member) return;
$q.dialog({
title: 'Hapus dari Bagan Struktur?',
message: 'Hapus "' + member.jabatan + ' — ' + member.nama + '" dari bagan struktur organisasi RT?',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Ya, Hapus', color: 'negative', unelevated: true }
}).onOk(() => {
const nextMembers = (orgData.value.members || []).filter(m => String(m.id) !== String(member.id));
persistOrgStructure(Object.assign({}, orgData.value, { members: nextMembers }), 'Jabatan dihapus dari bagan.');
});
}
function openOrgMetaDialog() {
if (!canEditOrg.value) return;
Object.assign(orgMetaForm, {
judul: orgData.value.judul || 'Struktur Organisasi Pengurus RT',
subjudul: orgData.value.subjudul || [props.settings && props.settings.nama_rt, props.settings && props.settings.nama_lingkungan].filter(Boolean).join(' · '),
periode: orgData.value.periode || '',
catatan: orgData.value.catatan || ''
});
orgMetaDialog.value = true;
}
async function submitOrgMeta() {
if (!canEditOrg.value) return;
const nextStruct = Object.assign({}, orgData.value, {
judul: orgMetaForm.judul,
subjudul: orgMetaForm.subjudul,
periode: orgMetaForm.periode,
catatan: orgMetaForm.catatan
});
const ok = await persistOrgStructure(nextStruct, 'Judul & periode bagan berhasil diperbarui.');
if (ok) orgMetaDialog.value = false;
}
function confirmResetOrgDefault() {
if (!canEditOrg.value) return;
$q.dialog({
title: 'Sinkron Ulang Struktur dari Data Pengaturan & Akun?',
message: 'Struktur bagan akan diisi ulang otomatis dari nama Pengurus di Pengaturan RT serta akun aktif dengan peran Pengurus (Ketua RT, Sekretaris, Bendahara, Penasehat, dan Seksi). Perubahan manual sebelumnya pada bagan akan diganti.',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Ya, Sinkronkan', color: 'teal-8', unelevated: true }
}).onOk(async () => {
orgSaving.value = true;
try {
const res = await SiwargaAPI.call('saveOrgStructure', { reset_from_default: true });
if (res && res.structure) orgData.value = res.structure;
$q.notify({ type: 'positive', message: 'Bagan berhasil disinkronkan dari data Pengaturan & Akun Pengurus!' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
orgSaving.value = false;
}
});
}
function printOrgChart() {
window.print();
}
watch(activeTab, (val) => {
if (val === 'struktur' && !orgLoaded.value) {
loadOrgStructure();
}
});
const MONTH_NAMES_FULL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const NEW_DAYS_THRESHOLD = 7;
const AUTO_ARCHIVE_DAYS = 30;
function getReadStorageKey() {
const uid = (props.user && (props.user.id || props.user.username)) || 'guest';
return 'siwarga_read_info_ids_' + uid;
}
function loadReadSet() {
try {
const raw = localStorage.getItem(getReadStorageKey());
const arr = raw ? JSON.parse(raw) : [];
return Array.isArray(arr) ? arr : [];
} catch (e) {
return [];
}
}
const readIds = ref(loadReadSet());
function markItemAsRead(item) {
if (!item || !item.id) return;
const sid = String(item.id);
if (readIds.value.indexOf(sid) === -1) {
readIds.value = readIds.value.concat([sid]);
try { localStorage.setItem(getReadStorageKey(), JSON.stringify(readIds.value.slice(-300))); } catch (e) {}
}
}
function markAllAsRead() {
const ids = activeNewsList.value.map(i => String(i.id));
const merged = Array.from(new Set(readIds.value.concat(ids)));
readIds.value = merged;
try { localStorage.setItem(getReadStorageKey(), JSON.stringify(merged.slice(-300))); } catch (e) {}
$q.notify({ type: 'positive', message: 'Semua berita terbaru ditandai sudah dibaca.' });
}
function isReadByMe(item) {
return Boolean(item && item.id && readIds.value.indexOf(String(item.id)) !== -1);
}
function isPinned(item) {
return Boolean(item && (item.pinned === true || String(item.pinned).toLowerCase() === 'true'));
}
function getAgeInDays(dateStr) {
const s = String(dateStr || '').trim().substring(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return 0;
const p = s.split('-');
const d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
const now = new Date();
const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
return Math.floor((todayStart.getTime() - d.getTime()) / (24 * 60 * 60 * 1000));
}
function isRecentInfo(item) {
if (!item) return false;
const days = getAgeInDays(item.tanggal_publish);
return days >= 0 && days <= NEW_DAYS_THRESHOLD;
}
function isManuallyArchived(item) {
return Boolean(item && String(item.status || 'Aktif').trim().toLowerCase() === 'arsip');
}
function isArchivedItem(item) {
if (!item) return false;
if (isManuallyArchived(item)) return true;
if (isPinned(item)) return false;
return getAgeInDays(item.tanggal_publish) > AUTO_ARCHIVE_DAYS;
}
function isUnreadNews(item) {
return !isReadByMe(item);
}
function isNewBadgeVisible(item) {
if (isArchivedItem(item)) return false;
return isRecentInfo(item) && !isReadByMe(item);
}
function cardAccentStyle(item) {
if (isArchivedItem(item)) return 'border-left: 4px solid #94a3b8; opacity: 0.94;';
if (isNewBadgeVisible(item)) return 'border-left: 4px solid #ea580c; background: linear-gradient(180deg, #fff7ed 0%, #ffffff 42%);';
if (item && item.sumber_kegiatan_id) return 'border-left: 4px solid #4338ca;';
if (isPinned(item)) return 'border-left: 4px solid var(--siwarga-primary, #0f766e);';
return 'border-left: 4px solid #cbd5e1;';
}
function formatDateLongID(dateStr) {
const s = String(dateStr || '').trim().substring(0, 10);
const p = s.split('-');
if (p.length !== 3) return s || '-';
return parseInt(p[2], 10) + ' ' + (MONTH_NAMES_FULL[parseInt(p[1], 10) - 1] || p[1]) + ' ' + p[0];
}
function formatRelativeAge(dateStr) {
const days = getAgeInDays(dateStr);
if (days <= 0) return 'Hari ini';
if (days === 1) return 'Kemarin';
if (days < 7) return days + ' hari lalu';
if (days < 30) return Math.floor(days / 7) + ' minggu lalu';
const months = Math.floor(days / 30);
return months + ' bulan lalu';
}
function extractDriveId(url) {
const s = String(url || '');
const m1 = s.match(/\/d\/([a-zA-Z0-9_-]{15,})/);
if (m1) return m1[1];
const m2 = s.match(/[?&]id=([a-zA-Z0-9_-]{15,})/);
if (m2) return m2[1];
return '';
}
function isImageLampiran(item) {
if (!item || !item.lampiran_url) return false;
const url = String(item.lampiran_url).toLowerCase();
const name = String(item.lampiran_nama || '').toLowerCase();
if (url.startsWith('data:image/')) return true;
return /\.(jpe?g|png|webp|gif)(\?|$)/i.test(name) || /\.(jpe?g|png|webp|gif)(\?|$)/i.test(url);
}
function getLampiranPreviewUrl(item) {
if (!item || !item.lampiran_url) return '';
const url = String(item.lampiran_url);
if (url.startsWith('data:image/') || url.indexOf('drive.google.com/thumbnail') !== -1) return url;
const fid = extractDriveId(url);
if (fid && isImageLampiran(item)) {
return 'https://drive.google.com/thumbnail?id=' + fid + '&sz=w1200';
}
return url;
}
function getPhotoPreviewUrl(foto) {
if (!foto) return '';
const raw = String(foto.preview_url || foto.url || '');
if (!raw) return '';
if (raw.startsWith('data:image/') || raw.indexOf('drive.google.com/thumbnail') !== -1) return raw;
const fid = foto.id && String(foto.id).indexOf('FOTO-') !== 0 && String(foto.id).indexOf('ORGIMG-') !== 0 ? String(foto.id) : extractDriveId(raw);
if (fid) return 'https://drive.google.com/thumbnail?id=' + fid + '&sz=w1200';
return raw;
}
function getCardCoverUrl(item) {
if (!item) return '';
if (Array.isArray(item.galeri_foto) && item.galeri_foto.length > 0) {
return getPhotoPreviewUrl(item.galeri_foto[0]);
}
if (isImageLampiran(item)) {
return getLampiranPreviewUrl(item);
}
return '';
}
function shouldShowSingleLampiran(item) {
if (!item || !item.lampiran_url) return false;
const gal = Array.isArray(item.galeri_foto) ? item.galeri_foto : [];
if (!gal.length) return true;
return !gal.some(f => (item.lampiran_id && String(f.id) === String(item.lampiran_id)) || String(f.url) === String(item.lampiran_url));
}
function readerHeaderClass(item) {
if (isArchivedItem(item)) return 'bg-blue-grey-7';
if (item && item.prioritas === 'Mendesak') return 'bg-red-7';
if (item && item.prioritas === 'Penting') return 'bg-amber-9';
if (item && item.sumber_kegiatan_id) return 'bg-indigo-8';
return 'bg-teal-8';
}
const activeNewsList = computed(() => list.value.filter(i => !isArchivedItem(i)));
const archivedNewsList = computed(() => list.value.filter(i => isArchivedItem(i)));
const unreadNewCount = computed(() => activeNewsList.value.filter(i => isRecentInfo(i) && !isReadByMe(i)).length);
const filteredList = computed(() => {
const base = activeTab.value === 'arsip' ? archivedNewsList.value : activeNewsList.value;
const q = (search.value || '').toLowerCase();
return base.filter(i => {
if (filterKategori.value !== 'Semua' && i.kategori !== filterKategori.value) return false;
if (!q) return true;
return (String(i.judul || '') + ' ' + String(i.isi || '') + ' ' + String(i.penulis || '')).toLowerCase().includes(q);
});
});
function priorityColor(p) {
if (p === 'Mendesak') return 'red-7';
if (p === 'Penting') return 'amber-9';
return 'blue-grey-6';
}
async function loadData() {
loading.value = true;
try {
list.value = await SiwargaAPI.call('getPengumumanList') || [];
if (readDialog.value && readItem.value && readItem.value.id) {
const fresh = list.value.find(x => String(x.id) === String(readItem.value.id));
if (fresh) readItem.value = fresh;
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loading.value = false;
}
}
function openReadDialog(item) {
readItem.value = item || {};
markItemAsRead(item);
readDialog.value = true;
}
function triggerInfoCamera() {
if (infoCameraRef.value) {
infoCameraRef.value.value = '';
infoCameraRef.value.click();
}
}
function triggerInfoMulti() {
if (infoMultiRef.value) {
infoMultiRef.value.value = '';
infoMultiRef.value.click();
}
}
async function onPickInfoGaleriFiles(evt) {
const files = evt && evt.target && evt.target.files ? Array.from(evt.target.files) : [];
if (!files.length || !readItem.value || !readItem.value.id) return;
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
target_type: 'pengumuman',
target_id: readItem.value.id,
filePayload: payloadFile
});
if (res && Array.isArray(res.galeri_foto)) {
readItem.value.galeri_foto = res.galeri_foto;
}
successCount++;
}
$q.notify({ type: 'positive', message: successCount + ' foto dokumentasi berhasil ditambahkan!' });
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
function removeInfoGaleriPhoto(foto) {
if (!foto || !readItem.value || !readItem.value.id) return;
$q.dialog({
title: 'Hapus Foto Dokumentasi?',
message: 'Foto "' + (foto.nama || 'Dokumentasi') + '" akan dihapus dari galeri.',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Hapus', color: 'negative', unelevated: true }
}).onOk(async () => {
const key = foto.id || foto.url;
removingPhotoId.value = key;
try {
const res = await SiwargaAPI.call('removeGaleriFoto', {
target_type: 'pengumuman',
target_id: readItem.value.id,
photo_id: foto.id || '',
photo_url: foto.url || ''
});
if (res && Array.isArray(res.galeri_foto)) {
readItem.value.galeri_foto = res.galeri_foto;
}
$q.notify({ type: 'info', message: 'Foto dokumentasi dihapus.' });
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
function openForm(item) {
uploadFile.value = null;
Object.assign(form, item ? Object.assign({}, item, {
pinned: isPinned(item),
status: item.status || 'Aktif'
}) : {
id: '', judul: '', kategori: 'Umum', prioritas: 'Normal', isi: '', pinned: false, status: 'Aktif',
lampiran_url: '', lampiran_id: '', lampiran_nama: ''
});
dialog.value = true;
}
async function toggleArchiveItem(item, toArchive) {
if (!item || !item.id) return;
try {
const nextStatus = toArchive ? 'Arsip' : 'Aktif';
const payload = Object.assign({}, item, {
status: nextStatus,
pinned: toArchive ? false : (getAgeInDays(item.tanggal_publish) > AUTO_ARCHIVE_DAYS ? true : isPinned(item))
});
await SiwargaAPI.call('savePengumuman', payload);
$q.notify({
type: 'positive',
message: toArchive
? ('"' + item.judul + '" dipindahkan ke Arsip Berita Lama.')
: ('"' + item.judul + '" dipulihkan ke Berita & Info Terbaru.')
});
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
}
async function submitForm() {
saving.value = true;
try {
const payload = Object.assign({}, form);
if (uploadFile.value) {
payload.filePayload = await SiwargaAPI.readFileAsPayload(uploadFile.value, { maxBytes: 950 * 1024, maxDim: 1600 });
}
await SiwargaAPI.call('savePengumuman', payload);
$q.notify({ type: 'positive', message: 'Pengumuman berhasil disimpan.' });
dialog.value = false;
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
const reactionOptions = [
{ key: 'jempol', emoji: '👍', label: 'Jempol' },
{ key: 'senyum', emoji: '😊', label: 'Senyum' },
{ key: 'mantap', emoji: '🔥', label: 'Mantap' },
{ key: 'tepuk', emoji: '👏', label: 'Apresiasi' },
{ key: 'hati', emoji: '❤️', label: 'Suka' },
{ key: 'terima_kasih', emoji: '🙏', label: 'Terima Kasih' },
{ key: 'kaget', emoji: '😮', label: 'Wah!' }
];
const reactingId = ref('');
function getMyReactionIdentity() {
const u = props.user || {};
return String(u.id || u.username || '').trim().toLowerCase();
}
function getMyReaction(item) {
const myKey = getMyReactionIdentity();
if (!myKey || !item || !Array.isArray(item.reaksi)) return '';
const found = item.reaksi.find(r => String(r.user_id || r.username || '').trim().toLowerCase() === myKey);
return found ? String(found.emoji_key || '') : '';
}
function getReactionCount(item, emojiKey) {
if (!item || !Array.isArray(item.reaksi)) return 0;
return item.reaksi.filter(r => String(r.emoji_key || '') === emojiKey).length;
}
function getTotalReactions(item) {
return (item && Array.isArray(item.reaksi)) ? item.reaksi.length : 0;
}
function getReactionEmoji(emojiKey) {
const opt = reactionOptions.find(o => o.key === emojiKey);
return opt ? opt.emoji : '👍';
}
function getReactionTooltip(item, opt) {
const listReaksi = (item && Array.isArray(item.reaksi))
? item.reaksi.filter(r => String(r.emoji_key || '') === opt.key)
: [];
if (!listReaksi.length) return 'Beri reaksi ' + opt.label;
const names = listReaksi.slice(0, 6).map(r => r.nama + (r.no_rumah && r.no_rumah !== 'SEKRETARIAT' ? (' (' + r.no_rumah + ')') : ''));
const extra = listReaksi.length > 6 ? (' +' + (listReaksi.length - 6) + ' lainnya') : '';
return opt.label + ' (' + listReaksi.length + '): ' + names.join(', ') + extra;
}
async function toggleReaction(item, emojiKey) {
if (!item || !item.id || reactingId.value === item.id) return;
const prevReaksi = Array.isArray(item.reaksi) ? item.reaksi.map(r => Object.assign({}, r)) : [];
const u = props.user || {};
const myKey = getMyReactionIdentity();
if (!myKey) return;
const optimistic = prevReaksi.slice();
const idx = optimistic.findIndex(r => String(r.user_id || r.username || '').trim().toLowerCase() === myKey);
if (idx >= 0 && optimistic[idx].emoji_key === emojiKey) {
optimistic.splice(idx, 1);
} else {
const entry = {
user_id: String(u.id || ''),
username: String(u.username || ''),
nama: String(u.nama || u.username || 'Warga'),
no_rumah: String(u.no_rumah || ''),
emoji_key: emojiKey,
updated_at: new Date().toISOString()
};
if (idx >= 0) optimistic[idx] = entry;
else optimistic.push(entry);
}
const applyReaksi = (nextArr) => {
const inList = list.value.find(x => String(x.id) === String(item.id));
if (inList) inList.reaksi = nextArr;
if (readItem.value && String(readItem.value.id) === String(item.id)) {
readItem.value = Object.assign({}, readItem.value, { reaksi: nextArr });
}
};
applyReaksi(optimistic);
reactingId.value = item.id;
try {
const res = await SiwargaAPI.call('togglePengumumanReaction', {
pengumuman_id: item.id,
emoji_key: emojiKey
});
if (res && Array.isArray(res.reaksi)) {
applyReaksi(res.reaksi);
}
} catch (err) {
applyReaksi(prevReaksi);
$q.notify({ type: 'negative', message: err.message || 'Gagal menyimpan reaksi.' });
} finally {
reactingId.value = '';
}
}
function deleteItem(item) {
$q.dialog({ title: 'Hapus Pengumuman?', message: item.judul, cancel: true }).onOk(async () => {
try {
await SiwargaAPI.call('deletePengumuman', { id: item.id });
$q.notify({ type: 'positive', message: 'Pengumuman dihapus.' });
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
});
}
const popupEditorDialog = ref(false);
const popupLoading = ref(false);
const popupSaving = ref(false);
const popupImageFile = ref(null);
const popupImagePreview = ref('');
const popupRemoveImage = ref(false);
const popupForm = reactive({
enabled: false,
title: '',
badge: 'Informasi Ketua RT',
theme: 'teal',
content: '',
image_url: '',
image_id: '',
link_menu: '',
link_label: '',
display_mode: 'every_login',
start_date: '',
end_date: '',
version_id: '',
updated_at: '',
updated_by: ''
});
const popupThemeOptions = [
{ value: 'teal', label: 'Hijau Tosca (Resmi RT)' },
{ value: 'amber', label: 'Kuning Emas (Himbauan)' },
{ value: 'red', label: 'Merah (Penting / Darurat)' },
{ value: 'indigo', label: 'Biru Indigo (Agenda & Program)' }
];
const popupDisplayModeOptions = [
{ value: 'every_login', label: 'Setiap kali berhasil login (1x per sesi login)' },
{ value: 'once_per_day', label: 'Maksimal 1 kali sehari per akun' },
{ value: 'once_per_update', label: 'Sekali per pembaruan (warga bisa centang Jangan tampilkan lagi)' }
];
const popupLinkMenuOptions = [
{ value: '', label: 'Tidak ada tombol pintasan' },
{ value: 'info', label: 'Berita & Pengumuman RT' },
{ value: 'kegiatan', label: 'Agenda Kegiatan & Pengaduan' },
{ value: 'finance_ipl', label: 'Tagihan & Bayar IPL' },
{ value: 'finance_kas', label: 'Buku Arus Kas RT' },
{ value: 'finance_report', label: 'Laporan Keuangan RT' },
{ value: 'surat', label: 'Layanan Surat Pengantar' },
{ value: 'profile', label: 'Profil, KK/KTP & Password' },
{ value: 'warga', label: 'Data Warga & Keluarga' }
];
const popupSummary = computed(() => {
try {
const raw = props.settings && props.settings.popup_info_json;
if (raw && String(raw).trim()) {
const parsed = JSON.parse(String(raw));
if (parsed && typeof parsed === 'object') return parsed;
}
} catch (e) {}
return { enabled: false };
});
function fillPopupForm(p) {
const cfg = p || {};
popupForm.enabled = Boolean(cfg.enabled);
popupForm.title = String(cfg.title || '');
popupForm.badge = String(cfg.badge || 'Informasi Ketua RT');
popupForm.theme = String(cfg.theme || 'teal');
popupForm.content = String(cfg.content || '');
popupForm.image_url = String(cfg.image_url || '');
popupForm.image_id = String(cfg.image_id || '');
popupForm.link_menu = String(cfg.link_menu || '');
popupForm.link_label = String(cfg.link_label || '');
popupForm.display_mode = String(cfg.display_mode || 'every_login');
popupForm.start_date = String(cfg.start_date || '');
popupForm.end_date = String(cfg.end_date || '');
popupForm.version_id = String(cfg.version_id || '');
popupForm.updated_at = String(cfg.updated_at || '');
popupForm.updated_by = String(cfg.updated_by || '');
popupImageFile.value = null;
popupImagePreview.value = '';
popupRemoveImage.value = false;
}
async function openPopupEditorDialog() {
if (!canEditOrg.value) return;
fillPopupForm(popupSummary.value);
popupEditorDialog.value = true;
popupLoading.value = true;
try {
const res = await SiwargaAPI.call('getPopupInfo');
if (res && res.popup) {
fillPopupForm(res.popup);
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
popupLoading.value = false;
}
}
function onPickPopupImage(file) {
popupRemoveImage.value = false;
if (!file) {
popupImagePreview.value = '';
return;
}
const reader = new FileReader();
reader.onload = () => {
popupImagePreview.value = String(reader.result || '');
};
reader.readAsDataURL(file);
}
function clearPopupImage() {
popupImageFile.value = null;
popupImagePreview.value = '';
popupForm.image_url = '';
popupForm.image_id = '';
popupRemoveImage.value = true;
}
function triggerPreviewPopup() {
const draft = Object.assign({}, popupForm, {
enabled: true,
image_url: popupImagePreview.value || popupForm.image_url || '',
updated_at: popupForm.updated_at || new Date().toISOString().substring(0, 19),
updated_by: popupForm.updated_by || (props.user && props.user.nama) || 'Ketua RT'
});
emit('preview-popup', draft);
}
async function submitPopupInfo() {
if (!canEditOrg.value) return;
popupSaving.value = true;
try {
const payload = {
enabled: Boolean(popupForm.enabled),
title: String(popupForm.title || '').trim(),
badge: String(popupForm.badge || 'Informasi Ketua RT').trim(),
theme: popupForm.theme || 'teal',
content: String(popupForm.content || '').trim(),
link_menu: popupForm.link_menu || '',
link_label: String(popupForm.link_label || '').trim(),
display_mode: popupForm.display_mode || 'every_login',
start_date: popupForm.start_date || '',
end_date: popupForm.end_date || '',
remove_image: Boolean(popupRemoveImage.value)
};
if (popupImageFile.value) {
payload.imageFilePayload = await SiwargaAPI.readFileAsPayload(popupImageFile.value, { maxDim: 1400, maxBytes: 950 * 1024 });
}
const res = await SiwargaAPI.call('savePopupInfo', payload);
if (res && res.popup) {
fillPopupForm(res.popup);
}
if (res && res.popup_info_json) {
emit('settings-updated', { popup_info_json: res.popup_info_json });
}
popupEditorDialog.value = false;
$q.notify({ type: 'positive', timeout: 4500, message: (res && res.message) || 'Pop-Up Informasi Ketua RT berhasil disimpan!' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
popupSaving.value = false;
}
}
watch(() => props.openPopupEditor, (val) => {
if (val && canEditOrg.value) {
openPopupEditorDialog();
emit('clear-open-popup-editor');
}
});
onMounted(() => {
loadData();
if (props.openPopupEditor && canEditOrg.value) {
openPopupEditorDialog();
emit('clear-open-popup-editor');
}
});
return {
isAdmin, canManage, canEditOrg, canUpdateOrgPhoto, loading, saving, activeTab, search, filterKategori,
popupEditorDialog, popupLoading, popupSaving, popupImageFile, popupImagePreview, popupForm,
popupThemeOptions, popupDisplayModeOptions, popupLinkMenuOptions, popupSummary,
openPopupEditorDialog, onPickPopupImage, clearPopupImage, triggerPreviewPopup, submitPopupInfo,
activeNewsList, archivedNewsList, unreadNewCount, filteredList,
dialog, readDialog, readItem, form, uploadFile,
infoCameraRef, infoMultiRef, uploadingGaleri, uploadGaleriProgressText, removingPhotoId,
lightboxDialog, lightboxPhoto,
orgLoading, orgSaving, orgData, orgDetailDialog, orgDetailItem,
orgMemberDialog, orgMemberForm, orgPhotoCamRef, orgPhotoFileRef, orgPhotoUploading,
orgQuickPhotoDialog, orgQuickPhotoTarget, orgQuickPhotoSaving, orgQuickCamRef, orgQuickFileRef,
orgMetaDialog, orgMetaForm, orgLevelOptions, orgJabatanSuggestions,
orgPenasehat, orgKetua, orgInti, orgSeksi, orgSeksiGroups,
getInitials, buildWaUrl, loadOrgStructure, openOrgDetail, openOrgMemberDialog,
triggerOrgPhotoCam, triggerOrgPhotoFile, onPickOrgMemberPhoto, submitOrgMember,
openOrgQuickPhotoDialog, triggerOrgQuickCam, triggerOrgQuickFile, onPickOrgQuickPhoto, removeOrgQuickPhoto,
moveOrgMember, moveOrgSeksiGroup, deleteOrgMember, openOrgMetaDialog, submitOrgMeta, confirmResetOrgDefault, printOrgChart,
priorityColor, isPinned, isRecentInfo, isManuallyArchived, isArchivedItem, isUnreadNews, isReadByMe, isNewBadgeVisible,
cardAccentStyle, readerHeaderClass, isImageLampiran, getLampiranPreviewUrl, getPhotoPreviewUrl, getCardCoverUrl, shouldShowSingleLampiran,
formatDateLongID, formatRelativeAge, openReadDialog, markAllAsRead, toggleArchiveItem,
triggerInfoCamera, triggerInfoMulti, onPickInfoGaleriFiles, removeInfoGaleriPhoto, openPhotoLightbox,
openForm, submitForm, deleteItem,
reactionOptions, reactingId, getMyReaction, getReactionCount, getTotalReactions, getReactionEmoji, getReactionTooltip, toggleReaction,
formatDateID: SiwargaAPI.formatDateID
};
}
};