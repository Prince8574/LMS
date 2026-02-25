'use client';

import { useEffect, useState } from 'react';

interface MediaFile {
  _id: string;
  title: string;
  description: string;
  type: 'video' | 'pdf' | 'image' | 'document' | 'audio' | 'other';
  fileUrl: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  thumbnail?: string;
  category: string;
  tags: string[];
  uploadedBy: any;
  courseId?: any;
  isPublic: boolean;
  downloads: number;
  views: number;
  duration?: number;
  createdAt: Date;
}

export default function MediaLibrary() {
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    category: 'resource',
    tags: '',
    courseId: '',
    isPublic: true
  });

  useEffect(() => {
    fetchMedia();
    fetchStats();
  }, [filterType, filterCategory, searchQuery]);

  const fetchMedia = async () => {
    try {
      const params = new URLSearchParams();
      if (filterType !== 'all') params.append('type', filterType);
      if (filterCategory !== 'all') params.append('category', filterCategory);
      if (searchQuery) params.append('search', searchQuery);

      const response = await fetch(`/api/media?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setMedia(data.data.media);
      }
    } catch (error) {
      console.error('Error fetching media:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/media/stats');
      const data = await response.json();
      
      if (data.success) {
        setStats(data.data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTypeIcon = (type: string): string => {
    const icons: any = {
      video: '🎥',
      pdf: '📄',
      image: '🖼️',
      document: '📝',
      audio: '🎵',
      other: '📎'
    };
    return icons[type] || '📎';
  };

  const getCategoryColor = (category: string): string => {
    const colors: any = {
      lecture: '#3b82f6',
      resource: '#10b981',
      assignment: '#f59e0b',
      reference: '#8b5cf6',
      other: '#64748b'
    };
    return colors[category] || '#64748b';
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadFile(file);
      // Auto-fill title from filename
      if (!uploadForm.title) {
        setUploadForm(prev => ({
          ...prev,
          title: file.name.replace(/\.[^/.]+$/, '')
        }));
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setUploadFile(file);
      if (!uploadForm.title) {
        setUploadForm(prev => ({
          ...prev,
          title: file.name.replace(/\.[^/.]+$/, '')
        }));
      }
    }
  };

  const getFileType = (mimeType: string): string => {
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType.includes('document') || mimeType.includes('word')) return 'document';
    return 'other';
  };

  const handleUpload = async () => {
    if (!uploadFile) {
      alert('Please select a file');
      return;
    }

    if (!uploadForm.title.trim()) {
      alert('Please enter a title');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Upload file
      const formData = new FormData();
      formData.append('file', uploadFile);

      const uploadResponse = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData
      });

      const uploadData = await uploadResponse.json();

      if (!uploadData.success) {
        throw new Error(uploadData.error || 'Upload failed');
      }

      setUploadProgress(50);

      // Create media record
      const mediaData = {
        title: uploadForm.title,
        description: uploadForm.description,
        type: getFileType(uploadData.data.mimeType),
        fileUrl: uploadData.data.fileUrl,
        fileName: uploadData.data.fileName,
        fileSize: uploadData.data.fileSize,
        mimeType: uploadData.data.mimeType,
        category: uploadForm.category,
        tags: uploadForm.tags.split(',').map(t => t.trim()).filter(t => t),
        isPublic: uploadForm.isPublic,
        uploadedBy: '1' // Mock user ID
      };

      const createResponse = await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mediaData)
      });

      const createData = await createResponse.json();

      if (!createData.success) {
        throw new Error(createData.error || 'Failed to create media record');
      }

      setUploadProgress(100);

      // Reset form
      setUploadFile(null);
      setUploadForm({
        title: '',
        description: '',
        category: 'resource',
        tags: '',
        courseId: '',
        isPublic: true
      });

      // Refresh media list
      await fetchMedia();

      // Close modal after short delay
      setTimeout(() => {
        setShowUpload(false);
        setUploading(false);
        setUploadProgress(0);
      }, 1000);

      alert('File uploaded successfully!');
    } catch (error: any) {
      console.error('Upload error:', error);
      alert(error.message || 'Upload failed');
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this file?')) {
      return;
    }

    try {
      // Mock delete for now
      setMedia(prev => prev.filter(m => m._id !== id));
      alert('File deleted successfully!');
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete file');
    }
  };

  if (loading) {
    return (
      <div className="mediaLibrary">
        <div className="loading">Loading media library...</div>
      </div>
    );
  }

  return (
    <div className="mediaLibrary">
      {/* Header */}
      <div className="mediaHeader">
        <div className="headerLeft">
          <h1>📚 Media Library</h1>
          <p>Manage your educational content</p>
        </div>
        <button className="uploadBtn" onClick={() => setShowUpload(true)}>
          ⬆️ Upload Media
        </button>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="statsOverview">
          <div className="statBox">
            <div className="statIcon">📁</div>
            <div className="statInfo">
              <div className="statValue">{stats.overview.totalFiles}</div>
              <div className="statLabel">Total Files</div>
            </div>
          </div>
          <div className="statBox">
            <div className="statIcon">💾</div>
            <div className="statInfo">
              <div className="statValue">{formatFileSize(stats.overview.totalSize)}</div>
              <div className="statLabel">Storage Used</div>
            </div>
          </div>
          <div className="statBox">
            <div className="statIcon">⬇️</div>
            <div className="statInfo">
              <div className="statValue">{stats.overview.totalDownloads.toLocaleString()}</div>
              <div className="statLabel">Downloads</div>
            </div>
          </div>
          <div className="statBox">
            <div className="statIcon">👁️</div>
            <div className="statInfo">
              <div className="statValue">{stats.overview.totalViews.toLocaleString()}</div>
              <div className="statLabel">Views</div>
            </div>
          </div>
        </div>
      )}

      {/* Filters & Search */}
      <div className="mediaControls">
        <div className="controlsLeft">
          <div className="searchBox">
            <span className="searchIcon">🔍</span>
            <input
              type="text"
              placeholder="Search media..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select 
            className="filterSelect"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="video">Videos</option>
            <option value="pdf">PDFs</option>
            <option value="image">Images</option>
            <option value="document">Documents</option>
            <option value="audio">Audio</option>
          </select>

          <select 
            className="filterSelect"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="all">All Categories</option>
            <option value="lecture">Lectures</option>
            <option value="resource">Resources</option>
            <option value="assignment">Assignments</option>
            <option value="reference">References</option>
          </select>
        </div>

        <div className="viewToggle">
          <button 
            className={viewMode === 'grid' ? 'active' : ''}
            onClick={() => setViewMode('grid')}
          >
            ⊞ Grid
          </button>
          <button 
            className={viewMode === 'list' ? 'active' : ''}
            onClick={() => setViewMode('list')}
          >
            ☰ List
          </button>
        </div>
      </div>

      {/* Media Grid/List */}
      <div className={`mediaContent ${viewMode}`}>
        {media.length === 0 ? (
          <div className="emptyState">
            <div className="emptyIcon">📂</div>
            <h3>No media found</h3>
            <p>Upload your first file to get started</p>
          </div>
        ) : (
          media.map((item) => (
            <div key={item._id} className="mediaCard">
              <div className="mediaPreview">
                {item.type === 'video' && (
                  <div className="videoPreview">
                    <div className="playIcon">▶️</div>
                    {item.duration && (
                      <div className="duration">{formatDuration(item.duration)}</div>
                    )}
                  </div>
                )}
                {item.type === 'image' && item.thumbnail && (
                  <img src={item.thumbnail} alt={item.title} />
                )}
                {(item.type === 'pdf' || item.type === 'document') && (
                  <div className="docPreview">
                    <div className="docIcon">{getTypeIcon(item.type)}</div>
                  </div>
                )}
                <div className="typeBadge">{getTypeIcon(item.type)} {item.type.toUpperCase()}</div>
              </div>

              <div className="mediaInfo">
                <h3>{item.title}</h3>
                <p className="description">{item.description}</p>

                <div className="mediaMeta">
                  <span className="metaItem">
                    <span className="metaIcon">💾</span>
                    {formatFileSize(item.fileSize)}
                  </span>
                  <span className="metaItem">
                    <span className="metaIcon">⬇️</span>
                    {item.downloads}
                  </span>
                  <span className="metaItem">
                    <span className="metaIcon">👁️</span>
                    {item.views}
                  </span>
                </div>

                <div className="mediaTags">
                  <span 
                    className="categoryTag"
                    style={{ background: `${getCategoryColor(item.category)}20`, color: getCategoryColor(item.category) }}
                  >
                    {item.category}
                  </span>
                  {item.tags.slice(0, 3).map((tag, i) => (
                    <span key={i} className="tag">#{tag}</span>
                  ))}
                </div>

                <div className="mediaActions">
                  <button className="actionBtn primary">
                    👁️ View
                  </button>
                  <button className="actionBtn">
                    ⬇️ Download
                  </button>
                  <button 
                    className="actionBtn danger"
                    onClick={() => handleDelete(item._id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div className="uploadModal" onClick={() => !uploading && setShowUpload(false)}>
          <div className="modalContent" onClick={(e) => e.stopPropagation()}>
            <div className="modalHeader">
              <h2>📤 Upload Media</h2>
              <button 
                className="closeBtn" 
                onClick={() => !uploading && setShowUpload(false)}
                disabled={uploading}
              >
                ✕
              </button>
            </div>

            <div className="modalBody">
              {/* File Upload Area */}
              <div 
                className={`uploadArea ${uploadFile ? 'hasFile' : ''}`}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                {!uploadFile ? (
                  <>
                    <div className="uploadIcon">📤</div>
                    <h3>Drag & drop your file here</h3>
                    <p>or click to browse</p>
                    <input 
                      type="file" 
                      className="fileInput" 
                      onChange={handleFileSelect}
                      accept="video/*,audio/*,image/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
                    />
                    <button 
                      className="browseBtn"
                      onClick={() => document.querySelector<HTMLInputElement>('.fileInput')?.click()}
                    >
                      Browse Files
                    </button>
                    <div className="uploadInfo">
                      <p><strong>Supported formats:</strong></p>
                      <p>Videos: MP4, AVI, MOV, WebM</p>
                      <p>Documents: PDF, DOC, DOCX, PPT, PPTX</p>
                      <p>Images: JPG, PNG, GIF, SVG</p>
                      <p>Audio: MP3, WAV, OGG</p>
                      <p><strong>Max size:</strong> 100MB per file</p>
                    </div>
                  </>
                ) : (
                  <div className="fileSelected">
                    <div className="fileIcon">{getTypeIcon(getFileType(uploadFile.type))}</div>
                    <div className="fileDetails">
                      <h4>{uploadFile.name}</h4>
                      <p>{formatFileSize(uploadFile.size)} • {uploadFile.type || 'Unknown type'}</p>
                    </div>
                    {!uploading && (
                      <button 
                        className="removeFileBtn"
                        onClick={() => setUploadFile(null)}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Upload Form */}
              {uploadFile && (
                <div className="uploadForm">
                  <div className="formGroup">
                    <label>Title *</label>
                    <input
                      type="text"
                      placeholder="Enter file title"
                      value={uploadForm.title}
                      onChange={(e) => setUploadForm(prev => ({ ...prev, title: e.target.value }))}
                      disabled={uploading}
                      required
                    />
                  </div>

                  <div className="formGroup">
                    <label>Description</label>
                    <textarea
                      placeholder="Enter file description"
                      value={uploadForm.description}
                      onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                      disabled={uploading}
                      rows={3}
                    />
                  </div>

                  <div className="formRow">
                    <div className="formGroup">
                      <label>Category *</label>
                      <select
                        value={uploadForm.category}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, category: e.target.value }))}
                        disabled={uploading}
                      >
                        <option value="lecture">Lecture</option>
                        <option value="resource">Resource</option>
                        <option value="assignment">Assignment</option>
                        <option value="reference">Reference</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="formGroup">
                      <label>Visibility</label>
                      <select
                        value={uploadForm.isPublic ? 'public' : 'private'}
                        onChange={(e) => setUploadForm(prev => ({ ...prev, isPublic: e.target.value === 'public' }))}
                        disabled={uploading}
                      >
                        <option value="public">Public</option>
                        <option value="private">Private</option>
                      </select>
                    </div>
                  </div>

                  <div className="formGroup">
                    <label>Tags (comma separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. javascript, tutorial, beginner"
                      value={uploadForm.tags}
                      onChange={(e) => setUploadForm(prev => ({ ...prev, tags: e.target.value }))}
                      disabled={uploading}
                    />
                  </div>

                  {/* Upload Progress */}
                  {uploading && (
                    <div className="uploadProgress">
                      <div className="progressBar">
                        <div 
                          className="progressFill" 
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                      <p className="progressText">
                        {uploadProgress < 50 ? 'Uploading file...' : 
                         uploadProgress < 100 ? 'Processing...' : 
                         'Complete!'}
                      </p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="modalActions">
                    <button 
                      className="cancelBtn"
                      onClick={() => setShowUpload(false)}
                      disabled={uploading}
                    >
                      Cancel
                    </button>
                    <button 
                      className="uploadSubmitBtn"
                      onClick={handleUpload}
                      disabled={uploading || !uploadForm.title.trim()}
                    >
                      {uploading ? '⏳ Uploading...' : '✓ Upload File'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
