import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  FileImage, 
  File, 
  Upload, 
  Download, 
  Trash2, 
  Plus, 
  X, 
  Folder, 
  FolderOpen, 
  AlertCircle, 
  Loader2,
  Lock,
  LogIn,
  CheckCircle2
} from 'lucide-react';
import { useFirebase } from './FirebaseProvider';
import { useLanguage } from './LanguageContext';
import { storage, db, handleFirestoreError, OperationType } from '../services/firebase';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { collection, query, orderBy, onSnapshot, doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { FileItem } from '../types';

const MyFiles: React.FC = () => {
  const { user, login, enterAsGuest, isGuest } = useFirebase();
  const { t, language, dir } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFolder, setActiveFolder] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form & Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFolderId, setSelectedFolderId] = useState<string>('general');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Drag and Drop State
  const [isDragging, setIsDragging] = useState(false);

  // Delete confirmation modal state
  const [fileToDelete, setFileToDelete] = useState<FileItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    if (isGuest) {
      const stored = localStorage.getItem('guest_files');
      setFiles(stored ? JSON.parse(stored) : []);
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, 'users', user.uid, 'files'), 
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as FileItem[];
      setFiles(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/files`);
      setLoading(false);
    });

    return unsubscribe;
  }, [user, isGuest]);

  if (!user) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 max-w-sm w-full text-center space-y-6 animate-in fade-in zoom-in slide-in-from-bottom-8">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
            <Lock size={32} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800">{t('common.parent')}</h3>
            <p className="text-sm text-slate-500 mt-2">
              {t('files.errorNotLoggedIn')}
            </p>
          </div>
          
          <div className="space-y-4">
            <button 
              onClick={login}
              className="w-full bg-blue-600 text-white font-bold py-5 rounded-[1.5rem] flex items-center justify-center gap-4 hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 group"
            >
              <LogIn size={24} className="group-hover:translate-x-1 transition-transform" />
              {t('dashboard.loginGoogle')}
            </button>
            
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
              <div className="h-[1px] bg-slate-100 flex-1"></div>
              <span>{t('common.or')}</span>
              <div className="h-[1px] bg-slate-100 flex-1"></div>
            </div>

            <button 
              onClick={enterAsGuest}
              className="w-full bg-slate-50 border border-slate-200 text-slate-700 font-bold py-4 rounded-[1.5rem] flex items-center justify-center gap-3 hover:bg-slate-100 transition-all"
            >
              {t('dashboard.loginGuest')}
            </button>
          </div>

          <p className="text-[10px] text-slate-400">{t('dashboard.encryptionDisclaimer')}</p>
        </div>
      </div>
    );
  }

  const folders = [
    { id: 'all', label: t('files.allFiles'), count: files.length },
    { id: 'general', label: t('files.general'), count: files.filter(f => f.folderId === 'general').length },
    { id: 'prescriptions', label: t('files.prescriptions'), count: files.filter(f => f.folderId === 'prescriptions').length },
    { id: 'certificates', label: t('files.certificates'), count: files.filter(f => f.folderId === 'certificates').length },
    { id: 'reports', label: t('files.reports'), count: files.filter(f => f.folderId === 'reports').length },
  ];

  const filteredFiles = activeFolder === 'all' 
    ? files 
    : files.filter(f => f.folderId === activeFolder);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) {
      return <FileImage className="text-pink-500" size={24} />;
    }
    if (mimeType.includes('pdf') || mimeType.includes('msword') || mimeType.includes('officedocument')) {
      return <FileText className="text-rose-500" size={24} />;
    }
    return <File className="text-blue-500" size={24} />;
  };

  // Drag & Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg(t('files.selectFileWarning'));
      return;
    }

    setIsUploading(true);
    setErrorMsg(null);
    setUploadProgress(0);

    const docId = 'guest_' + Math.random().toString(36).substring(7);
    const fileName = selectedFile.name;
    const cleanFileName = fileName.replace(/[^\w\s\-\.]/gi, '');

    if (isGuest) {
      let progress = 0;
      const interval = setInterval(async () => {
        progress += 10;
        setUploadProgress(progress);
        if (progress >= 100) {
          clearInterval(interval);
          
          try {
            const objectUrl = URL.createObjectURL(selectedFile);
            
            const newFileMetadata = {
              id: docId,
              name: cleanFileName || t('files.unnamedFile'),
              storagePath: `guest-uploads/${docId}-${cleanFileName}`,
              downloadURL: objectUrl,
              size: selectedFile.size,
              type: selectedFile.type || 'application/octet-stream',
              folderId: selectedFolderId,
              createdAt: new Date().toISOString()
            };

            const stored = localStorage.getItem('guest_files');
            const currentFiles = stored ? JSON.parse(stored) : [];
            const updatedList = [newFileMetadata, ...currentFiles];
            localStorage.setItem('guest_files', JSON.stringify(updatedList));
            setFiles(updatedList);

            setSuccessMsg(t('files.uploadSuccess'));
            setTimeout(() => {
              setIsModalOpen(false);
              setSelectedFile(null);
              setUploadProgress(null);
              setSuccessMsg(null);
            }, 1500);
          } catch (err) {
            setErrorMsg(t('files.uploadError'));
          } finally {
            setIsUploading(false);
          }
        }
      }, 40);
      return;
    }

    const realDocId = doc(collection(db, 'temp')).id;
    const storagePath = `user_uploads/${user.uid}/${realDocId}-${cleanFileName}`;

    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, selectedFile);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        setUploadProgress(progress);
      },
      (error) => {
        console.error('File Upload Error: ', error);
        setErrorMsg(t('files.uploadError'));
        setIsUploading(false);
        setUploadProgress(null);
      },
      async () => {
        try {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);

          const newFileMetadata = {
            name: cleanFileName || t('files.unnamedFile'),
            storagePath: storagePath,
            downloadURL: downloadUrl,
            size: selectedFile.size,
            type: selectedFile.type || 'application/octet-stream',
            folderId: selectedFolderId,
            createdAt: serverTimestamp()
          };

          await setDoc(doc(db, 'users', user.uid, 'files', realDocId), newFileMetadata);

          setSuccessMsg(t('files.uploadSuccess'));
          setTimeout(() => {
            setIsModalOpen(false);
            setSelectedFile(null);
            setUploadProgress(null);
            setSuccessMsg(null);
          }, 1500);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/files/${realDocId}`);
          setErrorMsg(t('files.uploadError'));
        } finally {
          setIsUploading(false);
        }
      }
    );
  };

  const handleDeleteClick = (fileItem: FileItem) => {
    setFileToDelete(fileItem);
  };

  const confirmDeleteFile = async () => {
    if (!fileToDelete) return;
    setIsDeleting(true);
    setErrorMsg(null);

    const fileId = fileToDelete.id;
    const storagePath = fileToDelete.storagePath;

    if (isGuest) {
      try {
        const stored = localStorage.getItem('guest_files');
        const currentFiles = stored ? JSON.parse(stored) : [];
        const updatedList = currentFiles.filter((f: any) => f.id !== fileId);
        localStorage.setItem('guest_files', JSON.stringify(updatedList));
        setFiles(updatedList);
        setFileToDelete(null);
      } catch (err) {
        setErrorMsg(t('files.deleteError'));
      } finally {
        setIsDeleting(false);
      }
      return;
    }

    try {
      const storageRef = ref(storage, storagePath);
      await deleteObject(storageRef);
    } catch (storageError) {
      console.warn('Storage file deletion fail or not found, continuing with DB entry delete', storageError);
    }

    try {
      await deleteDoc(doc(db, 'users', user.uid, 'files', fileId));
      setFileToDelete(null);
    } catch (dbError) {
      handleFirestoreError(dbError, OperationType.DELETE, `users/${user.uid}/files/${fileId}`);
      setErrorMsg(t('files.deleteError'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{t('files.title')}</h2>
          <p className="text-slate-500 italic mt-1">{t('files.subtitle')}</p>
        </div>
        <button 
          onClick={() => {
            setErrorMsg(null);
            setSuccessMsg(null);
            setSelectedFile(null);
            setUploadProgress(null);
            setIsModalOpen(true);
          }}
          className="bg-blue-600 text-white font-bold px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl hover:shadow-blue-100 shrink-0 self-start sm:self-auto "
        >
          <Plus size={20} />
          {t('files.addFile')}
        </button>
      </div>

      {/* Grid of Folders and Files */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Sidebar categories / folders */}
        <div className="lg:col-span-1 space-y-2">
          {folders.map((folder) => {
            const isActive = activeFolder === folder.id;
            return (
              <button
                key={folder.id}
                onClick={() => setActiveFolder(folder.id)}
                className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all text-right ${
                  isActive 
                    ? 'bg-blue-600 text-white border-blue-600 font-bold shadow-lg shadow-blue-100' 
                    : 'bg-white text-slate-600 border-slate-100 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  {isActive ? (
                    <FolderOpen size={20} className="text-white" />
                  ) : (
                    <Folder size={20} className="text-slate-400" />
                  )}
                  <span className="text-sm">{folder.label}</span>
                </div>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                  isActive ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  {folder.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Files display list / grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-100 flex flex-col items-center justify-center text-slate-400 gap-3">
              <Loader2 className="animate-spin text-blue-600" size={32} />
              <p className="text-sm font-semibold">{t('files.fetchingFiles')}</p>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-100 flex flex-col items-center justify-center text-slate-400 text-center gap-4">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300">
                <File size={32} />
              </div>
              <div className="max-w-md">
                <p className="font-bold text-slate-700 mb-1">{t('files.noFiles')}</p>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-blue-50 text-blue-600 font-bold px-5 py-2.5 rounded-xl hover:bg-blue-100 transition-colors"
              >
                {t('files.addFile')}
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-500">
                      <th className="p-4">{t('files.fileName')}</th>
                      <th className="p-4">{t('files.folder')}</th>
                      <th className="p-4">{t('files.fileSize')}</th>
                      <th className="p-4 text-center shrink-0">{t('files.actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm text-slate-700">
                    {filteredFiles.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            {getFileIcon(item.type)}
                            <div className="min-w-0">
                              <p className="font-bold text-slate-800 truncate max-w-xs sm:max-w-sm md:max-w-md">{item.name}</p>
                              <p className="text-[10px] text-slate-400 font-mono italic">{item.type}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          <span className="inline-block bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-full font-semibold">
                            {folders.find(fold => fold.id === item.folderId)?.label || t('files.general')}
                          </span>
                        </td>
                        <td className="p-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                          {formatBytes(item.size)}
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          <div className="flex items-center justify-center gap-2">
                            <a 
                              href={item.downloadURL}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                              title={t('files.downloadBtn')}
                            >
                              <Download size={18} />
                            </a>
                            <button 
                              onClick={() => handleDeleteClick(item)}
                              className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                              title={t('files.deleteBtn')}
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Upload File Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800">{t('files.addFile')}</h3>
              <button 
                onClick={() => {
                  if (!isUploading) setIsModalOpen(false);
                }} 
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                disabled={isUploading}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpload} className="p-8 space-y-6">
              
              {/* Folder Selector */}
              <div className="space-y-1">
                <label className="text-sm font-bold text-slate-700">{t('files.folder')}</label>
                <select 
                  className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
                  value={selectedFolderId}
                  onChange={(e) => setSelectedFolderId(e.target.value)}
                  disabled={isUploading}
                >
                  <option value="general">{t('files.general')}</option>
                  <option value="prescriptions">{t('files.prescriptions')}</option>
                  <option value="certificates">{t('files.certificates')}</option>
                  <option value="reports">{t('files.reports')}</option>
                </select>
              </div>

              {/* Drag and Drop Zone / Select File Card */}
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={triggerFileSelect}
                className={`relative w-full p-8 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                  isDragging 
                    ? 'border-blue-500 bg-blue-50/55' 
                    : selectedFile 
                      ? 'border-emerald-500 bg-emerald-50/30' 
                      : 'border-slate-200 bg-slate-50/40 hover:bg-slate-50/80'
                }`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  disabled={isUploading}
                />
                
                {selectedFile ? (
                  <div className="space-y-3">
                    <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                      {getFileIcon(selectedFile.type)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 max-w-sm truncate mx-auto">{selectedFile.name}</p>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">{formatBytes(selectedFile.size)}</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                      <Upload size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-700">{t('files.dragDrop')}</p>
                      <p className="text-[10px] text-slate-400 mt-1">Image, PDF, Word Document (Max 100MB)</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Progress and status message displays */}
              {isUploading && uploadProgress !== null && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>{t('files.uploading', { progress: uploadProgress })}</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl flex items-center gap-3 text-sm font-semibold animate-in fade-in">
                  <AlertCircle size={20} className="shrink-0" />
                  <p>{errorMsg}</p>
                </div>
              )}

              {successMsg && (
                <div className="bg-emerald-50 border border-emerald-100 text-emerald-600 p-4 rounded-2xl flex items-center gap-3 text-sm font-semibold animate-in fade-in">
                  <CheckCircle2 size={20} className="shrink-0" />
                  <p>{successMsg}</p>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-100 text-slate-600 px-5 py-3 rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors"
                  disabled={isUploading}
                >
                  {t('common.cancel')}
                </button>
                <button 
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors flex items-center gap-2"
                  disabled={isUploading || !selectedFile}
                >
                  {isUploading && <Loader2 className="animate-spin" size={16} />}
                  {t('files.uploadBtn')}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {fileToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-6 border-b border-rose-50 bg-rose-50/20 text-rose-600 flex items-center gap-3">
              <AlertCircle size={24} />
              <h3 className="text-lg font-bold">{t('files.deleteBtn')}</h3>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600 font-medium leading-relaxed">
                {t('files.confirmDelete')}
              </p>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
                {getFileIcon(fileToDelete.type)}
                <span className="text-xs font-bold text-slate-700 truncate block max-w-[200px]">{fileToDelete.name}</span>
              </div>
              
              <div className="flex items-center justify-end gap-3 pt-2">
                <button 
                  onClick={() => setFileToDelete(null)}
                  className="bg-slate-100 text-slate-600 px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors"
                  disabled={isDeleting}
                >
                  {t('common.cancel')}
                </button>
                <button 
                  onClick={confirmDeleteFile}
                  className="bg-rose-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-rose-700 transition-colors flex items-center gap-2"
                  disabled={isDeleting}
                >
                  {isDeleting && <Loader2 className="animate-spin" size={14} />}
                  {t('files.deleteBtn')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default MyFiles;
