import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Upload, Edit, Trash2, Plus, Eye, EyeOff, Target, Zap, Clock, X, Tag, Search, Filter, Video as VideoIcon, Layers, Map, Users, Trophy, Activity } from 'lucide-react';
import { useVideoAnalisis } from '../contexts/VideoAnalisisContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

const VideoAnalisis = () => {
  const { 
    videos, 
    availableTags, 
    addVideo, 
    updateVideo, 
    deleteVideo, 
    addTagToVideo, 
    removeTagFromVideo, 
    addNewTag,
    getVideosByAnalysisType 
  } = useVideoAnalisis();

  const [activeTab, setActiveTab] = useState('library');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [analysisType, setAnalysisType] = useState('técnico'); // 'táctico' o 'técnico'
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);
  const [selectedVideoForTagsId, setSelectedVideoForTagsId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState('');
  const [filterAnalysisType, setFilterAnalysisType] = useState('');

  // Estados para el reproductor de video
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  const videoRef = useRef(null);
  const progressRef = useRef(null);
  const fileInputRef = useRef(null);

  // Estados para el formulario de análisis
  const [newVideoData, setNewVideoData] = useState({
    title: '',
    description: '',
    file: null,
    analysisType: 'técnico',
    tags: [],
    tacticalData: {
      formation: '',
      possession: 50,
      shots: 0,
      passes: 0,
      keyMoments: [],
    },
    technicalData: {
      metrics: {},
      annotations: [],
    },
  });

  // Filtrar videos
  const filteredVideos = videos.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (video.description && video.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesTag = !filterTag || (video.tags && video.tags.includes(filterTag));
    const matchesAnalysisType = !filterAnalysisType || video.analysisType === filterAnalysisType;
    return matchesSearch && matchesTag && matchesAnalysisType;
  });

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (e) => {
    if (videoRef.current && progressRef.current) {
      const rect = progressRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const newTime = (clickX / rect.width) * duration;
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewVideoData(prev => ({ ...prev, file }));
    }
  };

  const handleUploadVideo = () => {
    if (!newVideoData.title.trim() || !newVideoData.file) {
      alert('Por favor, completa el título y selecciona un archivo de video');
      return;
    }

    // Crear URL del video (en producción, esto se subiría a un servidor)
    const videoUrl = URL.createObjectURL(newVideoData.file);

    const videoToAdd = {
      title: newVideoData.title,
      description: newVideoData.description,
      videoUrl,
      analysisType: newVideoData.analysisType,
      tags: newVideoData.tags,
      duration: '00:00', // Se calcularía del archivo real
      date: new Date().toISOString().split('T')[0],
      thumbnail: '🎥',
      tacticalData: newVideoData.analysisType === 'táctico' ? newVideoData.tacticalData : null,
      technicalData: newVideoData.analysisType === 'técnico' ? newVideoData.technicalData : null,
      analyzed: true,
    };

    addVideo(videoToAdd);
    setShowUploadModal(false);
    setNewVideoData({
      title: '',
      description: '',
      file: null,
      analysisType: 'técnico',
      tags: [],
      tacticalData: {
        formation: '',
        possession: 50,
        shots: 0,
        passes: 0,
        keyMoments: [],
      },
      technicalData: {
        metrics: {},
        annotations: [],
      },
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAnalyzeVideo = (video) => {
    // Crear una copia profunda del video para evitar mutaciones directas
    setSelectedVideo({
      ...video,
      tacticalData: video.tacticalData ? { ...video.tacticalData } : {
        formation: '',
        possession: 50,
        shots: 0,
        passes: 0,
        keyMoments: [],
      },
      technicalData: video.technicalData ? { ...video.technicalData } : {
        metrics: {},
        annotations: [],
      },
    });
    setAnalysisType(video.analysisType);
    setShowAnalysisModal(true);
    setActiveTab('analysis');
  };

  const handleSaveAnalysis = () => {
    if (selectedVideo) {
      updateVideo(selectedVideo.id, {
        ...selectedVideo,
        analyzed: true,
      });
      setShowAnalysisModal(false);
      alert('Análisis guardado correctamente');
    }
  };

  const handleAddTag = (videoId, tag) => {
    if (tag.trim()) {
      addTagToVideo(videoId, tag.trim());
      if (!availableTags.includes(tag.trim())) {
        addNewTag(tag.trim());
      }
    }
  };

  const handleRemoveTag = (videoId, tag) => {
    removeTagFromVideo(videoId, tag);
  };

  // Helper para renderizar el modal de etiquetas
  const renderTagModal = () => {
    if (!showTagModal || !selectedVideoForTagsId) return null;
    
    const currentVideo = videos.find(v => v.id === selectedVideoForTagsId);
    if (!currentVideo) return null;
    
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => {
        setShowTagModal(false);
        setSelectedVideoForTagsId(null);
      }}>
        <div className="bg-gray-900 rounded-xl max-w-md w-full border border-gray-800" onClick={e => e.stopPropagation()}>
          <div className="p-6 border-b border-gray-800 flex items-center justify-between">
            <h3 className="text-xl font-bold">Gestionar Etiquetas - {currentVideo.title}</h3>
            <button
              onClick={() => {
                setShowTagModal(false);
                setSelectedVideoForTagsId(null);
              }}
              className="text-gray-400 hover:text-white"
            >
              <X size={24} />
            </button>
          </div>
          <div className="p-6">
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Agregar Etiqueta</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="newTagInput"
                  placeholder="Nueva etiqueta..."
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      const input = e.target;
                      const tagValue = input.value.trim();
                      if (tagValue) {
                        handleAddTag(currentVideo.id, tagValue);
                        input.value = '';
                      }
                    }
                  }}
                />
                <button
                  onClick={() => {
                    const input = document.getElementById('newTagInput');
                    const tagValue = input.value.trim();
                    if (tagValue) {
                      handleAddTag(currentVideo.id, tagValue);
                      input.value = '';
                    }
                  }}
                  className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Etiquetas Disponibles</label>
              <div className="flex flex-wrap gap-2">
                {availableTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => {
                      if (currentVideo.tags && currentVideo.tags.includes(tag)) {
                        handleRemoveTag(currentVideo.id, tag);
                      } else {
                        handleAddTag(currentVideo.id, tag);
                      }
                    }}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      currentVideo.tags && currentVideo.tags.includes(tag)
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Etiquetas del Video</label>
              <div className="flex flex-wrap gap-2">
                {currentVideo.tags && currentVideo.tags.length > 0 ? (
                  currentVideo.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-blue-600 text-white text-sm flex items-center gap-2"
                    >
                      {tag}
                      <button
                        onClick={() => handleRemoveTag(currentVideo.id, tag)}
                        className="hover:text-red-300"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))
                ) : (
                  <p className="text-gray-400 text-sm">No hay etiquetas asignadas</p>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowTagModal(false);
                  setSelectedVideoForTagsId(null);
                }}
                className="px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors font-semibold"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const VideoCard = ({ video }) => (
    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 hover:border-blue-500 transition-colors">
      <div className="flex items-start gap-4 mb-3">
        <div className="text-4xl">{video.thumbnail || '🎥'}</div>
        <div className="flex-1">
          <h3 className="font-semibold text-lg mb-1">{video.title}</h3>
          <p className="text-sm text-gray-400 mb-2">{video.description || 'Sin descripción'}</p>
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span>{video.date}</span>
            <span>{video.duration}</span>
            <span className={`px-2 py-1 rounded-full text-xs ${
              video.analysisType === 'táctico' 
                ? 'bg-purple-500/20 text-purple-400' 
                : 'bg-blue-500/20 text-blue-400'
            }`}>
              {video.analysisType === 'táctico' ? 'Táctico' : 'Técnico'}
            </span>
          </div>
        </div>
      </div>

      {/* Tags */}
      {video.tags && video.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {video.tags.map((tag, idx) => (
            <span 
              key={idx}
              className="px-2 py-1 rounded-full bg-gray-800 text-gray-300 text-xs flex items-center gap-1"
            >
              <Tag size={12} />
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          onClick={() => handleAnalyzeVideo(video)}
          className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
        >
          <Eye size={16} />
          {video.analyzed ? 'Ver Análisis' : 'Analizar'}
        </button>
        <button
                    onClick={() => {
                      setSelectedVideoForTagsId(video.id);
                      setShowTagModal(true);
                    }}
          className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
        >
          <Tag size={16} />
          Etiquetas
        </button>
        <button
          onClick={() => deleteVideo(video.id)}
          className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );

  const TacticalAnalysisPanel = ({ video }) => {
    if (!video || video.analysisType !== 'táctico') return null;

    const tacticalData = video.tacticalData || {
      formation: '',
      possession: 50,
      shots: 0,
      passes: 0,
      keyMoments: [],
    };

    return (
      <div className="space-y-6">
        <div className="bg-gray-800 rounded-lg p-4">
          <h4 className="font-semibold mb-4">Datos Tácticos</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Formación</label>
              <input
                type="text"
                value={tacticalData.formation || ''}
                onChange={(e) => {
                  const updated = {
                    ...selectedVideo,
                    tacticalData: { ...tacticalData, formation: e.target.value }
                  };
                  setSelectedVideo(updated);
                }}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
                placeholder="Ej: 4-3-3"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Posesión (%)</label>
              <input
                type="number"
                value={tacticalData.possession || 50}
                onChange={(e) => {
                  const updated = {
                    ...selectedVideo,
                    tacticalData: { ...tacticalData, possession: parseInt(e.target.value) }
                  };
                  setSelectedVideo(updated);
                }}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
                min="0"
                max="100"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Tiros</label>
              <input
                type="number"
                value={tacticalData.shots || 0}
                onChange={(e) => {
                  const updated = {
                    ...selectedVideo,
                    tacticalData: { ...tacticalData, shots: parseInt(e.target.value) }
                  };
                  setSelectedVideo(updated);
                }}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Pases</label>
              <input
                type="number"
                value={tacticalData.passes || 0}
                onChange={(e) => {
                  const updated = {
                    ...selectedVideo,
                    tacticalData: { ...tacticalData, passes: parseInt(e.target.value) }
                  };
                  setSelectedVideo(updated);
                }}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
                min="0"
              />
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-4">
          <h4 className="font-semibold mb-4">Momentos Clave</h4>
          <div className="space-y-2">
            {(tacticalData.keyMoments || []).map((moment, idx) => (
              <div key={idx} className="bg-gray-700 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">{moment.time} - {moment.description}</span>
                  <button
                    onClick={() => {
                      const updated = {
                        ...selectedVideo,
                        tacticalData: {
                          ...tacticalData,
                          keyMoments: tacticalData.keyMoments.filter((_, i) => i !== idx)
                        }
                      };
                      setSelectedVideo(updated);
                    }}
                    className="text-red-400 hover:text-red-300"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => {
              const newMoment = {
                time: formatTime(currentTime),
                description: `Momento clave en ${formatTime(currentTime)}`,
                type: 'key'
              };
              const updated = {
                ...selectedVideo,
                tacticalData: {
                  ...tacticalData,
                  keyMoments: [...(tacticalData.keyMoments || []), newMoment]
                }
              };
              setSelectedVideo(updated);
            }}
            className="mt-3 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            <Plus size={16} />
            Agregar Momento Clave
          </button>
        </div>

        {/* Gráficos tácticos */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h4 className="font-semibold mb-4">Estadísticas Tácticas</h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={[
              { name: 'Posesión', value: tacticalData.possession || 50 },
              { name: 'Tiros', value: tacticalData.shots || 0 },
              { name: 'Pases', value: Math.min((tacticalData.passes || 0) / 10, 100) },
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} />
              <Bar dataKey="value" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const TechnicalAnalysisPanel = ({ video }) => {
    if (!video || video.analysisType !== 'técnico') return null;

    const technicalData = video.technicalData || {
      metrics: {},
      annotations: [],
    };

    return (
      <div className="space-y-6">
        <div className="bg-gray-800 rounded-lg p-4">
          <h4 className="font-semibold mb-4">Métricas Técnicas</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Velocidad (km/h)</label>
              <input
                type="number"
                value={technicalData.metrics?.speed || ''}
                onChange={(e) => {
                  const updated = {
                    ...selectedVideo,
                    technicalData: {
                      ...technicalData,
                      metrics: { ...technicalData.metrics, speed: parseFloat(e.target.value) }
                    }
                  };
                  setSelectedVideo(updated);
                }}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Fuerza</label>
              <input
                type="number"
                value={technicalData.metrics?.power || ''}
                onChange={(e) => {
                  const updated = {
                    ...selectedVideo,
                    technicalData: {
                      ...technicalData,
                      metrics: { ...technicalData.metrics, power: parseFloat(e.target.value) }
                    }
                  };
                  setSelectedVideo(updated);
                }}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Precisión (%)</label>
              <input
                type="number"
                value={technicalData.metrics?.accuracy || ''}
                onChange={(e) => {
                  const updated = {
                    ...selectedVideo,
                    technicalData: {
                      ...technicalData,
                      metrics: { ...technicalData.metrics, accuracy: parseFloat(e.target.value) }
                    }
                  };
                  setSelectedVideo(updated);
                }}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
                placeholder="0"
                min="0"
                max="100"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Eficiencia (%)</label>
              <input
                type="number"
                value={technicalData.metrics?.efficiency || ''}
                onChange={(e) => {
                  const updated = {
                    ...selectedVideo,
                    technicalData: {
                      ...technicalData,
                      metrics: { ...technicalData.metrics, efficiency: parseFloat(e.target.value) }
                    }
                  };
                  setSelectedVideo(updated);
                }}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white"
                placeholder="0"
                min="0"
                max="100"
              />
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-4">
          <h4 className="font-semibold mb-4">Anotaciones</h4>
          <div className="space-y-2">
            {(technicalData.annotations || []).map((annotation, idx) => (
              <div key={idx} className="bg-gray-700 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm text-gray-400">{annotation.time}</span>
                    <p className="text-sm">{annotation.note}</p>
                  </div>
                  <button
                    onClick={() => {
                      const updated = {
                        ...selectedVideo,
                        technicalData: {
                          ...technicalData,
                          annotations: technicalData.annotations.filter((_, i) => i !== idx)
                        }
                      };
                      setSelectedVideo(updated);
                    }}
                    className="text-red-400 hover:text-red-300"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => {
              const newAnnotation = {
                time: formatTime(currentTime),
                note: `Anotación en ${formatTime(currentTime)}`,
                type: 'comment'
              };
              const updated = {
                ...selectedVideo,
                technicalData: {
                  ...technicalData,
                  annotations: [...(technicalData.annotations || []), newAnnotation]
                }
              };
              setSelectedVideo(updated);
            }}
            className="mt-3 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            <Plus size={16} />
            Agregar Anotación
          </button>
        </div>

        {/* Gráficos técnicos */}
        {technicalData.metrics && Object.keys(technicalData.metrics).length > 0 && (
          <div className="bg-gray-800 rounded-lg p-4">
            <h4 className="font-semibold mb-4">Gráfico de Métricas</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={Object.entries(technicalData.metrics).map(([key, value]) => ({
                name: key,
                value: value
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }} />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Video Análisis</h1>
            <p className="text-gray-400 mt-1">Analiza videos con análisis táctico y técnico</p>
          </div>
          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Upload size={20} />
            Subir Video
          </button>
        </div>

        {/* Filtros y búsqueda */}
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Buscar videos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={filterAnalysisType}
                onChange={(e) => setFilterAnalysisType(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">Todos los tipos</option>
                <option value="táctico">Táctico</option>
                <option value="técnico">Técnico</option>
              </select>
              <select
                value={filterTag}
                onChange={(e) => setFilterTag(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">Todas las etiquetas</option>
                {availableTags.map(tag => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Biblioteca de Videos */}
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Biblioteca de Videos Analizados</h2>
            <span className="text-gray-400 text-sm">{filteredVideos.length} videos</span>
          </div>
          {filteredVideos.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <VideoIcon size={48} className="mx-auto mb-4 opacity-50" />
              <p>No hay videos en la biblioteca</p>
              <p className="text-sm mt-2">Sube tu primer video para comenzar</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredVideos.map(video => (
                <VideoCard key={video.id} video={video} />
              ))}
            </div>
          )}
        </div>

        {/* Modal de Subida de Video */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowUploadModal(false)}>
            <div className="bg-gray-900 rounded-xl max-w-2xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
              <div className="p-6 border-b border-gray-800 flex items-center justify-between">
                <h3 className="text-2xl font-bold">Subir Video</h3>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Título</label>
                    <input
                      type="text"
                      value={newVideoData.title}
                      onChange={(e) => setNewVideoData(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                      placeholder="Ej: Análisis de Partido vs Equipo X"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Descripción</label>
                    <textarea
                      value={newVideoData.description}
                      onChange={(e) => setNewVideoData(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 h-20"
                      placeholder="Describe el video..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Tipo de Análisis</label>
                    <select
                      value={newVideoData.analysisType}
                      onChange={(e) => setNewVideoData(prev => ({ ...prev, analysisType: e.target.value }))}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="técnico">Técnico</option>
                      <option value="táctico">Táctico</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Archivo de Video</label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/*"
                      onChange={handleFileChange}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Etiquetas (separadas por comas)</label>
                    <input
                      type="text"
                      value={newVideoData.tags.join(', ')}
                      onChange={(e) => {
                        const tags = e.target.value.split(',').map(t => t.trim()).filter(t => t);
                        setNewVideoData(prev => ({ ...prev, tags }));
                      }}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
                      placeholder="Ej: Partido, Ofensivo, Equipo"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={handleUploadVideo}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg transition-colors font-semibold"
                  >
                    Subir y Analizar
                  </button>
                  <button
                    onClick={() => setShowUploadModal(false)}
                    className="px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors font-semibold"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Análisis */}
        {showAnalysisModal && selectedVideo && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 rounded-xl max-w-6xl w-full border border-gray-800 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="p-6 border-b border-gray-800 flex items-center justify-between sticky top-0 bg-gray-900">
                <div>
                  <h3 className="text-2xl font-bold">{selectedVideo.title}</h3>
                  <p className="text-gray-400 text-sm">
                    Análisis {selectedVideo.analysisType === 'táctico' ? 'Táctico' : 'Técnico'}
                  </p>
                </div>
                <button
                  onClick={() => setShowAnalysisModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Reproductor de Video */}
                  <div className="lg:col-span-2">
                    <div className="bg-gray-800 rounded-lg p-4">
                      {selectedVideo.videoUrl ? (
                        <div className="relative">
                          <video
                            ref={videoRef}
                            src={selectedVideo.videoUrl}
                            className="w-full rounded-lg"
                            onTimeUpdate={() => setCurrentTime(videoRef.current?.currentTime || 0)}
                            onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
                            onPlay={() => setIsPlaying(true)}
                            onPause={() => setIsPlaying(false)}
                          />
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                            <div className="flex items-center gap-4">
                              <button onClick={handlePlayPause} className="text-white hover:text-blue-400">
                                {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                              </button>
                              <div className="flex-1">
                                <div
                                  ref={progressRef}
                                  className="w-full h-2 bg-gray-600 rounded-full cursor-pointer"
                                  onClick={handleSeek}
                                >
                                  <div
                                    className="h-2 bg-blue-500 rounded-full"
                                    style={{ width: `${(currentTime / duration) * 100}%` }}
                                  />
                                </div>
                              </div>
                              <span className="text-white text-sm">
                                {formatTime(currentTime)} / {formatTime(duration)}
                              </span>
                              <div className="flex items-center gap-2">
                                <button onClick={() => setIsMuted(!isMuted)} className="text-white hover:text-blue-400">
                                  {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                                </button>
                                <input
                                  type="range"
                                  min="0"
                                  max="1"
                                  step="0.1"
                                  value={volume}
                                  onChange={handleVolumeChange}
                                  className="w-20"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="aspect-video bg-gray-700 rounded-lg flex items-center justify-center">
                          <p className="text-gray-400">Video no disponible</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Panel de Análisis */}
                  <div className="lg:col-span-1">
                    {selectedVideo.analysisType === 'táctico' ? (
                      <TacticalAnalysisPanel video={selectedVideo} />
                    ) : (
                      <TechnicalAnalysisPanel video={selectedVideo} />
                    )}
                  </div>
                </div>
                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={handleSaveAnalysis}
                    className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg transition-colors font-semibold"
                  >
                    Guardar Análisis
                  </button>
                  <button
                    onClick={() => setShowAnalysisModal(false)}
                    className="px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors font-semibold"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Etiquetas */}
        {renderTagModal()}
      </div>
    </div>
  );
};

export default VideoAnalisis;
