import { useTranslation } from 'react-i18next';

export default function ResourceLibrary() {
  const { t } = useTranslation();

  const fileTypes = [
    { key: 'library.fileTypes.document', icon: '📄', count: 24 },
    { key: 'library.fileTypes.spreadsheet', icon: '📊', count: 12 },
    { key: 'library.fileTypes.presentation', icon: '📑', count: 8 },
    { key: 'library.fileTypes.image', icon: '🖼️', count: 36 },
    { key: 'library.fileTypes.pdf', icon: '📕', count: 18 },
    { key: 'library.fileTypes.other', icon: '📎', count: 5 },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">{t('library.title')}</h1>
        <p className="text-slate-500">{t('library.subtitle')}</p>
      </div>

      {/* Upload Area */}
      <div className="card p-8 mb-8 border-2 border-dashed border-slate-200 hover:border-blue-400 transition-colors cursor-pointer">
        <div className="text-center">
          <div className="text-4xl mb-4">📤</div>
          <p className="text-slate-700 font-medium mb-1">{t('library.upload.title')}</p>
          <p className="text-sm text-slate-500">{t('library.upload.dragDrop')}</p>
          <p className="text-xs text-slate-400 mt-2">{t('library.upload.supportedFormats')}</p>
        </div>
      </div>

      {/* File Type Overview */}
      <div className="mb-8">
        <h3 className="text-sm font-medium text-slate-500 mb-4">{t('library.management.allFiles')}</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {fileTypes.map((fileType, index) => (
            <div
              key={index}
              className="card p-4 text-center hover:border-blue-300"
            >
              <span className="text-2xl block mb-2">{fileType.icon}</span>
              <p className="text-sm font-medium text-slate-700">{t(fileType.key)}</p>
              <p className="text-xs text-slate-400">{fileType.count} {t('common.units.file')}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Files */}
      <div>
        <h3 className="text-sm font-medium text-slate-500 mb-4">{t('library.management.recentFiles')}</h3>
        <div className="card">
          <div className="p-6 text-center text-slate-400">
            <span className="text-3xl block mb-2">📂</span>
            <p className="text-sm">{t('common.empty.noFiles')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
