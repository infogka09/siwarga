(function () {
const TOKEN_KEY = 'siwarga_session_token';
const MOCK_DB_KEY = 'siwarga_local_mock_db_v1';
window.SIWARGA_SRI = {
'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js': 'sha384-JcnsjUPPylna1s1fvi1u12X5qjY5OL56iySh75FdtrwhO/SWXgMjoVqcKyIIWOLk',
'https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js': 'sha384-Xl/CUCfJbzsngMp0CFxkmF0VW/8C160IsGujqeQlIhaGxKz2+JsIGORFqtCPeldF',
'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js': 'sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw',
'https://unpkg.com/xlsx@0.18.5/dist/xlsx.full.min.js': 'sha384-vtjasyidUo0kW94K5MXDXntzOJpQgBKXmE7e2Ga4LG0skTTLeBi97eFAXsqewJjw'
};
const isGasEnv = typeof google !== 'undefined' && google.script && google.script.run;
function getRemoteApiUrl() {
return typeof window !== 'undefined' && window.SIWARGA_API_URL
? String(window.SIWARGA_API_URL).trim()
: '';
}
const LOGO_TANGSEL_DATA_URL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJYAAACRCAMAAAAW2rFoAAAB/lBMVEVinGeboGhaoZhoXV7fmZSPY2ThwSEjkGjaZ1/W7eij2NcTFBafoJPgy7gOXmHWthzYi3QumbBVLSyhoCVVMEgaHyXKIxuxIRpqSjWcxrMNZ4Jbssd0xdG4QzoXYDpid4rFwkW4u8L////WvcMBgTt/f38gNEUCjsKdfYWbwlEHERAQEhPWTT5+mzisPECZmZn/AADYfIAAfwAqVVV+xai6wTvPPkP//wAAAAACk7f8/PsIjawBqI0CBAYPi5Pr5uXwuwwCAQRzqGrz1tHNui53eXhOmHABO0woKyzV19WquVLttrHOV0+KqVEDBgUGeEkTeJGTtVfHODEFIyoUkZQuMzK2NzEulIoMFRh3pVa1trTIycnvycYCeDrTdnECk8Hol5FNFy84lXkGGyO2Kia2SUcAAgIMZnvqqafy49tymVGwwlK3VU4ljY2rqS0SFhipqakEhHPRaWVOqVqUlpPIRDoCAwS2tjeTd2zKKiYBAQKLiYrLSEVISEmYpTbXlY8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAk84lTAAAAgHRSTlP////+///////+/97//v7///////8i//////7////+////Af//Av3///90t////wUB/wIG////AQD+/v7/8P7+/yr////+///8/v////9u//z///7//P//+P/+/v/////////7//9S//////////80/v////7/rf///5D+//3//9CtD3EAABiNSURBVHja7Zz5Q9ra8sCTEPZVvXVpa9e7vPd963evyZcECaZAgkiEsIpcBAsIXKUiLgj/+nfOSQLB2rrQ9t0f7oghCYF8mJkzM+fkEOLd71KIP7D+wPoD6/eMtfk95MFYm+7gd5DDh2L9lrO83JpHjHeff/5VS+7fHo5VYL618NHth2Mdf3Os2MOxNrG2SiVBEgSa5gVJkgSvJDAMWiuhNUloSk1hPG7ysAP2lhgGLbylppcXKmM4lJFoiS9JXsELr5XwQeitJfjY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';
const SURAT_BIO_FIELD_CATALOG = [
{ key: 'nama', label: 'Nama', desc: 'Nama Lengkap Pemohon' },
{ key: 'nik', label: 'NIK', desc: 'Nomor Induk Kependudukan' },
{ key: 'no_kk', label: 'No. KK', desc: 'Nomor Kartu Keluarga' },
{ key: 'nik_kk', label: 'NIK / No. KK', desc: 'Gabungan NIK / No. KK' },
{ key: 'ttl', label: 'Tempat / Tgl. Lahir', desc: 'Tempat & Tanggal Lahir' },
{ key: 'jk', label: 'Jenis Kelamin', desc: 'Laki-laki / Perempuan' },
{ key: 'kewarganegaraan', label: 'Kewarganegaraan', desc: 'Default: Indonesia' },
{ key: 'agama', label: 'Agama', desc: 'Agama pemohon' },
{ key: 'status_kawin', label: 'Status Perkawinan', desc: 'Kawin / Belum Kawin / dll.' },
{ key: 'pekerjaan', label: 'Pekerjaan', desc: 'Pekerjaan pemohon' },
{ key: 'no_hp', label: 'No. HP / WA', desc: 'Nomor telepon / WhatsApp' },
{ key: 'alamat', label: 'Alamat', desc: 'Alamat lengkap rumah' },
{ key: 'no_rumah', label: 'No. Rumah', desc: 'Blok / Nomor Rumah' }
];
const DEFAULT_SURAT_TEMPLATES = [
{
id: 'pengantar_ktp',
nama: 'Surat Pengantar KTP',
judul: 'SURAT KETERANGAN PENGANTAR',
nomor_format: 'rt_rw',
pembuka: 'Yang bertanda tangan di bawah ini, Pengurus RT.{rt2} RW.{rw2}, {kelurahan}, {kota}, dengan ini menerangkan bahwa:',
indent_pembuka: true,
bio_fields: [
{ key: 'nama', label: 'Nama' },
{ key: 'jk', label: 'Jenis Kelamin' },
{ key: 'ttl', label: 'Tempat / Tgl. Lahir' },
{ key: 'kewarganegaraan', label: 'Kewarganegaraan' },
{ key: 'agama', label: 'Agama' },
{ key: 'status_kawin', label: 'Status Perkawinan' },
{ key: 'pekerjaan', label: 'Pekerjaan' },
{ key: 'alamat', label: 'Alamat' }
],
section_title: '',
section_bold: false,
custom_fields: [],
show_keperluan_row: false,
keperluan_label: 'Keperluan Pengurusan KTP',
keperluan_placeholder: 'Contoh: Pembuatan KTP baru / Perpanjangan / Perubahan data KTP',
keperluan_required: true,
isi_paragraf: 'Orang tersebut di atas adalah benar-benar warga RT.{rt2} RW.{rw2} {kelurahan}. Surat keterangan pengantar ini dibuat sebagai kelengkapan pengurusan/pembuatan Kartu Tanda Penduduk (KTP) ({keperluan}).',
indent_isi: true,
ketentuan: [],
penutup: 'Demikian Surat Pengantar ini dibuat untuk dapat dipergunakan sebagaimana mestinya.',
ttd_kiri: 'ketua_rw',
aktif: true
},
{
id: 'pengantar_kk',
nama: 'Surat Pengantar KK',
judul: 'SURAT KETERANGAN PENGANTAR',
nomor_format: 'rt_rw',
pembuka: 'Yang bertanda tangan di bawah ini, Pengurus RT.{rt2} RW.{rw2}, {kelurahan}, {kota}, dengan ini menerangkan bahwa:',
indent_pembuka: true,
bio_fields: [
{ key: 'nama', label: 'Nama' },
{ key: 'nik', label: 'NIK' },
{ key: 'no_kk', label: 'No. KK Lama' },
{ key: 'ttl', label: 'Tempat / Tgl. Lahir' },
{ key: 'jk', label: 'Jenis Kelamin' },
{ key: 'kewarganegaraan', label: 'Kewarganegaraan' },
{ key: 'agama', label: 'Agama' },
{ key: 'status_kawin', label: 'Status Perkawinan' },
{ key: 'pekerjaan', label: 'Pekerjaan' },
{ key: 'alamat', label: 'Alamat' }
],
section_title: '',
section_bold: false,
custom_fields: [],
show_keperluan_row: false,
keperluan_label: 'Keperluan Pengurusan KK',
keperluan_placeholder: 'Contoh: Pembuatan KK baru / Penambahan anggota keluarga / Pembaruan KK',
keperluan_required: true,
isi_paragraf: 'Orang tersebut di atas adalah benar-benar warga RT.{rt2} RW.{rw2} {kelurahan}. Surat keterangan pengantar ini dibuat sebagai kelengkapan pengurusan/pembuatan Kartu Keluarga (KK) ({keperluan}).',
indent_isi: true,
ketentuan: [],
penutup: 'Demikian Surat Pengantar ini dibuat untuk dapat dipergunakan sebagaimana mestinya.',
ttd_kiri: 'ketua_rw',
aktif: true
},
{
id: 'pengantar_skck',
nama: 'Surat Pengantar SKCK',
judul: 'SURAT KETERANGAN PENGANTAR',
nomor_format: 'rt_rw',
pembuka: 'Yang bertanda tangan di bawah ini, Pengurus RT.{rt2} RW.{rw2}, {kelurahan}, {kota}, dengan ini menerangkan bahwa:',
indent_pembuka: true,
bio_fields: [
{ key: 'nama', label: 'Nama' },
{ key: 'nik', label: 'NIK' },
{ key: 'ttl', label: 'Tempat / Tgl. Lahir' },
{ key: 'jk', label: 'Jenis Kelamin' },
{ key: 'kewarganegaraan', label: 'Kewarganegaraan' },
{ key: 'agama', label: 'Agama' },
{ key: 'pekerjaan', label: 'Pekerjaan' },
{ key: 'alamat', label: 'Alamat' }
],
section_title: '',
section_bold: false,
custom_fields: [],
show_keperluan_row: false,
keperluan_label: 'Keperluan Pembuatan SKCK',
keperluan_placeholder: 'Contoh: Melamar pekerjaan / Persyaratan administrasi CPNS',
keperluan_required: true,
isi_paragraf: 'Orang tersebut di atas adalah benar-benar warga RT.{rt2} RW.{rw2} {kelurahan}. Surat keterangan pengantar ini dibuat sebagai kelengkapan pengurusan/pembuatan SKCK untuk keperluan {keperluan}.',
indent_isi: true,
ketentuan: [],
penutup: 'Demikian Surat Pengantar ini dibuat untuk dapat dipergunakan sebagaimana mestinya.',
ttd_kiri: 'ketua_rw',
aktif: true
},
{
id: 'ket_domisili',
nama: 'Surat Keterangan Domisili',
judul: 'SURAT KETERANGAN DOMISILI',
nomor_format: 'rt_rw',
pembuka: 'Yang bertanda tangan di bawah ini, Pengurus RT.{rt2} RW.{rw2}, {kelurahan} {kota}, dengan ini menerangkan bahwa:',
indent_pembuka: true,
bio_fields: [
{ key: 'nama', label: 'Nama' },
{ key: 'ttl', label: 'Tempat / Tgl. Lahir' },
{ key: 'jk', label: 'Jenis Kelamin' },
{ key: 'pekerjaan', label: 'Pekerjaan' },
{ key: 'agama', label: 'Agama' },
{ key: 'status_kawin', label: 'Status Perkawinan' },
{ key: 'kewarganegaraan', label: 'Kewarganegaraan' },
{ key: 'alamat', label: 'Alamat' }
],
section_title: '',
section_bold: false,
custom_fields: [],
show_keperluan_row: false,
keperluan_label: 'Kelengkapan Pengurusan / Keperluan',
keperluan_placeholder: 'Contoh: Pembuatan rekening bank / Pendaftaran sekolah anak',
keperluan_required: true,
isi_paragraf: 'Orang tersebut di atas adalah benar-benar warga kami dan berdomisili di RT.{rt2} RW.{rw2}, {kelurahan}, {kota}. Surat ini dibuat sebagai kelengkapan pengurusan {keperluan}.',
indent_isi: true,
ketentuan: [],
penutup: 'Demikian surat keterangan ini dibuat, untuk dapat dipergunakan sebagaimana mestinya.',
ttd_kiri: 'ketua_rw',
aktif: true
},
{
id: 'pengantar_domisili',
nama: 'Surat Pengantar Tempat Tinggal (Domisili)',
judul: 'SURAT KETERANGAN PENGANTAR TEMPAT TINGGAL',
nomor_format: 'rt_rw',
pembuka: 'Yang bertanda tangan di bawah ini, Pengurus RT.{rt2} RW.{rw2}, {kelurahan} {kota}, dengan ini menerangkan bahwa:',
indent_pembuka: true,
bio_fields: [
{ key: 'nama', label: 'Nama' },
{ key: 'ttl', label: 'Tempat / Tgl. Lahir' },
{ key: 'jk', label: 'Jenis Kelamin' },
{ key: 'pekerjaan', label: 'Pekerjaan' },
{ key: 'agama', label: 'Agama' },
{ key: 'status_kawin', label: 'Status Perkawinan' },
{ key: 'kewarganegaraan', label: 'Kewarganegaraan' },
{ key: 'alamat', label: 'Alamat' }
],
section_title: '',
section_bold: false,
custom_fields: [],
show_keperluan_row: false,
keperluan_label: 'Kelengkapan Pengurusan / Keperluan',
keperluan_placeholder: 'Contoh: Surat Keterangan Domisili di Kelurahan / Administrasi kantor',
keperluan_required: true,
isi_paragraf: 'Orang tersebut di atas adalah benar-benar warga kami dan bertempat tinggal di RT.{rt2} RW.{rw2}, {kelurahan}, {kota}. Surat keterangan pengantar tempat tinggal ini dibuat sebagai kelengkapan pengurusan {keperluan}.',
indent_isi: true,
ketentuan: [],
penutup: 'Demikian surat keterangan ini dibuat, untuk dapat dipergunakan sebagaimana mestinya.',
ttd_kiri: 'ketua_rw',
aktif: true
},
{
id: 'ket_usaha',
nama: 'Surat Keterangan Usaha (SKU)',
judul: 'SURAT KETERANGAN USAHA',
nomor_format: 'rt_rw',
pembuka: 'Yang bertanda tangan di bawah ini, Pengurus RT.{rt2} RW.{rw2}, {kelurahan}, {kota}, dengan ini menerangkan bahwa:',
indent_pembuka: true,
bio_fields: [
{ key: 'nama', label: 'Nama' },
{ key: 'nik', label: 'NIK' },
{ key: 'ttl', label: 'Tempat / Tgl. Lahir' },
{ key: 'jk', label: 'Jenis Kelamin' },
{ key: 'kewarganegaraan', label: 'Kewarganegaraan' },
{ key: 'agama', label: 'Agama' },
{ key: 'pekerjaan', label: 'Pekerjaan' },
{ key: 'no_hp', label: 'No. HP / WA' },
{ key: 'alamat', label: 'Alamat' }
],
section_title: '',
section_bold: false,
custom_fields: [
{ key: 'nama_usaha', label: 'Nama / Jenis Usaha', placeholder: 'Contoh: Warung Sembako / Jasa Laundry', required: true, display_mode: 'inline' },
{ key: 'lokasi_usaha', label: 'Lokasi / Alamat Usaha', placeholder: 'Contoh: Perumahan Griya Kedaung Asri Blok B13', required: true, display_mode: 'inline' }
],
show_keperluan_row: false,
keperluan_label: 'Keperluan SKU',
keperluan_placeholder: 'Contoh: Pengajuan KUR / NIB / Administrasi perbankan',
keperluan_required: true,
isi_paragraf: 'Orang tersebut di atas mempunyai usaha {nama_usaha} yang berlokasi di {lokasi_usaha}. Surat keterangan usaha ini dibuat untuk keperluan {keperluan}.',
indent_isi: true,
ketentuan: [],
penutup: 'Demikian Surat Keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.',
ttd_kiri: 'ketua_rw',
aktif: true
},
{
id: 'ket_tidak_mampu',
nama: 'Surat Keterangan Tidak Mampu (SKTM)',
judul: 'SURAT KETERANGAN TIDAK MAMPU',
nomor_format: 'rt_rw',
pembuka: 'Yang bertanda tangan di bawah ini, Pengurus RT.{rt2} RW.{rw2}, {kelurahan}, {kota}, dengan ini menerangkan bahwa:',
indent_pembuka: true,
bio_fields: [
{ key: 'nama', label: 'Nama' },
{ key: 'nik', label: 'NIK' },
{ key: 'ttl', label: 'Tempat / Tgl. Lahir' },
{ key: 'jk', label: 'Jenis Kelamin' },
{ key: 'kewarganegaraan', label: 'Kewarganegaraan' },
{ key: 'agama', label: 'Agama' },
{ key: 'alamat', label: 'Alamat' }
],
section_title: '',
section_bold: false,
custom_fields: [
{ key: 'nama_orang_tua', label: 'Nama Orang Tua', placeholder: 'Contoh: Bapak ... / Ibu ...', required: true, display_mode: 'bio' }
],
show_keperluan_row: false,
keperluan_label: 'Keperluan SKTM',
keperluan_placeholder: 'Contoh: Pengajuan beasiswa / KIP / Bantuan biaya berobat',
keperluan_required: true,
isi_paragraf: 'Orang tersebut di atas adalah benar warga RT.{rt2} RW.{rw2}, {kelurahan}, {kota} dan benar-benar berasal dari keluarga tidak mampu. Surat keterangan ini dibuat untuk keperluan {keperluan}.',
indent_isi: true,
ketentuan: [],
penutup: 'Demikian Surat Keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.',
ttd_kiri: 'ketua_rw',
aktif: true
},
{
id: 'ket_pindah',
nama: 'Surat Keterangan Pindah',
judul: 'SURAT KETERANGAN PINDAH',
nomor_format: 'rt_rw',
pembuka: 'Yang bertanda tangan di bawah ini, Pengurus RT.{rt2} RW.{rw2}, {kelurahan}, {kota}, dengan ini menerangkan bahwa:',
indent_pembuka: true,
bio_fields: [
{ key: 'nama', label: 'Nama' },
{ key: 'nik', label: 'NIK' },
{ key: 'ttl', label: 'Tempat / Tgl. Lahir' },
{ key: 'jk', label: 'Jenis Kelamin' },
{ key: 'kewarganegaraan', label: 'Kewarganegaraan' },
{ key: 'agama', label: 'Agama' },
{ key: 'pekerjaan', label: 'Pekerjaan' },
{ key: 'no_hp', label: 'No. HP / WA' },
{ key: 'alamat', label: 'Alamat Asal' }
],
section_title: '',
section_bold: false,
custom_fields: [
{ key: 'pendidikan_terakhir', label: 'Pendidikan Terakhir', placeholder: 'Contoh: S1 / SMA / Diploma', required: false, display_mode: 'bio' },
{ key: 'pindah_ke', label: 'Pindah Ke (Alamat Tujuan)', placeholder: 'Contoh: Jl. Melati No. 10, Kel. ..., Kec. ..., Kota ...', required: true, display_mode: 'bio' },
{ key: 'alasan_pindah', label: 'Alasan Pindah', placeholder: 'Contoh: Pekerjaan / Menempati rumah baru / Ikut keluarga', required: true, display_mode: 'bio' },
{ key: 'pengikut_sejumlah', label: 'Pengikut Sejumlah', placeholder: 'Contoh: 3 Orang (Istri & 2 Anak) / Tidak ada', required: false, display_mode: 'bio' }
],
show_keperluan_row: false,
keperluan_label: 'Keperluan Surat Pindah',
keperluan_placeholder: 'Contoh: Pengurusan Surat Pindah (SKPWNI) di Kelurahan / Disdukcapil',
keperluan_required: true,
isi_paragraf: 'Surat keterangan pindah ini dibuat untuk keperluan {keperluan}.',
indent_isi: true,
ketentuan: [],
penutup: 'Demikian Surat Keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.',
ttd_kiri: 'ketua_rw',
aktif: true
},
{
id: 'izin_keramaian',
nama: 'Surat Izin Keramaian / Hajatan',
judul: 'SURAT KETERANGAN IZIN KERAMAIAN',
nomor_format: 'rt_rw',
pembuka: 'Yang bertanda tangan di bawah ini, Pengurus RT.{rt2} RW.{rw2}, {kelurahan}, {kota}, dengan ini menerangkan bahwa:',
indent_pembuka: false,
bio_fields: [
{ key: 'nama', label: 'Nama' },
{ key: 'nik', label: 'NIK' },
{ key: 'no_hp', label: 'No. HP / WA' },
{ key: 'alamat', label: 'Alamat' }
],
section_title: 'Benar merupakan warga setempat dan bermaksud mengadakan kegiatan keramaian dengan rincian sebagai berikut:',
section_bold: false,
custom_fields: [
{ key: 'jenis_acara', label: 'Jenis Acara', placeholder: 'Contoh: Resepsi Pernikahan / Syukuran / Khitanan', required: true, display_mode: 'section' },
{ key: 'hari_tanggal', label: 'Hari / Tanggal', placeholder: 'Contoh: Minggu, 20 Desember 2026', required: true, display_mode: 'section' },
{ key: 'waktu_acara', label: 'Waktu', placeholder: 'Contoh: 09.00 s.d. 16.00 WIB', required: true, display_mode: 'section' },
{ key: 'tempat_acara', label: 'Tempat', placeholder: 'Contoh: Rumah Blok B13 / Balai Warga GKA', required: true, display_mode: 'section' },
{ key: 'jumlah_tamu', label: 'Perkiraan Jumlah Tamu', placeholder: 'Contoh: ± 150 orang', required: false, display_mode: 'section' }
],
show_keperluan_row: false,
keperluan_label: 'Maksud / Keperluan',
keperluan_placeholder: 'Contoh: Izin lingkungan & pengantar izin keramaian RW / Kelurahan / Polsek',
keperluan_required: true,
isi_paragraf: 'Sehubungan dengan hal tersebut, pengurus RT.{rt2} RW.{rw2} pada prinsipnya memberikan izin/persetujuan lingkungan dengan ketentuan penyelenggara wajib:',
indent_isi: false,
ketentuan: [
'Menjaga keamanan, ketertiban, dan kenyamanan warga sekitar, termasuk mengatur parkir kendaraan agar tidak mengganggu akses jalan.',
'Menyesuaikan volume/suara hiburan serta menghormati waktu ibadah.',
'Membersihkan kembali area/lingkungan sekitar setelah acara selesai.'
],
penutup: 'Surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya, termasuk sebagai pengantar pengurusan izin lanjutan ke tingkat RW, Kelurahan atau Kepolisian setempat.',
ttd_kiri: 'ketua_rw',
aktif: true
},
{
id: 'pengantar_umum',
nama: 'Surat Pengantar (Umum / Lain-lain)',
judul: 'SURAT PENGANTAR',
nomor_format: 'rt_rw',
pembuka: 'Yang bertanda tangan di bawah ini, Pengurus RT.{rt3} RW.{rw3}, {kelurahan} {kota}, dengan ini menerangkan bahwa:',
indent_pembuka: false,
bio_fields: [
{ key: 'nama', label: 'Nama' },
{ key: 'nik_kk', label: 'NIK / No. KK' },
{ key: 'jk', label: 'Jenis Kelamin' },
{ key: 'ttl', label: 'Tempat / Tgl. Lahir' },
{ key: 'kewarganegaraan', label: 'Kewarganegaraan' },
{ key: 'agama', label: 'Agama' },
{ key: 'pekerjaan', label: 'Pekerjaan' },
{ key: 'alamat', label: 'Alamat' }
],
section_title: 'Mengajukan Permohonan:',
section_bold: true,
custom_fields: [],
show_keperluan_row: true,
keperluan_label: 'Maksud / Keperluan',
keperluan_placeholder: 'Contoh: Pengurusan surat pengantar nikah / akta kelahiran / administrasi lainnya',
keperluan_required: true,
isi_paragraf: '',
indent_isi: false,
ketentuan: [],
penutup: 'Demikian Surat Pengantar ini dibuat untuk dapat dipergunakan sebagaimana mestinya.',
ttd_kiri: 'ketua_rw',
aktif: true
}
];
function parseSuratTemplates(settingsObj) {
try {
if (settingsObj && settingsObj.surat_templates_json) {
const parsed = JSON.parse(settingsObj.surat_templates_json);
if (Array.isArray(parsed) && parsed.length) return parsed;
}
} catch (e) {}
return JSON.parse(JSON.stringify(DEFAULT_SURAT_TEMPLATES));
}
function resolveSuratTemplate(surat, templates) {
const list = Array.isArray(templates) && templates.length ? templates : DEFAULT_SURAT_TEMPLATES;
const item = surat || {};
const tid = String(item.template_id || '').trim().toLowerCase();
if (tid) {
const byId = list.find(function (t) { return String(t.id).toLowerCase() === tid; });
if (byId) return byId;
}
const jenis = String(item.jenis_surat || '').trim().toLowerCase();
if (jenis) {
const exact = list.find(function (t) { return String(t.nama || '').trim().toLowerCase() === jenis; });
if (exact) return exact;
const findId = function (id) { return list.find(function (t) { return t.id === id; }); };
if (jenis.indexOf('ktp') !== -1 && findId('pengantar_ktp')) return findId('pengantar_ktp');
if (jenis.indexOf('kk') !== -1 && jenis.indexOf('pengantar') !== -1 && findId('pengantar_kk')) return findId('pengantar_kk');
if (jenis.indexOf('skck') !== -1 && findId('pengantar_skck')) return findId('pengantar_skck');
if (jenis.indexOf('tempat tinggal') !== -1 && findId('pengantar_domisili')) return findId('pengantar_domisili');
if (jenis.indexOf('domisili') !== -1 && findId('ket_domisili')) return findId('ket_domisili');
if ((jenis.indexOf('usaha') !== -1 || jenis.indexOf('sku') !== -1) && findId('ket_usaha')) return findId('ket_usaha');
if ((jenis.indexOf('tidak mampu') !== -1 || jenis.indexOf('sktm') !== -1) && findId('ket_tidak_mampu')) return findId('ket_tidak_mampu');
if (jenis.indexOf('pindah') !== -1 && findId('ket_pindah')) return findId('ket_pindah');
if ((jenis.indexOf('keramaian') !== -1 || jenis.indexOf('hajatan') !== -1) && findId('izin_keramaian')) return findId('izin_keramaian');
if (jenis.indexOf('pengantar') !== -1 && findId('pengantar_umum')) return findId('pengantar_umum');
}
const fallback = list.find(function (t) { return t.id === 'pengantar_umum'; }) || list[0];
if (jenis && fallback && fallback.id === 'pengantar_umum' && jenis !== 'surat pengantar' && jenis.indexOf('pengantar') === -1) {
return Object.assign({}, fallback, { judul: String(item.jenis_surat || fallback.judul).trim().toUpperCase() });
}
return fallback;
}
function renderSuratPlaceholders(text, vars) {
return String(text || '').replace(/\{([a-zA-Z0-9_]+)\}/g, function (match, key) {
if (vars && Object.prototype.hasOwnProperty.call(vars, key) && vars[key] !== undefined && vars[key] !== null) {
return String(vars[key]);
}
return match;
});
}
function getSuratTemplateType(jenisSurat) {
const s = String(jenisSurat || '').trim().toLowerCase();
if (s.indexOf('domisili') !== -1) return 'domisili';
if (s.indexOf('pengantar') !== -1) return 'pengantar';
return 'default';
}
function formatRupiah(amount) {
const num = Math.round(Number(amount || 0));
const sign = num < 0 ? '-' : '';
return sign + 'Rp ' + Math.abs(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
function terbilangRupiah(angka) {
const n = Math.floor(Math.abs(Number(angka) || 0));
if (n === 0) return 'Nol Rupiah';
const satuan = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
function toWords(x) {
if (x < 12) return satuan[x];
if (x < 20) return toWords(x - 10) + ' Belas';
if (x < 100) return toWords(Math.floor(x / 10)) + ' Puluh' + (x % 10 ? (' ' + toWords(x % 10)) : '');
if (x < 200) return 'Seratus' + (x - 100 ? (' ' + toWords(x - 100)) : '');
if (x < 1000) return toWords(Math.floor(x / 100)) + ' Ratus' + (x % 100 ? (' ' + toWords(x % 100)) : '');
if (x < 2000) return 'Seribu' + (x - 1000 ? (' ' + toWords(x - 1000)) : '');
if (x < 1000000) return toWords(Math.floor(x / 1000)) + ' Ribu' + (x % 1000 ? (' ' + toWords(x % 1000)) : '');
if (x < 1000000000) return toWords(Math.floor(x / 1000000)) + ' Juta' + (x % 1000000 ? (' ' + toWords(x % 1000000)) : '');
if (x < 1000000000000) return toWords(Math.floor(x / 1000000000)) + ' Miliar' + (x % 1000000000 ? (' ' + toWords(x % 1000000000)) : '');
return toWords(Math.floor(x / 1000000000000)) + ' Triliun' + (x % 1000000000000 ? (' ' + toWords(x % 1000000000000)) : '');
}
return toWords(n).replace(/\s+/g, ' ').trim() + ' Rupiah';
}
function parsePayrollStaff(settingsObj) {
const s = settingsObj || {};
try {
if (s.payroll_staff_json) {
const arr = JSON.parse(s.payroll_staff_json);
if (Array.isArray(arr)) {
return arr.filter(function (x) { return x && String(x.nama || '').trim(); }).map(function (x, i) {
const jenis = String(x.jenis || 'security').trim().toLowerCase() === 'sampah' ? 'sampah' : 'security';
return {
id: String(x.id || ('STF-' + (i + 1))),
nama: String(x.nama || '').trim(),
jenis: jenis,
jabatan: String(x.jabatan || '').trim() || (jenis === 'sampah' ? 'Petugas Sampah' : 'Security / Satpam'),
gaji_pokok: Math.max(0, Number(x.gaji_pokok) || 0),
kategori_kas: String(x.kategori_kas || '').trim() || (jenis === 'sampah' ? 'Kebersihan & Sampah' : 'Keamanan & PJU'),
metode: String(x.metode || 'Tunai').trim() || 'Tunai',
no_hp_rekening: String(x.no_hp_rekening || '').trim(),
catatan: String(x.catatan || '').trim(),
status: String(x.status || 'Aktif').trim() === 'Nonaktif' ? 'Nonaktif' : 'Aktif'
};
});
}
}
} catch (e) {}
return [];
}
function formatRibuan(val, emptyIfZero) {
if (val === '' || val === null || val === undefined) return '';
const digits = String(val).replace(/[^0-9]/g, '');
if (!digits) return '';
const num = parseInt(digits, 10);
if (isNaN(num)) return '';
if (emptyIfZero && num === 0) return '';
return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
function parseRibuan(val) {
const digits = String(val === undefined || val === null ? '' : val).replace(/[^0-9]/g, '');
return digits ? parseInt(digits, 10) : 0;
}
function syncRibuanDom(evt, emptyIfZero) {
const el = evt && evt.target;
if (!el || typeof el.value !== 'string') return;
const formatted = formatRibuan(el.value, emptyIfZero);
if (el.value !== formatted) {
el.value = formatted;
}
}
function formatDateID(dateStr) {
if (!dateStr) return '-';
const s = String(dateStr).trim().substring(0, 10);
const parts = s.split('-');
if (parts.length !== 3 || parts[0].length !== 4) return s;
return parts[2] + '-' + parts[1] + '-' + parts[0];
}
function formatDateTimeID(dateStr) {
if (!dateStr) return '-';
const s = String(dateStr).trim();
const datePart = formatDateID(s);
const m = s.match(/[T ](\d{2}:\d{2})/);
return m ? (datePart + ' ' + m[1]) : datePart;
}
function formatPeriodeID(ymStr) {
if (!ymStr) return '-';
const s = String(ymStr).trim().substring(0, 7);
const parts = s.split('-');
if (parts.length !== 2 || parts[0].length !== 4) return s;
return parts[1] + '-' + parts[0];
}
function buildPeriodeOptions(includeAll, pastMonths, futureMonths) {
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const now = new Date();
const past = typeof pastMonths === 'number' ? pastMonths : 24;
const future = typeof futureMonths === 'number' ? futureMonths : 12;
const opts = [];
if (includeAll) {
opts.push({ value: '', label: 'Semua Periode' });
}
for (let offset = future; offset >= -past; offset--) {
const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
const y = d.getFullYear();
const m = String(d.getMonth() + 1).padStart(2, '0');
opts.push({
value: y + '-' + m,
label: m + '-' + y + ' (' + months[d.getMonth()] + ' ' + y + ')'
});
}
return opts;
}
function expandPeriodeRange(startYm, endYm) {
const s = String(startYm || '').trim();
const e = String(endYm || '').trim();
if (!/^\d{4}-\d{2}$/.test(s) || !/^\d{4}-\d{2}$/.test(e) || s > e) return [];
const sp = s.split('-');
const ep = e.split('-');
let y = parseInt(sp[0], 10);
let m = parseInt(sp[1], 10);
const ey = parseInt(ep[0], 10);
const em = parseInt(ep[1], 10);
const out = [];
while (y < ey || (y === ey && m <= em)) {
out.push(y + '-' + (m < 10 ? '0' + m : String(m)));
if (out.length >= 36) break;
m++;
if (m > 12) { m = 1; y++; }
}
return out;
}
function formatPeriodsSummary(periods, includeCount) {
const list = Array.isArray(periods) ? periods.slice().sort() : [];
if (!list.length) return '-';
if (list.length === 1) return formatPeriodeID(list[0]);
function nextYm(ym) {
const p = ym.split('-');
let y = parseInt(p[0], 10);
let m = parseInt(p[1], 10) + 1;
if (m > 12) { m = 1; y++; }
return y + '-' + (m < 10 ? '0' + m : String(m));
}
const runs = [];
let start = list[0];
let prev = list[0];
for (let i = 1; i < list.length; i++) {
if (list[i] === nextYm(prev)) {
prev = list[i];
} else {
runs.push(start === prev ? formatPeriodeID(start) : (formatPeriodeID(start) + ' s/d ' + formatPeriodeID(prev)));
start = list[i];
prev = list[i];
}
}
runs.push(start === prev ? formatPeriodeID(start) : (formatPeriodeID(start) + ' s/d ' + formatPeriodeID(prev)));
return includeCount === false ? runs.join(', ') : (runs.join(', ') + ' (' + list.length + ' bln)');
}
function currentPeriodeClient() {
const d = new Date();
return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}
function formatFileSize(bytes) {
const b = Number(bytes) || 0;
if (b >= 1024 * 1024) return (b / (1024 * 1024)).toFixed(2).replace('.', ',') + ' MB';
return Math.max(1, Math.round(b / 1024)) + ' KB';
}
function estimateBase64Bytes(dataUrl) {
const s = String(dataUrl || '');
const idx = s.indexOf(',');
const b64 = idx >= 0 ? s.slice(idx + 1) : s;
return Math.floor(b64.length * 0.75);
}
function compressImageDataUrl(rawDataUrl, fileName, opts) {
const options = opts || {};
const maxBytes = Number(options.maxBytes) || (950 * 1024);
const maxDim = Number(options.maxDim) || 1600;
const preserveTransparency = Boolean(options.preserveTransparency);
return new Promise(function (resolve) {
if (typeof Image === 'undefined' || typeof document === 'undefined') return resolve(null);
const img = new Image();
img.onload = function () {
try {
const origW = img.naturalWidth || img.width || 1;
const origH = img.naturalHeight || img.height || 1;
const mime = preserveTransparency ? 'image/png' : 'image/jpeg';
let outUrl = '';
let outBytes = Infinity;
const tryEncode = function (dimLimit, quality) {
let w = origW;
let h = origH;
if (Math.max(w, h) > dimLimit) {
const ratio = dimLimit / Math.max(w, h);
w = Math.max(1, Math.round(w * ratio));
h = Math.max(1, Math.round(h * ratio));
}
const canvas = document.createElement('canvas');
canvas.width = w;
canvas.height = h;
const ctx = canvas.getContext('2d');
if (!preserveTransparency) {
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, w, h);
}
ctx.drawImage(img, 0, 0, w, h);
return preserveTransparency ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', quality);
};
if (preserveTransparency) {
const dims = [maxDim, 1024, 720, 512];
for (let i = 0; i < dims.length; i++) {
outUrl = tryEncode(dims[i], 0.9);
outBytes = estimateBase64Bytes(outUrl);
if (outBytes <= maxBytes) break;
}
} else {
const steps = [
{ dim: maxDim, q: 0.82 },
{ dim: maxDim, q: 0.72 },
{ dim: 1400, q: 0.65 },
{ dim: 1200, q: 0.58 },
{ dim: 1024, q: 0.50 },
{ dim: 900, q: 0.42 },
{ dim: 760, q: 0.36 }
];
for (let i = 0; i < steps.length; i++) {
outUrl = tryEncode(steps[i].dim, steps[i].q);
outBytes = estimateBase64Bytes(outUrl);
if (outBytes <= maxBytes) break;
}
}
const baseName = String(fileName || 'bukti_transfer').replace(/\.[^.]+$/, '');
resolve({
fileName: baseName + (preserveTransparency ? '.png' : '.jpg'),
mimeType: mime,
base64Data: outUrl,
compressedSize: outBytes
});
} catch (e) {
resolve(null);
}
};
img.onerror = function () { resolve(null); };
img.src = rawDataUrl;
});
}
function readFileAsPayload(file, opts) {
return new Promise(function (resolve, reject) {
if (!file) return resolve(null);
const options = opts || {};
const mime = String(file.type || '').toLowerCase();
const isCompressibleImage = mime === 'image/jpeg' || mime === 'image/jpg' || mime === 'image/png' || mime === 'image/webp' ||
(!mime && /\.(jpe?g|png|webp)$/i.test(String(file.name || '')));
const maxRawBytes = isCompressibleImage ? (25 * 1024 * 1024) : (5 * 1024 * 1024);
if (file.size > maxRawBytes) {
return reject(new Error(isCompressibleImage
? 'Ukuran foto mentah maksimal 25 MB.'
: 'Ukuran file PDF/dokumen maksimal 5 MB.'));
}
const reader = new FileReader();
reader.onload = function () {
const rawDataUrl = reader.result;
const origSize = file.size || estimateBase64Bytes(rawDataUrl);
if (!isCompressibleImage || options.compress === false) {
return resolve({
fileName: file.name,
mimeType: file.type || 'application/octet-stream',
base64Data: rawDataUrl,
originalSize: origSize,
compressedSize: origSize,
wasCompressed: false
});
}
const targetMaxBytes = Number(options.maxBytes) || (950 * 1024);
compressImageDataUrl(rawDataUrl, file.name, {
maxBytes: targetMaxBytes,
maxDim: options.maxDim || 1600,
preserveTransparency: Boolean(options.preserveTransparency)
}).then(function (comp) {
if (comp && comp.base64Data && (comp.compressedSize < origSize || origSize > targetMaxBytes)) {
resolve({
fileName: comp.fileName,
mimeType: comp.mimeType,
base64Data: comp.base64Data,
originalSize: origSize,
compressedSize: comp.compressedSize,
wasCompressed: true
});
} else {
resolve({
fileName: file.name,
mimeType: file.type || 'image/jpeg',
base64Data: rawDataUrl,
originalSize: origSize,
compressedSize: origSize,
wasCompressed: false
});
}
});
};
reader.onerror = function () {
reject(new Error('Gagal membaca file yang dipilih.'));
};
reader.readAsDataURL(file);
});
}
const DEFAULT_MENU_CONFIG = {
_groups: { portal: 'MENU UTAMA', finance: 'SIWARGA FINANCE' },
_features: {
tab_profile: true,
tab_push: true,
tab_whatsapp: true,
tab_users: true,
tab_archive: false,
login_as: false,
program_kerja: true,
presensi: true,
presensi_gps: true,
email_notif_ipl: true,
faq_pengurus: true,
faq_warga: true,
force_change_default_password: true,
donasi_warga: true
},
_permissions: {
finance_manage_roles: ['superadmin', 'admin', 'bendahara', 'ketua_rt'],
verif_revisi_roles: ['superadmin', 'admin', 'bendahara'],
report_ttd_roles: ['superadmin', 'admin', 'bendahara', 'ketua_rt', 'sekretaris'],
archive_access_roles: ['superadmin', 'ketua_rt'],
login_as_roles: ['superadmin', 'ketua_rt'],
proker_denied_edit_roles: []
},
dashboard: { enabled: true, label: 'Dashboard Utama', roles: ['superadmin', 'admin', 'bendahara', 'warga'] },
warga: { enabled: true, label: 'Data Warga & Keluarga', roles: ['superadmin', 'admin', 'bendahara', 'warga'] },
surat: { enabled: true, label: 'Administrasi Surat', roles: ['superadmin', 'admin', 'bendahara', 'warga'] },
info: { enabled: true, label: 'Informasi & Pengumuman', roles: ['superadmin', 'admin', 'bendahara', 'warga'] },
kegiatan: { enabled: true, label: 'Kegiatan & Pengaduan', roles: ['superadmin', 'admin', 'bendahara', 'warga'] },
finance_ipl: { enabled: true, label: 'Tagihan IPL & Bayar', roles: ['superadmin', 'admin', 'bendahara', 'warga'] },
finance_verif: { enabled: true, label: 'Verifikasi Bendahara', roles: ['superadmin', 'admin', 'bendahara'] },
finance_kas: { enabled: true, label: 'Kas Masuk & Keluar', roles: ['superadmin', 'admin', 'bendahara', 'warga'] },
finance_report: { enabled: true, label: 'Buku Kas & Laporan', roles: ['superadmin', 'admin', 'bendahara', 'warga'] }
};
function parseMenuConfig(settingsObj) {
let parsed = {};
try {
parsed = settingsObj && settingsObj.menu_config_json ? JSON.parse(settingsObj.menu_config_json) : {};
} catch (e) {
parsed = {};
}
const defFeatures = DEFAULT_MENU_CONFIG._features || {
tab_profile: true, tab_push: true, tab_whatsapp: true, tab_users: true, tab_archive: false, login_as: false, program_kerja: true, presensi: true, presensi_gps: true, email_notif_ipl: true, faq_pengurus: true, faq_warga: true, force_change_default_password: true, donasi_warga: true
};
const inFeatures = parsed._features || {};
const mergedFeatures = {};
Object.keys(defFeatures).forEach(function (fk) {
mergedFeatures[fk] = inFeatures[fk] !== undefined ? Boolean(inFeatures[fk]) : Boolean(defFeatures[fk]);
});
const merged = {
_groups: {
portal: (parsed._groups && String(parsed._groups.portal || '').trim()) || DEFAULT_MENU_CONFIG._groups.portal,
finance: (parsed._groups && String(parsed._groups.finance || '').trim()) || DEFAULT_MENU_CONFIG._groups.finance
},
_features: mergedFeatures,
_permissions: {
finance_manage_roles: (parsed._permissions && Array.isArray(parsed._permissions.finance_manage_roles))
? parsed._permissions.finance_manage_roles.slice()
: DEFAULT_MENU_CONFIG._permissions.finance_manage_roles.slice(),
verif_revisi_roles: (parsed._permissions && Array.isArray(parsed._permissions.verif_revisi_roles))
? parsed._permissions.verif_revisi_roles.slice()
: DEFAULT_MENU_CONFIG._permissions.verif_revisi_roles.slice(),
report_ttd_roles: (parsed._permissions && Array.isArray(parsed._permissions.report_ttd_roles))
? parsed._permissions.report_ttd_roles.slice()
: DEFAULT_MENU_CONFIG._permissions.report_ttd_roles.slice(),
archive_access_roles: (parsed._permissions && Array.isArray(parsed._permissions.archive_access_roles))
? parsed._permissions.archive_access_roles.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(Boolean)
: DEFAULT_MENU_CONFIG._permissions.archive_access_roles.slice(),
login_as_roles: (parsed._permissions && Array.isArray(parsed._permissions.login_as_roles))
? parsed._permissions.login_as_roles.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(Boolean)
: DEFAULT_MENU_CONFIG._permissions.login_as_roles.slice(),
proker_denied_edit_roles: (parsed._permissions && Array.isArray(parsed._permissions.proker_denied_edit_roles))
? parsed._permissions.proker_denied_edit_roles.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(function (c) { return c && c !== 'superadmin' && c !== 'ketua_rt'; })
: []
}
};
Object.keys(DEFAULT_MENU_CONFIG).forEach(function (key) {
if (key === '_groups' || key === '_permissions' || key === '_features') return;
const def = DEFAULT_MENU_CONFIG[key];
const cur = parsed[key] || {};
merged[key] = {
enabled: key === 'dashboard' ? true : (cur.enabled !== undefined ? Boolean(cur.enabled) : def.enabled),
label: (cur.label && String(cur.label).trim()) ? String(cur.label).trim() : def.label,
roles: Array.isArray(cur.roles) ? cur.roles.slice() : def.roles.slice(),
denied_roles: Array.isArray(cur.denied_roles) ? cur.denied_roles.slice() : []
};
});
return merged;
}
function isFeatureEnabled(featureKey, settingsObj) {
const cfg = parseMenuConfig(settingsObj);
if (!cfg || !cfg._features) return true;
return cfg._features[featureKey] !== false;
}
function canAccessArchiveDb(user, settingsObj) {
if (!user) return false;
const r = String(user.role || '').trim().toLowerCase();
if (r === 'superadmin') return true;
if (!isFeatureEnabled('tab_archive', settingsObj)) return false;
const cfg = parseMenuConfig(settingsObj);
const allowed = (cfg._permissions && Array.isArray(cfg._permissions.archive_access_roles))
? cfg._permissions.archive_access_roles
: [];
return allowed.indexOf(r) !== -1;
}
const APP_THEME_CACHE_KEY = 'siwarga_cached_theme_v1';
const THEME_PRESETS = [
{ code: 'teal', name: 'Teal Asri (Bawaan)', desc: 'Hijau toska segar & bersih', primary: '#0f766e', dark: '#115e59', darker: '#134e4a', light: '#0d9488', soft: '#f0fdfa', soft2: '#ccfbf1', border: '#99f6e4', rgb: '15, 118, 110' },
{ code: 'navy', name: 'Biru Navy Profesional', desc: 'Tegas, modern & korporat', primary: '#1d4ed8', dark: '#1e40af', darker: '#1e3a8a', light: '#2563eb', soft: '#eff6ff', soft2: '#dbeafe', border: '#93c5fd', rgb: '29, 78, 216' },
{ code: 'emerald', name: 'Hijau Emerald Taman', desc: 'Nuansa perumahan asri & alami', primary: '#047857', dark: '#065f46', darker: '#064e3b', light: '#059669', soft: '#ecfdf5', soft2: '#d1fae5', border: '#6ee7b7', rgb: '4, 120, 87' },
{ code: 'indigo', name: 'Indigo Modern', desc: 'Elegan & digital-first', primary: '#4338ca', dark: '#3730a3', darker: '#312e81', light: '#4f46e5', soft: '#eef2ff', soft2: '#e0e7ff', border: '#a5b4fc', rgb: '67, 56, 202' },
{ code: 'purple', name: 'Ungu Royal', desc: 'Mewah & berkarakter', primary: '#7e22ce', dark: '#6b21a8', darker: '#581c87', light: '#9333ea', soft: '#faf5ff', soft2: '#f3e8ff', border: '#d8b4fe', rgb: '126, 34, 206' },
{ code: 'maroon', name: 'Merah Maroon', desc: 'Eksklusif & berani', primary: '#b91c1c', dark: '#991b1b', darker: '#7f1d1d', light: '#dc2626', soft: '#fef2f2', soft2: '#fee2e2', border: '#fca5a5', rgb: '185, 28, 28' },
{ code: 'amber', name: 'Emas Amber Hangat', desc: 'Ramah, klasik & premium', primary: '#b45309', dark: '#92400e', darker: '#78350f', light: '#d97706', soft: '#fffbeb', soft2: '#fef3c7', border: '#fcd34d', rgb: '180, 83, 9' },
{ code: 'slate', name: 'Slate Graphite', desc: 'Minimalis & monokrom modern', primary: '#334155', dark: '#1e293b', darker: '#0f172a', light: '#475569', soft: '#f8fafc', soft2: '#e2e8f0', border: '#cbd5e1', rgb: '51, 65, 85' }
];
function _hexToRgb(hex) {
const clean = String(hex || '').replace('#', '').trim();
if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { r: 15, g: 118, b: 110 };
return {
r: parseInt(clean.substring(0, 2), 16),
g: parseInt(clean.substring(2, 4), 16),
b: parseInt(clean.substring(4, 6), 16)
};
}
function _mixHex(hex, targetR, targetG, targetB, ratio) {
const c = _hexToRgb(hex);
const mix = function (a, b) { return Math.max(0, Math.min(255, Math.round(a + (b - a) * ratio))); };
const toH = function (v) { return v.toString(16).padStart(2, '0'); };
return '#' + toH(mix(c.r, targetR)) + toH(mix(c.g, targetG)) + toH(mix(c.b, targetB));
}
function parseAppTheme(settingsOrObj) {
let parsed = {};
if (settingsOrObj && typeof settingsOrObj === 'object' && settingsOrObj.preset) {
parsed = settingsOrObj;
} else if (settingsOrObj && settingsOrObj.app_theme_json) {
try { parsed = JSON.parse(String(settingsOrObj.app_theme_json)); } catch (e) { parsed = {}; }
} else if (typeof settingsOrObj === 'string' && settingsOrObj.trim()) {
try { parsed = JSON.parse(settingsOrObj); } catch (e) { parsed = { preset: settingsOrObj.trim() }; }
}
const rawPreset = String((parsed && parsed.preset) || 'teal').trim().toLowerCase();
const customPrimary = /^#[0-9a-fA-F]{6}$/.test(String(parsed && parsed.custom_primary || '').trim())
? String(parsed.custom_primary).trim().toLowerCase()
: '';
if (rawPreset === 'custom' && customPrimary) {
const rgbObj = _hexToRgb(customPrimary);
return {
preset: 'custom',
custom_primary: customPrimary,
name: 'Warna Kustom',
primary: customPrimary,
dark: _mixHex(customPrimary, 0, 0, 0, 0.22),
darker: _mixHex(customPrimary, 0, 0, 0, 0.38),
light: _mixHex(customPrimary, 255, 255, 255, 0.14),
soft: _mixHex(customPrimary, 255, 255, 255, 0.92),
soft2: _mixHex(customPrimary, 255, 255, 255, 0.82),
border: _mixHex(customPrimary, 255, 255, 255, 0.62),
rgb: rgbObj.r + ', ' + rgbObj.g + ', ' + rgbObj.b
};
}
const found = THEME_PRESETS.find(function (p) { return p.code === rawPreset; }) || THEME_PRESETS[0];
return Object.assign({ preset: found.code, custom_primary: '' }, found);
}
function applyAppTheme(settingsOrObj, skipCache) {
const theme = parseAppTheme(settingsOrObj);
if (typeof document !== 'undefined') {
const root = document.documentElement;
root.style.setProperty('--siwarga-primary', theme.primary);
root.style.setProperty('--siwarga-primary-dark', theme.dark);
root.style.setProperty('--siwarga-primary-darker', theme.darker);
root.style.setProperty('--siwarga-primary-light', theme.light);
root.style.setProperty('--siwarga-primary-soft', theme.soft);
root.style.setProperty('--siwarga-primary-soft2', theme.soft2);
root.style.setProperty('--siwarga-primary-border', theme.border);
root.style.setProperty('--siwarga-primary-rgb', theme.rgb);
root.style.setProperty('--q-primary', theme.primary);
root.style.setProperty('--q-secondary', theme.dark);
if (typeof Quasar !== 'undefined' && typeof Quasar.setCssVar === 'function') {
try {
Quasar.setCssVar('primary', theme.primary);
Quasar.setCssVar('secondary', theme.dark);
} catch (e) {}
}
if (document.body) {
document.body.setAttribute('data-theme', theme.preset);
}
const metaTheme = document.querySelector('meta[name="theme-color"]');
if (metaTheme) metaTheme.setAttribute('content', theme.primary);
}
if (!skipCache) {
try {
localStorage.setItem(APP_THEME_CACHE_KEY, JSON.stringify({ preset: theme.preset, custom_primary: theme.custom_primary || '' }));
} catch (e) {}
}
return theme;
}
try {
const cachedThemeRaw = localStorage.getItem(APP_THEME_CACHE_KEY);
if (cachedThemeRaw) applyAppTheme(cachedThemeRaw, true);
} catch (e) {}
function canUseLoginAs(user, settingsObj) {
if (!user) return false;
const r = String(user.role || '').trim().toLowerCase();
if (r === 'superadmin') return true;
if (!isFeatureEnabled('login_as', settingsObj)) return false;
const cfg = parseMenuConfig(settingsObj);
const allowed = (cfg._permissions && Array.isArray(cfg._permissions.login_as_roles))
? cfg._permissions.login_as_roles
: [];
return allowed.indexOf(r) !== -1;
}
const CORE_ROLES = [
{ code: 'warga', label: 'Warga RT', base_role: 'warga', color: 'blue-grey-7', core: true },
{ code: 'bendahara', label: 'Bendahara', base_role: 'bendahara', color: 'indigo-8', core: true },
{ code: 'security', label: 'Security', base_role: 'petugas', color: 'indigo-9', core: true },
{ code: 'kebersihan', label: 'Petugas Kebersihan', base_role: 'petugas', color: 'teal-7', core: true },
{ code: 'superadmin', label: 'Superadmin', base_role: 'superadmin', color: 'deep-purple-8', core: true }
];
const DEFAULT_CUSTOM_ROLES = [
{ code: 'ketua_rt', label: 'Ketua RT', base_role: 'admin', color: 'teal-8' },
{ code: 'penasehat', label: 'Penasehat', base_role: 'warga', color: 'blue-grey-8' },
{ code: 'sekretaris', label: 'Sekretaris', base_role: 'admin', color: 'cyan-9' },
{ code: 'keamanan_ketertiban', label: 'Keamanan dan Ketertiban', base_role: 'warga', color: 'amber-9' },
{ code: 'sarana_lingkungan', label: 'Sarana dan Lingkungan', base_role: 'warga', color: 'green-8' },
{ code: 'humas_komunikasi', label: 'Humas dan Komunikasi', base_role: 'warga', color: 'light-blue-9' },
{ code: 'sosial_kemasyarakatan', label: 'Sosial dan Kemasyarakatan', base_role: 'warga', color: 'pink-8' },
{ code: 'pemuda_olahraga', label: 'Pemuda dan Olahraga', base_role: 'warga', color: 'deep-orange-8' },
{ code: 'kerohanian', label: 'Kerohanian', base_role: 'warga', color: 'purple-8' }
];
function parseCustomRoles(settingsObj) {
try {
if (settingsObj && settingsObj.custom_roles_json) {
const parsed = JSON.parse(settingsObj.custom_roles_json);
if (Array.isArray(parsed)) {
return parsed.filter(function (r) { return r && r.code && r.label; }).map(function (r) {
return {
code: String(r.code).trim().toLowerCase(),
label: String(r.label).trim(),
base_role: (r.base_role === 'admin' || r.base_role === 'bendahara' || r.base_role === 'warga') ? r.base_role : 'warga',
color: String(r.color || 'teal-8').trim() || 'teal-8',
core: false
};
});
}
}
} catch (e) {}
return DEFAULT_CUSTOM_ROLES.map(function (r) { return Object.assign({ core: false }, r); });
}
function getAllRoles(settingsObj, includeSuperadmin) {
const cores = CORE_ROLES.filter(function (r) { return includeSuperadmin || r.code !== 'superadmin'; });
return cores.concat(parseCustomRoles(settingsObj));
}
function getRoleMeta(roleCode, settingsObj) {
const code = String(roleCode || 'warga').trim().toLowerCase();
const all = getAllRoles(settingsObj, true);
for (let i = 0; i < all.length; i++) {
if (all[i].code === code) return all[i];
}
return { code: code, label: roleCode || 'Warga RT', base_role: 'warga', color: 'blue-grey-7', core: false };
}
function getEffectiveRole(user, settingsObj) {
if (!user) return 'warga';
const r = String(user.role || 'warga').trim().toLowerCase();
if (r === 'security' || r === 'kebersihan') return 'petugas';
if (r === 'superadmin' || r === 'admin' || r === 'bendahara' || r === 'warga') return r;
if (settingsObj && settingsObj.custom_roles_json) {
return getRoleMeta(r, settingsObj).base_role || 'warga';
}
if (user.base_role) return String(user.base_role).trim().toLowerCase();
return getRoleMeta(r, settingsObj).base_role || 'warga';
}
function isAdminRole(user, settingsObj) {
const eff = getEffectiveRole(user, settingsObj);
return eff === 'superadmin' || eff === 'admin';
}
function isFinanceStaff(user, settingsObj) {
const eff = getEffectiveRole(user, settingsObj);
return eff === 'superadmin' || eff === 'admin' || eff === 'bendahara';
}
function canManageFinance(user, settingsObj) {
if (!user) return false;
const roleCode = String(user.role || '').trim().toLowerCase();
if (roleCode === 'superadmin') return true;
const cfg = parseMenuConfig(settingsObj);
const allowed = (cfg._permissions && Array.isArray(cfg._permissions.finance_manage_roles))
? cfg._permissions.finance_manage_roles
: DEFAULT_MENU_CONFIG._permissions.finance_manage_roles;
return allowed.indexOf(roleCode) !== -1;
}
function isWargaRole(user, settingsObj) {
return getEffectiveRole(user, settingsObj) === 'warga';
}
function canAccessMenu(menuKey, user, settingsObj) {
const cfg = parseMenuConfig(settingsObj);
const item = cfg[menuKey];
if (!item) return true;
if (!item.enabled) return false;
if (!user) return false;
if (user.role === 'superadmin') return true;
if (menuKey === 'finance_verif' && !canManageFinance(user, settingsObj)) return false;
if (Array.isArray(item.roles) && item.roles.indexOf(user.role) !== -1) return true;
if (Array.isArray(item.denied_roles) && item.denied_roles.indexOf(user.role) !== -1) return false;
const eff = getEffectiveRole(user, settingsObj);
return Array.isArray(item.roles) && item.roles.indexOf(eff) !== -1;
}
function parseBankAccounts(settingsObj) {
const s = settingsObj || {};
try {
if (s.bank_accounts_json) {
const arr = JSON.parse(s.bank_accounts_json);
if (Array.isArray(arr) && arr.length) {
return arr.map(function (a) {
return {
bank: String(a.bank || '').trim(),
norek: String(a.norek || '').trim(),
atas_nama: String(a.atas_nama || '').trim(),
aktif: a.aktif !== false
};
});
}
}
} catch (e) {}
if (s.bank_nama || s.bank_norek) {
return [{
bank: String(s.bank_nama || '').trim(),
norek: String(s.bank_norek || '').trim(),
atas_nama: String(s.bank_atas_nama || '').trim(),
aktif: true
}];
}
return [];
}
function formatBankInfoClient(settingsObj) {
const active = parseBankAccounts(settingsObj).filter(function (a) { return a.aktif !== false && (a.bank || a.norek); });
if (!active.length) return '-';
if (active.length === 1) {
const a = active[0];
return a.bank + ' ' + a.norek + (a.atas_nama ? (' a.n. ' + a.atas_nama) : '');
}
return active.map(function (a) {
return '• ' + a.bank + ': ' + a.norek + (a.atas_nama ? (' (a.n. ' + a.atas_nama + ')') : '');
}).join('\n');
}
function mockDispatch() { throw new Error('Mode offline tidak aktif pada build produksi. Pastikan config.js memiliki SIWARGA_API_URL.'); }
function _escKartuHtml(val) {
return String(val === undefined || val === null ? '' : val)
.replace(/&/g, '&amp;')
.replace(/</g, '&lt;')
.replace(/>/g, '&gt;')
.replace(/"/g, '&quot;');
}
function _formatKartuDate(iso) {
const s = String(iso || '').trim();
const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
if (m) return m[3] + ' / ' + m[2] + ' / ' + m[1];
const now = new Date();
const dd = String(now.getDate()).padStart(2, '0');
const mm = String(now.getMonth() + 1).padStart(2, '0');
return dd + ' / ' + mm + ' / ' + now.getFullYear();
}
function _formatTglLahirShort(iso) {
const s = String(iso || '').trim();
const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
if (m) return m[3] + '-' + m[2] + '-' + m[1];
return s;
}
function isKeluargaLengkapForKartu(kk) {
if (!kk) return false;
const hpDigits = String(kk.no_hp || '').replace(/[^0-9]/g, '');
const email = String(kk.email || '').trim();
const hasEmail = Boolean(email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
return Boolean(hpDigits.length >= 8 && hasEmail && String(kk.foto_kk_url || '').trim() && String(kk.foto_ktp_url || '').trim());
}
function buildKartuWargaHtml(kk, members, settings, options) {
const k = kk || {};
const cfg = settings || {};
const opts = options || {};
const rawMembers = Array.isArray(members) ? members.filter(function (w) {
return !w.status_warga || String(w.status_warga).trim() === 'Aktif';
}) : [];
const hubRank = function (h) {
const s = String(h || '').trim().toLowerCase();
if (s === 'kepala keluarga') return 0;
if (s === 'istri' || s === 'suami') return 1;
if (s === 'anak') return 2;
if (s === 'orang tua') return 3;
return 4;
};
const sortedMembers = rawMembers.slice().sort(function (a, b) {
return hubRank(a.hubungan_keluarga) - hubRank(b.hubungan_keluarga);
});
const kepalaWarga = sortedMembers.find(function (w) {
return String(w.hubungan_keluarga || '').trim().toLowerCase() === 'kepala keluarga';
}) || sortedMembers[0] || {};
const envRaw = String(cfg.nama_lingkungan || 'Perumahan Griya Kedaung Asri').trim();
const envHeader = envRaw.replace(/^perumahan\s+/i, '').toUpperCase() || 'GRIYA KEDAUNG ASRI';
const rtRaw = String(cfg.nama_rt || 'RT 009 / RW 004').trim();
const rtMatch = rtRaw.match(/RT\s*0*(\d+)/i);
const rwMatch = rtRaw.match(/RW\s*0*(\d+)/i);
const rtNum = rtMatch ? rtMatch[1].padStart(2, '0') : '09';
const rwNum = rwMatch ? rwMatch[1].padStart(2, '0') : '04';
const rtShort = 'RT ' + rtNum;
const noReg = [k.id, k.no_rumah].filter(Boolean).join(' / ') || '-';
const tglPendataan = _formatKartuDate(k.profile_updated_at || k.created_at);
const kepalaNama = String(k.kepala_keluarga || kepalaWarga.nama_lengkap || '').trim();
const nikKepala = String(k.nik_kepala || kepalaWarga.nik || '').trim();
const noHp = String(k.no_hp || '').trim();
const isPenyewa = String(k.status_hunian || '').trim().toLowerCase() === 'kontrak';
const blokRumah = (k.blok && k.no_rumah)
? ('Blok ' + k.blok + ' / ' + k.no_rumah)
: String(k.no_rumah || '-');
const alamat = String(k.alamat || (envRaw + (k.blok ? (' Blok ' + k.blok) : '') + (k.no_rumah ? (' No. ' + k.no_rumah) : ''))).trim();
const noKkStr = String(k.no_kk || '').trim();
const ketuaNama = String(cfg.ketua_rt || 'Ketua ' + rtShort).trim();
const includeTtd = opts.includeRtTtd !== false;
const ttdUrl = includeTtd ? String(cfg.ttd_ketua_rt_url || '').trim() : '';
const stempelUrl = includeTtd ? String(cfg.stempel_rt_url || '').trim() : '';
const totalRows = Math.max(8, sortedMembers.length);
let memberRowsHtml = '';
for (let i = 0; i < totalRows; i++) {
const m = sortedMembers[i];
const ttl = m
? [String(m.tempat_lahir || '').trim(), _formatTglLahirShort(m.tanggal_lahir)].filter(Boolean).join(', ')
: '';
const jk = m ? (String(m.jenis_kelamin || '').trim().toUpperCase()) : '';
memberRowsHtml += '<tr>' +
'<td style="border:1px solid #cbd5e1;padding:5px 6px;height:22px;text-align:center;font-weight:600;color:#334155;">' + (i + 1) + '</td>' +
'<td style="border:1px solid #cbd5e1;padding:5px 6px;height:22px;font-weight:' + (m ? '600' : '400') + ';color:#0f172a;">' + _escKartuHtml(m ? m.nama_lengkap : '') + '</td>' +
'<td style="border:1px solid #cbd5e1;padding:5px 6px;height:22px;font-family:monospace;font-size:11px;color:#334155;">' + _escKartuHtml(m ? m.nik : '') + '</td>' +
'<td style="border:1px solid #cbd5e1;padding:5px 6px;height:22px;text-align:center;color:#334155;">' + _escKartuHtml(jk) + '</td>' +
'<td style="border:1px solid #cbd5e1;padding:5px 6px;height:22px;color:#334155;">' + _escKartuHtml(ttl) + '</td>' +
'<td style="border:1px solid #cbd5e1;padding:5px 6px;height:22px;color:#334155;">' + _escKartuHtml(m ? m.hubungan_keluarga : '') + '</td>' +
'</tr>';
}
const checkOn = '<span style="display:inline-block;width:11px;height:11px;background:#1b365d;border:1.5px solid #1b365d;color:#fff;font-size:9px;line-height:9px;text-align:center;vertical-align:middle;margin-right:4px;border-radius:1px;">&#10003;</span>';
const checkOff = '<span style="display:inline-block;width:11px;height:11px;background:#fff;border:1.5px solid #64748b;vertical-align:middle;margin-right:4px;border-radius:1px;"></span>';
const rtSigGraphic = (ttdUrl || stempelUrl)
? '<div style="position:relative;height:56px;display:flex;align-items:center;justify-content:center;">' +
(stempelUrl ? '<img src="' + _escKartuHtml(stempelUrl) + '" alt="Stempel RT" style="position:absolute;height:52px;opacity:0.78;left:calc(50% - 58px);top:2px;pointer-events:none;" />' : '') +
(ttdUrl ? '<img src="' + _escKartuHtml(ttdUrl) + '" alt="TTD Ketua RT" style="max-height:52px;max-width:140px;object-fit:contain;position:relative;z-index:2;" />' : '') +
'</div>'
: '<div style="height:56px;"></div>';
return '' +
'<div class="kdk-sheet" style="font-family:\'Plus Jakarta Sans\',Arial,Helvetica,sans-serif;color:#1e293b;background:#ffffff;width:100%;max-width:794px;margin:0 auto;box-sizing:border-box;padding:18px 22px 14px;">' +
'<div style="background:#1b365d;color:#ffffff;text-align:center;padding:16px 18px 14px;border-radius:3px;">' +
'<div style="font-size:21px;font-weight:800;letter-spacing:1.2px;line-height:1.2;">' + _escKartuHtml(envHeader) + '</div>' +
'<div style="font-size:13.5px;font-weight:700;letter-spacing:0.6px;margin-top:4px;">KARTU DATA KELUARGA WARGA</div>' +
'<div style="font-size:10.5px;letter-spacing:0.8px;opacity:0.9;margin-top:5px;">FORMULIR ADMINISTRASI LINGKUNGAN &bull; ' + _escKartuHtml(rtShort) + '</div>' +
'</div>' +
'<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;background:#f0f5fa;border:1px solid #cbd5e1;padding:7px 12px;margin-top:10px;font-size:11.5px;">' +
'<div><span style="color:#475569;">No. Registrasi</span> <strong style="color:#0f172a;margin-left:6px;border-bottom:1px solid #94a3b8;padding:0 8px 1px;display:inline-block;min-width:130px;">' + _escKartuHtml(noReg) + '</strong></div>' +
'<div><span style="color:#475569;">Tanggal Pendataan</span> <strong style="color:#0f172a;margin-left:6px;border-bottom:1px solid #94a3b8;padding:0 8px 1px;display:inline-block;min-width:110px;text-align:center;">' + _escKartuHtml(tglPendataan) + '</strong></div>' +
'</div>' +
'<div style="display:flex;align-items:center;gap:8px;background:#f1f5f9;border-left:4px solid #1b365d;padding:5px 10px;margin-top:12px;font-size:11.5px;font-weight:800;color:#1b365d;letter-spacing:0.4px;">01 IDENTITAS KEPALA KELUARGA</div>' +
'<table style="width:100%;border-collapse:collapse;margin-top:6px;font-size:11.5px;">' +
'<tr>' +
'<td style="width:21%;padding:5px 4px;font-weight:700;color:#1e293b;">Nama Kepala Keluarga</td>' +
'<td style="width:2%;padding:5px 2px;">:</td>' +
'<td style="width:27%;padding:5px 6px;border-bottom:1px solid #cbd5e1;font-weight:600;color:#0f172a;">' + _escKartuHtml(kepalaNama) + '</td>' +
'<td style="width:18%;padding:5px 4px 5px 14px;font-weight:700;color:#1e293b;">NIK (opsional)</td>' +
'<td style="width:2%;padding:5px 2px;">:</td>' +
'<td style="width:30%;padding:5px 6px;border-bottom:1px solid #cbd5e1;font-family:monospace;color:#0f172a;">' + _escKartuHtml(nikKepala) + '</td>' +
'</tr>' +
'<tr>' +
'<td style="padding:5px 4px;font-weight:700;color:#1e293b;">Nomor HP / WhatsApp</td>' +
'<td style="padding:5px 2px;">:</td>' +
'<td style="padding:5px 6px;border-bottom:1px solid #cbd5e1;color:#0f172a;">' + _escKartuHtml(noHp) + '</td>' +
'<td style="padding:5px 4px 5px 14px;font-weight:700;color:#1e293b;">Status Hunian</td>' +
'<td style="padding:5px 2px;">:</td>' +
'<td style="padding:5px 6px;border-bottom:1px solid #cbd5e1;color:#0f172a;">' +
(!isPenyewa ? checkOn : checkOff) + 'Pemilik &nbsp;&nbsp; ' + (isPenyewa ? checkOn : checkOff) + 'Penyewa' +
'</td>' +
'</tr>' +
'<tr>' +
'<td style="padding:5px 4px;font-weight:700;color:#1e293b;">Blok / Nomor Rumah</td>' +
'<td style="padding:5px 2px;">:</td>' +
'<td style="padding:5px 6px;border-bottom:1px solid #cbd5e1;font-weight:700;color:#0f172a;">' + _escKartuHtml(blokRumah) + '</td>' +
'<td style="padding:5px 4px 5px 14px;font-weight:700;color:#1e293b;">RT / RW</td>' +
'<td style="padding:5px 2px;">:</td>' +
'<td style="padding:5px 6px;border-bottom:1px solid #cbd5e1;color:#0f172a;">' + _escKartuHtml(rtNum + ' / ' + rwNum) + (noKkStr ? (' &nbsp;<span style="color:#64748b;font-size:10.5px;">(No. KK: ' + _escKartuHtml(noKkStr) + ')</span>') : '') + '</td>' +
'</tr>' +
'<tr>' +
'<td style="padding:5px 4px;font-weight:700;color:#1e293b;">Alamat Lengkap</td>' +
'<td style="padding:5px 2px;">:</td>' +
'<td colspan="4" style="padding:5px 6px;border-bottom:1px solid #cbd5e1;color:#0f172a;">' + _escKartuHtml(alamat) + '</td>' +
'</tr>' +
'</table>' +
'<div style="display:flex;align-items:center;gap:8px;background:#f1f5f9;border-left:4px solid #1b365d;padding:5px 10px;margin-top:14px;font-size:11.5px;font-weight:800;color:#1b365d;letter-spacing:0.4px;">02 DAFTAR ANGGOTA KELUARGA</div>' +
'<div style="font-size:10px;color:#475569;margin:5px 0 6px;">Isi nama seluruh anggota keluarga yang tinggal di rumah ini. Kolom NIK bersifat opsional untuk pendataan internal.</div>' +
'<table class="kdk-members-tbl" style="width:100%;border-collapse:collapse;font-size:11px;">' +
'<thead>' +
'<tr style="background:#2b547e;color:#ffffff;">' +
'<th style="width:6%;padding:6px 4px;border:1px solid #94a3b8;text-align:center;">NO.</th>' +
'<th style="width:27%;padding:6px 6px;border:1px solid #94a3b8;text-align:left;">NAMA LENGKAP</th>' +
'<th style="width:18%;padding:6px 6px;border:1px solid #94a3b8;text-align:left;">NIK (OPSIONAL)</th>' +
'<th style="width:6%;padding:6px 4px;border:1px solid #94a3b8;text-align:center;">L/P</th>' +
'<th style="width:23%;padding:6px 6px;border:1px solid #94a3b8;text-align:left;">TEMPAT, TGL LAHIR</th>' +
'<th style="width:20%;padding:6px 6px;border:1px solid #94a3b8;text-align:left;">HUBUNGAN KELUARGA</th>' +
'</tr>' +
'</thead>' +
'<tbody>' + memberRowsHtml + '</tbody>' +
'</table>' +
'<div style="display:flex;align-items:center;gap:8px;background:#f1f5f9;border-left:4px solid #1b365d;padding:5px 10px;margin-top:14px;font-size:11.5px;font-weight:800;color:#1b365d;letter-spacing:0.4px;">03 INFORMASI TAMBAHAN</div>' +
'<div style="border:1px solid #cbd5e1;padding:8px 12px;margin-top:6px;font-size:11px;">' +
'<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end;margin-bottom:8px;">' +
'<div style="flex:1;min-width:240px;display:flex;gap:6px;align-items:flex-end;">' +
'<span style="color:#475569;white-space:nowrap;">Jumlah kendaraan (mobil / motor):</span>' +
'<span style="flex:1;border-bottom:1px solid #94a3b8;padding:0 4px 1px;min-height:15px;font-weight:600;color:#0f172a;">' + _escKartuHtml(k.jumlah_kendaraan || '') + '</span>' +
'</div>' +
'<div style="flex:1;min-width:220px;display:flex;gap:6px;align-items:flex-end;">' +
'<span style="color:#475569;white-space:nowrap;">Kontak darurat:</span>' +
'<span style="flex:1;border-bottom:1px solid #94a3b8;padding:0 4px 1px;min-height:15px;font-weight:600;color:#0f172a;">' + _escKartuHtml(k.kontak_darurat || '') + '</span>' +
'</div>' +
'</div>' +
'<div style="display:flex;gap:6px;align-items:flex-end;">' +
'<span style="color:#475569;white-space:nowrap;">Catatan lain:</span>' +
'<span style="flex:1;border-bottom:1px solid #94a3b8;padding:0 4px 1px;min-height:15px;color:#0f172a;">' + _escKartuHtml(k.catatan_keluarga || '') + '</span>' +
'</div>' +
'</div>' +
'<div style="display:flex;justify-content:space-between;text-align:center;margin-top:16px;padding:0 18px;font-size:11.5px;">' +
'<div style="width:42%;">' +
'<div style="font-weight:700;color:#1e293b;">KEPALA KELUARGA</div>' +
'<div style="height:56px;"></div>' +
'<div style="font-weight:700;color:#0f172a;">(&nbsp;<span style="display:inline-block;min-width:155px;border-bottom:1px solid #475569;padding:0 6px;">' + _escKartuHtml(kepalaNama || ' ') + '</span>&nbsp;)</div>' +
'</div>' +
'<div style="width:42%;">' +
'<div style="font-weight:700;color:#1e293b;">PENGURUS ' + _escKartuHtml(rtShort) + '</div>' +
rtSigGraphic +
'<div style="font-weight:700;color:#0f172a;">(&nbsp;<span style="display:inline-block;min-width:155px;border-bottom:1px solid #475569;padding:0 6px;">' + _escKartuHtml(ketuaNama || ' ') + '</span>&nbsp;)</div>' +
'</div>' +
'</div>' +
'<div style="background:#f8fafc;border:1px solid #cbd5e1;padding:7px 10px;margin-top:14px;font-size:9.5px;line-height:1.45;color:#475569;">' +
'<div style="font-weight:800;color:#334155;margin-bottom:2px;">CATATAN ADMINISTRASI</div>' +
'Dokumen ini digunakan khusus untuk pendataan internal warga ' + _escKartuHtml(envRaw) + ' / ' + _escKartuHtml(rtShort) + '. Dokumen ini bukan Kartu Keluarga (KK) resmi yang diterbitkan oleh Disdukcapil. Data pribadi warga wajib dijaga kerahasiaannya dan hanya digunakan untuk keperluan administrasi lingkungan.' +
'</div>' +
'<div style="border-top:1px solid #cbd5e1;margin-top:10px;padding-top:6px;text-align:center;font-size:9.5px;color:#64748b;letter-spacing:0.6px;">' +
_escKartuHtml(envHeader) + ' &bull; DATA WARGA &bull; ' + _escKartuHtml(rtShort) +
'</div>' +
'</div>';
}
function openPrintKartuWarga(kk, members, settings, options) {
const bodyHtml = buildKartuWargaHtml(kk, members, settings, options);
const title = 'Kartu_Data_Keluarga_Warga_' + String((kk && kk.no_rumah) || 'GKA').replace(/[^A-Za-z0-9_-]/g, '');
const win = window.open('', '_blank', 'width=900,height=1050');
if (!win) return false;
win.document.open();
win.document.write(
'<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>' + _escKartuHtml(title) + '</title>' +
'<style>' +
'@page { size: A4 portrait; margin: 8mm; }' +
'html, body { margin: 0; padding: 0; background: #e2e8f0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }' +
'.kdk-toolbar { position: sticky; top: 0; z-index: 10; background: #1b365d; color: #fff; padding: 10px 16px; display: flex; justify-content: space-between; align-items: center; font-family: Arial, sans-serif; font-size: 13px; }' +
'.kdk-toolbar button { background: #0d9488; color: #fff; border: none; border-radius: 6px; padding: 7px 14px; font-weight: 700; cursor: pointer; margin-left: 8px; }' +
'.kdk-toolbar button.sec { background: rgba(255,255,255,0.16); }' +
'.kdk-wrap { padding: 16px; }' +
'.kdk-sheet { box-shadow: 0 6px 24px rgba(15,23,42,0.18); }' +
'@media print { body { background: #fff; } .kdk-toolbar { display: none !important; } .kdk-wrap { padding: 0; } .kdk-sheet { box-shadow: none !important; max-width: 100% !important; padding: 4px 6px !important; } }' +
'</style></head><body>' +
'<div class="kdk-toolbar">' +
'<div><strong>Kartu Data Keluarga Warga</strong> &mdash; Rumah ' + _escKartuHtml((kk && kk.no_rumah) || '-') + '</div>' +
'<div><button onclick="window.print()">Cetak / Simpan PDF (A4)</button><button class="sec" onclick="window.close()">Tutup</button></div>' +
'</div>' +
'<div class="kdk-wrap">' + bodyHtml + '</div>' +
'</body></html>'
);
win.document.close();
setTimeout(function () {
try { win.focus(); win.print(); } catch (e) {}
}, 350);
return true;
}
const _privateFileCache = {};
function _dataUrlToObjectUrl(dataUrl, mimeType) {
try {
const parts = String(dataUrl || '').split(',');
if (parts.length < 2) return dataUrl;
const bstr = atob(parts[1]);
let n = bstr.length;
const u8 = new Uint8Array(n);
while (n--) u8[n] = bstr.charCodeAt(n);
const blob = new Blob([u8], { type: mimeType || 'application/octet-stream' });
return URL.createObjectURL(blob);
} catch (e) {
return dataUrl;
}
}
function _extractClientDriveId(raw) {
const s = String(raw || '').trim();
if (!s) return '';
if (/^[A-Za-z0-9_-]{18,}$/.test(s)) return s;
const m1 = s.match(/\/file\/d\/([A-Za-z0-9_-]+)/);
if (m1) return m1[1];
const m2 = s.match(/[?&]id=([A-Za-z0-9_-]+)/);
if (m2) return m2[1];
return '';
}
async function fetchPrivateDriveFile(fileId, url) {
const rawUrl = String(url || '').trim();
if (rawUrl && rawUrl.indexOf('data:') === 0) {
const mm = rawUrl.match(/^data:([^;]+);/);
const mime = mm ? mm[1] : 'image/jpeg';
return { fileId: fileId || '', fileName: 'dokumen', mimeType: mime, dataUrl: rawUrl, objectUrl: _dataUrlToObjectUrl(rawUrl, mime) };
}
const cleanId = _extractClientDriveId(fileId || rawUrl);
if (!cleanId) {
return { fileId: '', fileName: 'dokumen', mimeType: '', dataUrl: rawUrl, objectUrl: rawUrl };
}
const cacheKey = cleanId + '::' + (localStorage.getItem(TOKEN_KEY) || '');
if (_privateFileCache[cacheKey]) return _privateFileCache[cacheKey];
const res = await window.SiwargaAPI.call('getPrivateDriveFile', { file_id: cleanId, url: rawUrl });
const out = {
fileId: res.fileId || cleanId,
fileName: res.fileName || 'dokumen',
mimeType: res.mimeType || 'application/octet-stream',
dataUrl: res.dataUrl || '',
objectUrl: res.dataUrl ? _dataUrlToObjectUrl(res.dataUrl, res.mimeType) : rawUrl
};
_privateFileCache[cacheKey] = out;
return out;
}
async function openPrivateDriveFile(fileId, url, title) {
const win = window.open('', '_blank');
if (win) {
win.document.open();
win.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Memuat Dokumen...</title></head><body style="font-family:Arial,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#f8fafc;color:#334155;"><div>Memuat dokumen terenkripsi dengan aman...</div></body></html>');
win.document.close();
}
try {
const res = await fetchPrivateDriveFile(fileId, url);
const targetUrl = res.objectUrl || res.dataUrl || url;
if (win && !win.closed) {
if (res.mimeType && res.mimeType.indexOf('image/') === 0 && res.dataUrl) {
win.document.open();
win.document.write('<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>' + _escKartuHtml(title || res.fileName || 'Dokumen') + '</title></head><body style="margin:0;background:#0f172a;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;font-family:Arial,sans-serif;"><div style="position:fixed;top:0;left:0;right:0;background:#1e293b;color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;font-size:13px;"><strong>' + _escKartuHtml(title || res.fileName || 'Dokumen') + '</strong><a href="' + res.dataUrl + '" download="' + _escKartuHtml(res.fileName || 'dokumen.jpg') + '" style="color:#5eead4;text-decoration:none;font-weight:700;">Unduh</a></div><img src="' + res.dataUrl + '" alt="Dokumen" style="max-width:96vw;max-height:88vh;margin-top:46px;object-fit:contain;border-radius:6px;box-shadow:0 8px 30px rgba(0,0,0,0.4);" /></body></html>');
win.document.close();
} else {
win.location.href = targetUrl;
}
} else if (targetUrl) {
window.open(targetUrl, '_blank');
}
return res;
} catch (err) {
if (win && !win.closed) win.close();
throw err;
}
}
function clearPrivateFileCache() {
Object.keys(_privateFileCache).forEach(function (k) {
try {
if (_privateFileCache[k] && _privateFileCache[k].objectUrl && _privateFileCache[k].objectUrl.indexOf('blob:') === 0) {
URL.revokeObjectURL(_privateFileCache[k].objectUrl);
}
} catch (e) {}
delete _privateFileCache[k];
});
}
const _apiCache = {};
const _apiInFlight = {};
const _loadedChunks = {};
let _chartJsPromise = null;
const READ_CACHE_TTL_MS = {
getPublicConfig: 90000,
getDashboardSummary: 35000,
getWargaData: 45000,
getInfoWarga: 45000,
getFaqList: 90000,
getFaqWargaList: 60000,
getKegiatanList: 45000,
getSuratList: 35000,
getTagihanIpl: 35000,
getKasTransaksi: 35000,
getKategoriKas: 90000,
getLaporanKeuangan: 35000,
getPresensiList: 25000,
getDonasiList: 35000,
getMyProfile: 45000,
getPendingCounts: 25000,
getPendaftaranWarga: 35000
};
function clearApiCache() {
Object.keys(_apiCache).forEach(function (k) { delete _apiCache[k]; });
}
function _cloneSafeData(val) {
if (val === null || val === undefined || typeof val !== 'object') return val;
try { return JSON.parse(JSON.stringify(val)); } catch (e) { return val; }
}
function _buildApiCacheKey(token, action, payload) {
const tokPart = token ? String(token).slice(-16) : 'anon';
let payPart = '';
try { payPart = payload ? JSON.stringify(payload) : ''; } catch (e) { payPart = ''; }
return tokPart + '|' + action + '|' + payPart;
}
function _isWriteOrAuthAction(action) {
const a = String(action || '');
if (!a) return false;
if (a === 'checkSession' || a === 'getLoginChallenge') return false;
return a.indexOf('get') !== 0;
}
function ensureChartJs() {
if (typeof window !== 'undefined' && typeof window.Chart !== 'undefined') {
return Promise.resolve(window.Chart);
}
if (_chartJsPromise) return _chartJsPromise;
_chartJsPromise = new Promise(function (resolve, reject) {
const src = 'https://cdn.jsdelivr.net/npm/chart.js@4.6.3/dist/chart.umd.min.js';
const existing = document.querySelector('script[src="' + src + '"]');
if (existing) {
if (typeof window.Chart !== 'undefined') return resolve(window.Chart);
existing.addEventListener('load', function () { resolve(window.Chart); }, { once: true });
existing.addEventListener('error', function () { _chartJsPromise = null; reject(new Error('Gagal memuat Chart.js')); }, { once: true });
return;
}
const s = document.createElement('script');
s.src = src;
s.integrity = 'sha384-15+MaZPOQzB6LgzespevqKOM2SRE6r5627BhWsFOtm0OQQS0adbw35Gsmt3mxPVE';
s.crossOrigin = 'anonymous';
s.async = true;
s.onload = function () { resolve(window.Chart); };
s.onerror = function () { _chartJsPromise = null; reject(new Error('Gagal memuat Chart.js')); };
document.head.appendChild(s);
});
return _chartJsPromise;
}
function loadComponentChunk(globalName) {
if (typeof window !== 'undefined' && window[globalName]) {
return Promise.resolve(window[globalName]);
}
if (_loadedChunks[globalName]) return _loadedChunks[globalName];
const chunks = (typeof window !== 'undefined' && window.SIWARGA_CHUNKS) ? window.SIWARGA_CHUNKS : null;
const url = chunks && chunks[globalName];
if (!url) {
return Promise.reject(new Error('Komponen ' + globalName + ' tidak ditemukan.'));
}
_loadedChunks[globalName] = new Promise(function (resolve, reject) {
const s = document.createElement('script');
s.src = url;
s.async = true;
s.onload = function () {
if (window[globalName]) resolve(window[globalName]);
else {
delete _loadedChunks[globalName];
reject(new Error('Komponen ' + globalName + ' gagal diinisialisasi.'));
}
};
s.onerror = function () {
delete _loadedChunks[globalName];
reject(new Error('Gagal mengunduh modul ' + globalName + '. Periksa koneksi internet.'));
};
document.head.appendChild(s);
});
return _loadedChunks[globalName];
}
window.SiwargaAPI = {
isMockMode: !isGasEnv && !getRemoteApiUrl(),
isRemoteApiMode: !isGasEnv && !!getRemoteApiUrl(),
isKeluargaLengkapForKartu: isKeluargaLengkapForKartu,
buildKartuWargaHtml: buildKartuWargaHtml,
openPrintKartuWarga: openPrintKartuWarga,
fetchPrivateDriveFile: fetchPrivateDriveFile,
openPrivateDriveFile: openPrivateDriveFile,
clearPrivateFileCache: clearPrivateFileCache,
DEFAULT_MENU_CONFIG: DEFAULT_MENU_CONFIG,
CORE_ROLES: CORE_ROLES,
DEFAULT_CUSTOM_ROLES: DEFAULT_CUSTOM_ROLES,
parseMenuConfig: parseMenuConfig,
parseCustomRoles: parseCustomRoles,
getAllRoles: getAllRoles,
getRoleMeta: getRoleMeta,
getEffectiveRole: getEffectiveRole,
isAdminRole: isAdminRole,
isFinanceStaff: isFinanceStaff,
canManageFinance: canManageFinance,
isWargaRole: isWargaRole,
canAccessMenu: canAccessMenu,
isFeatureEnabled: isFeatureEnabled,
canAccessArchiveDb: canAccessArchiveDb,
canUseLoginAs: canUseLoginAs,
THEME_PRESETS: THEME_PRESETS,
parseAppTheme: parseAppTheme,
applyAppTheme: applyAppTheme,
canManageReportSignatures: function (user, settingsObj) {
if (!user) return false;
if (user.role === 'superadmin') return true;
const cfg = parseMenuConfig(settingsObj);
const allowed = (cfg._permissions && Array.isArray(cfg._permissions.report_ttd_roles))
? cfg._permissions.report_ttd_roles
: DEFAULT_MENU_CONFIG._permissions.report_ttd_roles;
return allowed.indexOf(user.role) !== -1;
},
parseBankAccounts: parseBankAccounts,
parsePayrollStaff: parsePayrollStaff,
LOGO_TANGSEL_DATA_URL: LOGO_TANGSEL_DATA_URL,
SURAT_BIO_FIELD_CATALOG: SURAT_BIO_FIELD_CATALOG,
DEFAULT_SURAT_TEMPLATES: DEFAULT_SURAT_TEMPLATES,
parseSuratTemplates: parseSuratTemplates,
resolveSuratTemplate: resolveSuratTemplate,
renderSuratPlaceholders: renderSuratPlaceholders,
getSuratTemplateType: getSuratTemplateType,
formatBankInfo: formatBankInfoClient,
getToken: function () { return localStorage.getItem(TOKEN_KEY) || ''; },
setToken: function (t) {
clearApiCache();
if (t) localStorage.setItem(TOKEN_KEY, t);
else {
localStorage.removeItem(TOKEN_KEY);
clearPrivateFileCache();
}
},
clearCache: clearApiCache,
ensureChartJs: ensureChartJs,
loadComponentChunk: loadComponentChunk,
formatRupiah: formatRupiah,
terbilangRupiah: terbilangRupiah,
formatRibuan: formatRibuan,
parseRibuan: parseRibuan,
syncRibuanDom: syncRibuanDom,
formatDateID: formatDateID,
formatDateTimeID: formatDateTimeID,
formatPeriodeID: formatPeriodeID,
buildPeriodeOptions: buildPeriodeOptions,
expandPeriodeRange: expandPeriodeRange,
formatPeriodsSummary: formatPeriodsSummary,
currentPeriode: currentPeriodeClient,
formatFileSize: formatFileSize,
readFileAsPayload: readFileAsPayload,
call: function (action, payload, options) {
const token = localStorage.getItem(TOKEN_KEY) || '';
const opts = options || {};
const ttlMs = READ_CACHE_TTL_MS[action] || 0;
const canUseCache = ttlMs > 0 && !opts.fresh;
const cacheKey = canUseCache ? _buildApiCacheKey(token, action, payload) : '';
if (canUseCache) {
const hit = _apiCache[cacheKey];
if (hit && hit.exp > Date.now()) {
return Promise.resolve(_cloneSafeData(hit.data));
}
if (_apiInFlight[cacheKey]) {
return _apiInFlight[cacheKey].then(_cloneSafeData);
}
}
function runNetwork() {
if (isGasEnv) {
return new Promise(function (resolve, reject) {
google.script.run
.withSuccessHandler(function (res) {
if (res && res.ok) resolve(res.data);
else reject(new Error((res && res.error) || 'Terjadi kesalahan pada server Google Apps Script.'));
})
.withFailureHandler(function (err) {
reject(new Error((err && err.message) || 'Koneksi ke Google Apps Script gagal.'));
})
.apiCall(action, token, payload || {});
});
}
const remoteUrl = getRemoteApiUrl();
if (remoteUrl) {
const bulkActions = {
generateTagihanBulanan: true,
deleteTagihanIpl: true,
archiveYearData: true,
trimEmptySheetRows: true,
importWargaBulk: true,
sendWaBulk: true
};
const timeoutMs = bulkActions[action] ? 150000 : 60000;
const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
const timer = controller ? setTimeout(function () { controller.abort(); }, timeoutMs) : null;
return fetch(remoteUrl, {
method: 'POST',
redirect: 'follow',
credentials: 'omit',
headers: { 'Content-Type': 'text/plain;charset=utf-8' },
body: JSON.stringify({ action: action, token: token, payload: payload || {} }),
signal: controller ? controller.signal : undefined
})
.then(function (resp) {
if (timer) clearTimeout(timer);
return resp.text().then(function (text) {
let res;
try {
res = JSON.parse(text);
} catch (e) {
throw new Error('Server API Apps Script belum merespons JSON. Pastikan sudah Deploy → Manage deployments → Edit → New version (Who has access: Anyone).');
}
if (res && res.ok) return res.data;
throw new Error((res && res.error) || 'Terjadi kesalahan pada server Google Apps Script.');
});
})
.catch(function (err) {
if (timer) clearTimeout(timer);
if (err && err.name === 'AbortError') {
throw new Error('Koneksi ke server melebihi batas waktu (timeout). Silakan coba lagi.');
}
throw err;
});
}
return new Promise(function (resolve, reject) {
setTimeout(function () {
try {
const data = mockDispatch(action, token, payload || {});
resolve(data);
} catch (err) {
reject(err);
}
}, 120);
});
}
const promise = runNetwork().then(function (data) {
if (_isWriteOrAuthAction(action)) {
clearApiCache();
} else if (canUseCache) {
_apiCache[cacheKey] = { data: _cloneSafeData(data), exp: Date.now() + ttlMs };
}
return data;
});
if (canUseCache) {
_apiInFlight[cacheKey] = promise;
promise.then(
function () { delete _apiInFlight[cacheKey]; },
function () { delete _apiInFlight[cacheKey]; }
);
}
return promise;
}
};
})();