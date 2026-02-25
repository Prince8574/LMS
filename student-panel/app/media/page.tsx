'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import './media.css'

interface MediaFile {
  _id: string
  filename: string
  originalName: string
  fileType: string
  fileSize: number
  url: string
  uploadedBy: string
  uploadDate: string
  category: string
  tags: string[]
}

export default function MediaPage() {
  const router = useRouter()
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  useEffect(() => {
    const token = localStorage.getItem('studentToken')
    if (!token) {
      router.push('/login')
      return
    }
    fetchMedia()
  }, [])

  const fetchMedia = async () => {
    try {
      const token = localStorage.getItem('studentToken')
      const response = await fetch('/api/student/media', {
        headers: { 'Authorization': `Bearer ${token}` },
      })

      if (response.ok) {
        const result = await response.json()
        setMediaFiles(result.data)
      }
    } catch (err) {
      console.error('Error fetching media:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return '🖼️'
    if (fileType.startsWith('video/')) return '🎥'
    if (fileType.startsWith('audio/')) return '🎵'
    if (fileType.includes('pdf')) return '📄'
    if (fileType.includes('document') || fileType.includes('word')) return '📝'
    if (fileType.includes('spreadsheet') || fileType.includes('excel')) return '📊'
    if (fileType.includes('presentation') || fileType.includes('powerpoint')) return '📽️'
    return '📁'
  }

  const filteredMedia = mediaFiles.filter(file => {
    const matchesSearch = file.originalName.toLowerCase().includes(search.toLowerCase()) ||
                         file.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()))
    const matchesType = typeFilter === 'all' || file.fileType.startsWith(typeFilter)
    const matchesCategory = categoryFilter === 'all' || file.category === categoryFilter
    return matchesSearch && matchesType && matchesCategory
  })

  const categories = ['all', ...Array.from(new Set(mediaFiles.map(f => f.category)))]
  const types = [
    { value: 'all', label: 'All Types' },
    { value: 'image/', label: 'Images' },
    { value: 'video/', label: 'Videos' },
    { value: 'audio/', label: 'Audio' },
    { value: 'application/pdf', label: 'PDFs' },
  ]

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading media library...</p>
      </div>
    )
  }

  return (
    <div className="media-page">
      <div className="page-header">
        <div className="header-content">
          <Link href="/" className="back-btn">← Back</Link>
          <h1>📁 Media Library</h1>
          <p>Access course materials and resources</p>
        </div>
      </div>

      <div className="page-content">
        <div className="media-toolbar">
          <div className="search-section">
            <input
              type="text"
              placeholder="🔍 Search media files..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filters-section">
            <select 
              value={typeFilter} 
              onChange={(e) => setTypeFilter(e.target.value)}
              className="filter-select"
            >
              {types.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>

            <select 
              value={categoryFilter} 
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="filter-select"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <div className="view-toggle">
              <button 
                className={viewMode === 'grid' ? 'active' : ''} 
                onClick={() => setViewMode('grid')}
                title="Grid View"
              >
                ⊞
              </button>
              <button 
                className={viewMode === 'list' ? 'active' : ''} 
                onClick={() => setViewMode('list')}
                title="List View"
              >
                ☰
              </button>
            </div>
          </div>
        </div>

        <div className="results-info">
          <p>Showing {filteredMedia.length} of {mediaFiles.length} files</p>
        </div>

        {filteredMedia.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📁</div>
            <h3>No media files found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className={`media-${viewMode}`}>
            {filteredMedia.map((file) => (
              <div key={file._id} className="media-item">
                <div className="media-preview">
                  {file.fileType.startsWith('image/') ? (
                    <img src={file.url} alt={file.originalName} />
                  ) : (
                    <div className="file-icon-large">
                      {getFileIcon(file.fileType)}
                    </div>
                  )}
                </div>
                <div className="media-info">
                  <h3>{file.originalName}</h3>
                  <div className="media-meta">
                    <span className="file-type">{getFileIcon(file.fileType)} {file.fileType.split('/')[1]?.toUpperCase()}</span>
                    <span className="file-size">📦 {formatFileSize(file.fileSize)}</span>
                    <span className="upload-date">📅 {new Date(file.uploadDate).toLocaleDateString()}</span>
                  </div>
                  {file.category && (
                    <div className="media-category">{file.category}</div>
                  )}
                  {file.tags.length > 0 && (
                    <div className="media-tags">
                      {file.tags.map((tag, index) => (
                        <span key={index} className="tag">#{tag}</span>
                      ))}
                    </div>
                  )}
                  <div className="media-actions">
                    <a 
                      href={file.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="btn-view"
                    >
                      👁️ View
                    </a>
                    <a 
                      href={file.url} 
                      download={file.originalName}
                      className="btn-download"
                    >
                      ⬇️ Download
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
