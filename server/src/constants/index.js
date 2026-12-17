/* Fixed values shared by the server modules. Change a value here, not in the code that uses it. */

module.exports = {
  JOB_STATUSES: ['draft', 'published', 'closed', 'archived'],

  APPLICATION_STATUSES: new Set(['new', 'reviewed', 'shortlisted', 'interview', 'selected', 'rejected', 'hired', 'archived']),

  /* form field -> folder in the file storage + field in the database */
  APPLICATION_DOCUMENTS: {
    cv: { folder: 'cv', field: 'cvPath', url: 'cvUrl' },
    experienceCertificate: { folder: 'certs', field: 'experienceCertificatePath', url: 'certificateUrl' },
    photo: { folder: 'photos', field: 'photoPath', url: 'photoUrl' },
    workingVideo: { folder: 'videos', field: 'workingVideoPath', url: 'workingVideoUrl' }
  },
  APPLICATION_MAX_MB: 25,
  APPLICATION_ALLOWED_EXTENSIONS: new Set([
    '.pdf', '.doc', '.docx', '.txt',
    '.jpg', '.jpeg', '.png', '.webp',
    '.mp4', '.mov', '.webm'
  ]),

  CONTACT_STATUSES: new Set(['new', 'read', 'replied', 'archived']),

  MEDIA_FOLDER: 'media',
  MEDIA_MAX_MB: 100,
  MEDIA_ALLOWED_EXTENSIONS: new Set([
    '.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.avif',
    '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.txt',
    '.mp4', '.webm', '.mov'
  ]),

  JOB_IMAGE_MAX_MB: 5,

  COUNTRY_FLAGS: {
    Greece: '🇬🇷',
    Albania: '🇦🇱',
    Romania: '🇷🇴',
    Slovakia: '🇸🇰',
    Poland: '🇵🇱',
    Croatia: '🇭🇷',
    Malta: '🇲🇹',
    Germany: '🇩🇪',
    Austria: '🇦🇹',
    Belgium: '🇧🇪',
    Bulgaria: '🇧🇬',
    Cyprus: '🇨🇾',
    Czechia: '🇨🇿',
    Denmark: '🇩🇰',
    Estonia: '🇪🇪',
    Finland: '🇫🇮',
    France: '🇫🇷',
    Hungary: '🇭🇺',
    Ireland: '🇮🇪',
    Italy: '🇮🇹',
    Latvia: '🇱🇻',
    Lithuania: '🇱🇹',
    Luxembourg: '🇱🇺',
    Netherlands: '🇳🇱',
    Norway: '🇳🇴',
    Portugal: '🇵🇹',
    Serbia: '🇷🇸',
    Slovenia: '🇸🇮',
    Spain: '🇪🇸',
    Sweden: '🇸🇪',
    Switzerland: '🇨🇭',
    Turkey: '🇹🇷',
    Ukraine: '🇺🇦',
    'United Kingdom': '🇬🇧',
    Qatar: '🇶🇦',
    Kuwait: '🇰🇼',
    'United Arab Emirates': '🇦🇪',
    India: '🇮🇳',
    Nepal: '🇳🇵'
  }
};
