import React, { createContext, useContext, useState, useEffect } from 'react';

const VideoAnalisisContext = createContext();

export const useVideoAnalisis = () => {
  const context = useContext(VideoAnalisisContext);
  if (!context) {
    throw new Error('useVideoAnalisis debe usarse dentro de VideoAnalisisProvider');
  }
  return context;
};

const loadVideosFromStorage = () => {
  const saved = localStorage.getItem('videoAnalisis');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading videos from storage:', e);
    }
  }
  return [];
};

export const VideoAnalisisProvider = ({ children }) => {
  const [videos, setVideos] = useState(loadVideosFromStorage);
  const [availableTags, setAvailableTags] = useState(() => {
    const saved = localStorage.getItem('videoTags');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error loading tags from storage:', e);
      }
    }
    return ['Partido', 'Entrenamiento', 'Individual', 'Equipo', 'Ofensivo', 'Defensivo', 'Transiciones', 'Set Pieces'];
  });

  useEffect(() => {
    localStorage.setItem('videoAnalisis', JSON.stringify(videos));
  }, [videos]);

  useEffect(() => {
    localStorage.setItem('videoTags', JSON.stringify(availableTags));
  }, [availableTags]);

  const addVideo = (videoData) => {
    const newVideo = {
      id: Date.now(),
      ...videoData,
      createdAt: new Date().toISOString(),
      tags: videoData.tags || [],
      analysisType: videoData.analysisType || 'técnico', // 'táctico' o 'técnico'
      analyzed: true,
    };
    setVideos(prev => [...prev, newVideo]);
    return newVideo;
  };

  const updateVideo = (videoId, updates) => {
    setVideos(prev => prev.map(video =>
      video.id === videoId ? { ...video, ...updates } : video
    ));
  };

  const deleteVideo = (videoId) => {
    setVideos(prev => prev.filter(video => video.id !== videoId));
  };

  const addTagToVideo = (videoId, tag) => {
    setVideos(prev => prev.map(video => {
      if (video.id === videoId) {
        const newTags = [...(video.tags || []), tag].filter((t, i, arr) => arr.indexOf(t) === i);
        if (!availableTags.includes(tag)) {
          setAvailableTags(prev => [...prev, tag]);
        }
        return { ...video, tags: newTags };
      }
      return video;
    }));
  };

  const removeTagFromVideo = (videoId, tag) => {
    setVideos(prev => prev.map(video => {
      if (video.id === videoId) {
        return { ...video, tags: (video.tags || []).filter(t => t !== tag) };
      }
      return video;
    }));
  };

  const addNewTag = (tag) => {
    if (!availableTags.includes(tag)) {
      setAvailableTags(prev => [...prev, tag]);
    }
  };

  const getVideosByAnalysisType = (type) => {
    return videos.filter(video => video.analysisType === type);
  };

  const getVideosByTag = (tag) => {
    return videos.filter(video => video.tags && video.tags.includes(tag));
  };

  const value = {
    videos,
    availableTags,
    addVideo,
    updateVideo,
    deleteVideo,
    addTagToVideo,
    removeTagFromVideo,
    addNewTag,
    getVideosByAnalysisType,
    getVideosByTag,
  };

  return (
    <VideoAnalisisContext.Provider value={value}>
      {children}
    </VideoAnalisisContext.Provider>
  );
};

