'use client';

import { useState, useEffect } from 'react';

interface Course {
  id?: string;
  title: string;
  category: string;
  instructor: string;
  description: string;
  modules: Module[];
  status: 'draft' | 'published' | 'archived';
  duration?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  tags?: string[];
  thumbnail?: string;
}

interface Module {
  id: string;
  title: string;
  type: 'video' | 'text' | 'quiz' | 'assignment' | 'interactive';
  content: string;
  duration?: number;
  order: number;
}

interface CourseBuilderProps {
  course: Course | null;
  onSave: (courseData: Partial<Course>) => void;
  onDelete?: () => void;
  onCancel: () => void;
}

export default function CourseBuilder({ course, onSave, onDelete, onCancel }: CourseBuilderProps) {
  const [formData, setFormData] = useState<Course>({
    title: '',
    category: '',
    instructor: '',
    description: '',
    modules: [],
    status: 'draft',
    duration: '',
    difficulty: 'beginner',
    tags: [],
    thumbnail: ''
  });
  
  const [activeSection, setActiveSection] = useState<'basic' | 'modules' | 'settings'>('basic');
  const [newTag, setNewTag] = useState('');
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  useEffect(() => {
    if (course) {
      setFormData(course);
    } else {
      setFormData({
        title: '',
        category: '',
        instructor: '',
        description: '',
        modules: [],
        status: 'draft',
        duration: '',
        difficulty: 'beginner',
        tags: [],
        thumbnail: ''
      });
    }
  }, [course]);

  const handleInputChange = (field: keyof Course, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddModule = () => {
    const newModule: Module = {
      id: Date.now().toString(),
      title: 'New Module',
      type: 'video',
      content: '',
      duration: 0,
      order: formData.modules.length + 1
    };
    
    setFormData(prev => ({
      ...prev,
      modules: [...prev.modules, newModule]
    }));
  };

  const handleUpdateModule = (moduleId: string, updates: Partial<Module>) => {
    setFormData(prev => ({
      ...prev,
      modules: prev.modules.map(module => 
        module.id === moduleId ? { ...module, ...updates } : module
      )
    }));
  };

  const handleDeleteModule = (moduleId: string) => {
    setFormData(prev => ({
      ...prev,
      modules: prev.modules.filter(module => module.id !== moduleId)
    }));
  };

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags?.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...(prev.tags || []), newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags?.filter(tag => tag !== tagToRemove) || []
    }));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Create a preview URL for the image
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData(prev => ({
          ...prev,
          thumbnail: e.target?.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setFormData(prev => ({
      ...prev,
      thumbnail: ''
    }));
  };

  const handleSave = () => {
    onSave(formData);
  };

  const getModuleIcon = (type: string) => {
    switch (type) {
      case 'video': return '🎥';
      case 'text': return '📄';
      case 'quiz': return '❓';
      case 'assignment': return '📝';
      case 'interactive': return '🎮';
      default: return '📄';
    }
  };

  return (
    <div className="course-section">
      <div className="course-header">
        <div>
          <h2>{course ? 'Edit Course' : 'Create New Course'}</h2>
          <p>Build engaging educational content for your students</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            className="course-btn course-btn-secondary"
            onClick={() => setIsPreviewMode(!isPreviewMode)}
          >
            {isPreviewMode ? '✏️ Edit' : '👁️ Preview'}
          </button>
          {course && onDelete && (
            <button 
              className="course-btn course-btn-danger" 
              onClick={onDelete}
            >
              🗑️ Delete Course
            </button>
          )}
          <button className="course-btn course-btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button className="course-btn course-btn-primary" onClick={handleSave}>
            {course ? 'Update Course' : 'Create Course'}
          </button>
        </div>
      </div>

      {!isPreviewMode ? (
        <>
          <div className="course-nav">
            <button 
              className={activeSection === 'basic' ? 'course-nav-item-active' : 'course-nav-item'}
              onClick={() => setActiveSection('basic')}
            >
              📋 Basic Info
            </button>
            <button 
              className={activeSection === 'modules' ? 'course-nav-item-active' : 'course-nav-item'}
              onClick={() => setActiveSection('modules')}
            >
              📚 Modules ({formData.modules.length})
            </button>
            <button 
              className={activeSection === 'settings' ? 'course-nav-item-active' : 'course-nav-item'}
              onClick={() => setActiveSection('settings')}
            >
              ⚙️ Settings
            </button>
          </div>

          <div className="course-content">
            {activeSection === 'basic' && (
              <div className="course-form">
                <div className="course-form-grid">
                  <div className="course-form-group">
                    <label className="course-form-label">Course Title *</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      placeholder="Enter course title"
                      className="course-form-input"
                    />
                  </div>

                  <div className="course-form-group">
                    <label className="course-form-label">Category *</label>
                    <select
                      value={formData.category}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                      className="course-form-select"
                    >
                      <option value="">Select category</option>
                      <option value="Science">Science</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="Technology">Technology</option>
                      <option value="Arts">Arts</option>
                      <option value="Languages">Languages</option>
                      <option value="Business">Business</option>
                    </select>
                  </div>

                  <div className="course-form-group">
                    <label className="course-form-label">Instructor *</label>
                    <input
                      type="text"
                      value={formData.instructor}
                      onChange={(e) => handleInputChange('instructor', e.target.value)}
                      placeholder="Instructor name"
                      className="course-form-input"
                    />
                  </div>

                  <div className="course-form-group">
                    <label className="course-form-label">Duration</label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => handleInputChange('duration', e.target.value)}
                      placeholder="e.g., 8 weeks, 40 hours"
                      className="course-form-input"
                    />
                  </div>
                </div>

                <div className="course-form-group">
                  <label className="course-form-label">Description *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Describe what students will learn in this course"
                    className="course-form-textarea"
                    rows={4}
                  />
                </div>

                <div className="course-form-group">
                  <label className="course-form-label">Tags</label>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      placeholder="Add a tag"
                      className="course-form-input"
                      onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                    />
                    <button type="button" onClick={handleAddTag} className="course-btn course-btn-primary course-btn-sm">
                      Add
                    </button>
                  </div>
                  <div className="course-tags">
                    {formData.tags?.map((tag, index) => (
                      <span key={index} className="course-tag">
                        {tag}
                        <button className="course-tag-remove" onClick={() => handleRemoveTag(tag)}>×</button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="course-form-group">
                  <label className="course-form-label">Course Thumbnail</label>
                  <div className="course-image-upload">
                    {formData.thumbnail ? (
                      <div className="course-image-preview">
                        <img 
                          src={formData.thumbnail} 
                          alt="Course thumbnail" 
                        />
                        <div className="course-image-actions">
                          <button 
                            type="button" 
                            onClick={handleRemoveImage}
                            className="course-btn course-btn-danger course-btn-sm course-btn-image-action"
                          >
                            🗑️ Remove
                          </button>
                          <label className="course-btn course-btn-secondary course-btn-sm course-btn-image-action">
                            📷 Change
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              style={{ display: 'none' }}
                            />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <label style={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        gap: '0.5rem',
                        cursor: 'pointer',
                        padding: '3rem 2rem',
                        width: '100%'
                      }}>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          style={{ display: 'none' }}
                        />
                        <div className="course-upload-icon">📷</div>
                        <h4 className="course-upload-title">Upload Course Thumbnail</h4>
                        <p className="course-upload-description">Drag and drop an image here, or click to browse</p>
                        <span className="course-upload-hint">
                          Recommended: 1200x600px, JPG or PNG
                        </span>
                      </label>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'modules' && (
              <div className="course-form">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h3 style={{ margin: 0, color: '#1f2937' }}>Course Modules</h3>
                  <button className="course-btn course-btn-primary" onClick={handleAddModule}>
                    + Add Module
                  </button>
                </div>

                {formData.modules.length === 0 ? (
                  <div className="course-empty">
                    <div className="course-empty-icon">📚</div>
                    <h4 className="course-empty-title">No modules yet</h4>
                    <p className="course-empty-description">Add your first module to start building your course</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {formData.modules.map((module, index) => (
                      <div key={module.id} className="course-card">
                        <div className="course-card-header">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <span style={{ fontSize: '1.25rem' }}>
                              {getModuleIcon(module.type)}
                            </span>
                            <span style={{ fontWeight: 600, color: '#374151' }}>
                              Module {index + 1}
                            </span>
                          </div>
                          <button 
                            className="course-btn course-btn-danger course-btn-sm"
                            onClick={() => handleDeleteModule(module.id)}
                          >
                            🗑️
                          </button>
                        </div>

                        <div className="course-card-content">
                          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <input
                              type="text"
                              value={module.title}
                              onChange={(e) => handleUpdateModule(module.id, { title: e.target.value })}
                              placeholder="Module title"
                              className="course-form-input"
                            />
                            <select
                              value={module.type}
                              onChange={(e) => handleUpdateModule(module.id, { type: e.target.value as any })}
                              className="course-form-select"
                            >
                              <option value="video">Video</option>
                              <option value="text">Text/Reading</option>
                              <option value="quiz">Quiz</option>
                              <option value="assignment">Assignment</option>
                              <option value="interactive">Interactive</option>
                            </select>
                          </div>
                          
                          <textarea
                            value={module.content}
                            onChange={(e) => handleUpdateModule(module.id, { content: e.target.value })}
                            placeholder="Module content or description"
                            className="course-form-textarea"
                            rows={3}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeSection === 'settings' && (
              <div className="course-form">
                <div className="course-form-grid">
                  <div className="course-form-group">
                    <label className="course-form-label">Course Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => handleInputChange('status', e.target.value)}
                      className="course-form-select"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  <div className="course-form-group">
                    <label className="course-form-label">Difficulty Level</label>
                    <select
                      value={formData.difficulty}
                      onChange={(e) => handleInputChange('difficulty', e.target.value)}
                      className="course-form-select"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div style={{ 
                  background: '#f8fafc', 
                  border: '1px solid #e2e8f0', 
                  borderRadius: '8px', 
                  padding: '1.5rem',
                  marginTop: '1.5rem'
                }}>
                  <h4 style={{ margin: '0 0 1rem 0', color: '#374151' }}>Publishing Guidelines</h4>
                  <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#6b7280', fontSize: '0.875rem' }}>
                    <li>Ensure all required fields are completed</li>
                    <li>Add at least one module before publishing</li>
                    <li>Review content for accuracy and completeness</li>
                    <li>Published courses will be visible to students</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="course-section">
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>Course Preview</h3>
            <p style={{ margin: 0, color: '#6b7280' }}>This is how your course will appear to students</p>
          </div>
          
          <div className="course-card">
            {formData.thumbnail && (
              <div className="course-image-preview" style={{ marginBottom: '1.5rem' }}>
                <img 
                  src={formData.thumbnail} 
                  alt={formData.title || 'Course thumbnail'} 
                />
              </div>
            )}
            <h2 className="course-title">{formData.title || 'Untitled Course'}</h2>
            <div className="course-meta">
              <span className="course-meta-item">👨‍🏫 {formData.instructor || 'No instructor'}</span>
              <span className="course-meta-item">📂 {formData.category || 'No category'}</span>
              {formData.difficulty && <span className="course-meta-item">📊 {formData.difficulty}</span>}
              {formData.duration && <span className="course-meta-item">⏱️ {formData.duration}</span>}
            </div>
            <p className="course-description">{formData.description || 'No description provided'}</p>
            
            {formData.modules.length > 0 && (
              <div style={{ marginTop: '1.5rem' }}>
                <h4 style={{ margin: '0 0 1rem 0', color: '#374151' }}>Course Content ({formData.modules.length} modules)</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {formData.modules.map((module, index) => (
                    <div key={module.id} style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.75rem',
                      padding: '0.75rem',
                      background: '#f8fafc',
                      borderRadius: '6px',
                      border: '1px solid #e2e8f0'
                    }}>
                      <span style={{ fontSize: '1rem' }}>
                        {getModuleIcon(module.type)}
                      </span>
                      <span style={{ color: '#374151', fontSize: '0.875rem' }}>Module {index + 1}: {module.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}