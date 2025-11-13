import React, { useState, useCallback } from 'react';
import { Users, Trophy, MessageCircle, Heart, Share2, Plus, Search, Filter, Crown, Star, Target, Zap, MapPin, Clock, Flame, Award, ChevronRight, Send, ThumbsUp, MessageSquare, Smile, X } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAuth } from '../contexts/AuthContext';

const Social = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('feed');
  const [showPostModal, setShowPostModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedChatUser, setSelectedChatUser] = useState(null);
  const [chatMessage, setChatMessage] = useState('');
  const [expandedComments, setExpandedComments] = useState({});
  const [showReactions, setShowReactions] = useState({});
  
  // Estado para el nuevo post
  const [newPost, setNewPost] = useState({
    content: '',
    activityType: 'running',
    privacy: 'public'
  });

  // Estado para comentarios
  const [commentInputs, setCommentInputs] = useState({});

  // Reacciones disponibles
  const reactions = ['👍', '❤️', '😄', '🔥', '💪', '🎉'];

  // Datos de usuarios y rankings
  const leaderboard = [
    {
      id: 1,
      name: 'María González',
      avatar: '👩‍🏃‍♀️',
      points: 2450,
      rank: 1,
      weeklyDistance: 45.2,
      weeklyCalories: 3200,
      achievements: 8,
      streak: 15,
      level: 'Pro',
      color: 'bg-yellow-500',
      isOnline: true
    },
    {
      id: 2,
      name: 'Carlos Ruiz',
      avatar: '👨‍🚴‍♂️',
      points: 2380,
      rank: 2,
      weeklyDistance: 42.8,
      weeklyCalories: 2950,
      achievements: 7,
      streak: 12,
      level: 'Pro',
      color: 'bg-gray-400',
      isOnline: true
    },
    {
      id: 3,
      name: 'Ana Martínez',
      avatar: '👩‍🏊‍♀️',
      points: 2210,
      rank: 3,
      weeklyDistance: 38.5,
      weeklyCalories: 2800,
      achievements: 6,
      streak: 8,
      level: 'Avanzado',
      color: 'bg-orange-500',
      isOnline: false
    },
    {
      id: 4,
      name: 'Luis Fernández',
      avatar: '👨‍💪',
      points: 1980,
      rank: 4,
      weeklyDistance: 35.2,
      weeklyCalories: 2650,
      achievements: 5,
      streak: 6,
      level: 'Avanzado',
      color: 'bg-orange-500',
      isOnline: true
    },
    {
      id: 5,
      name: 'Sofia López',
      avatar: '👩‍🏃‍♀️',
      points: 1850,
      rank: 5,
      weeklyDistance: 32.1,
      weeklyCalories: 2400,
      achievements: 4,
      streak: 4,
      level: 'Intermedio',
      color: 'bg-blue-500',
      isOnline: false
    }
  ];

  // Estado para el feed con funcionalidad real
  const [socialFeed, setSocialFeed] = useState([
    {
      id: 1,
      user: {
        name: 'María González',
        avatar: '👩‍🏃‍♀️',
        level: 'Pro'
      },
      content: '¡Acabo de completar mi primer maratón! 🏃‍♀️ 42.2 km en 3:45:30. Fue una experiencia increíble, gracias a todos por el apoyo durante estos meses de entrenamiento.',
      type: 'achievement',
      timestamp: '2 horas',
      likes: 24,
      comments: 8,
      shares: 3,
      userReactions: {},
      commentsList: [
        { id: 1, user: 'Carlos Ruiz', avatar: '👨‍🚴‍♂️', text: '¡Felicitaciones María! 🎉', timestamp: '1 hora' },
        { id: 2, user: 'Ana Martínez', avatar: '👩‍🏊‍♀️', text: 'Increíble logro! 💪', timestamp: '1 hora' }
      ],
      activity: {
        distance: '42.2 km',
        time: '3:45:30',
        pace: '5:20 /km',
        calories: 2850
      }
    },
    {
      id: 2,
      user: {
        name: 'Carlos Ruiz',
        avatar: '👨‍🚴‍♂️',
        level: 'Pro'
      },
      content: 'Ruta ciclística por la montaña este fin de semana. 85 km con 1,200m de desnivel. Las vistas eran espectaculares! 🚴‍♂️⛰️',
      type: 'activity',
      timestamp: '5 horas',
      likes: 18,
      comments: 5,
      shares: 2,
      userReactions: {},
      commentsList: [
        { id: 1, user: 'María González', avatar: '👩‍🏃‍♀️', text: 'Qué ruta más bonita!', timestamp: '4 horas' }
      ],
      activity: {
        distance: '85 km',
        time: '4:15:20',
        elevation: '1,200m',
        calories: 3200
      }
    },
    {
      id: 3,
      user: {
        name: 'Ana Martínez',
        avatar: '👩‍🏊‍♀️',
        level: 'Avanzado'
      },
      content: 'Sesión de natación técnica esta mañana. Trabajando en la respiración bilateral y la rotación del cuerpo. 💪🏊‍♀️',
      type: 'training',
      timestamp: '8 horas',
      likes: 12,
      comments: 3,
      shares: 1,
      userReactions: {},
      commentsList: [],
      activity: {
        distance: '3.5 km',
        time: '1:25:00',
        pace: '2:25 /100m',
        calories: 450
      }
    },
    {
      id: 4,
      user: {
        name: 'Luis Fernández',
        avatar: '👨‍💪',
        level: 'Avanzado'
      },
      content: 'Nuevo PR en press banca! 120 kg x 3 repeticiones. El trabajo de fuerza está dando sus frutos 💪',
      type: 'achievement',
      timestamp: '1 día',
      likes: 15,
      comments: 6,
      shares: 2,
      userReactions: {},
      commentsList: [
        { id: 1, user: 'Sofia López', avatar: '👩‍🏃‍♀️', text: '¡Fuerza! 🔥', timestamp: '1 día' }
      ],
      activity: {
        exercise: 'Press Banca',
        weight: '120 kg',
        reps: '3',
        calories: 180
      }
    }
  ]);

  // Mensajes de chat (simulado)
  const [chatMessages, setChatMessages] = useState({
    1: [
      { id: 1, sender: 'María González', text: '¡Hola! ¿Cómo va tu entrenamiento?', timestamp: '10:30', isOwn: false },
      { id: 2, sender: user?.username || 'Tú', text: 'Muy bien, gracias! Acabo de terminar mi sesión.', timestamp: '10:32', isOwn: true }
    ],
    2: [
      { id: 1, sender: 'Carlos Ruiz', text: '¿Quieres entrenar juntos mañana?', timestamp: '09:15', isOwn: false }
    ]
  });

  const challenges = [
    {
      id: 1,
      title: 'Desafío 30 Días',
      description: 'Entrena 30 días seguidos',
      participants: 156,
      prize: '500 puntos',
      endDate: '2025-11-30',
      progress: 75,
      color: 'bg-blue-500'
    },
    {
      id: 2,
      title: 'Maratón Virtual',
      description: 'Completa 42.2 km en una semana',
      participants: 89,
      prize: '1000 puntos',
      endDate: '2025-11-25',
      progress: 60,
      color: 'bg-green-500'
    },
    {
      id: 3,
      title: 'Quema de Calorías',
      description: 'Quema 10,000 calorías en 7 días',
      participants: 203,
      prize: '750 puntos',
      endDate: '2025-11-28',
      progress: 45,
      color: 'bg-orange-500'
    }
  ];

  const stats = [
    { label: 'Amigos', value: '127', icon: Users, color: 'bg-blue-500', change: '+5 esta semana' },
    { label: 'Puntos Totales', value: '1,850', icon: Trophy, color: 'bg-yellow-500', change: '+150 esta semana' },
    { label: 'Rango', value: '#15', icon: Crown, color: 'bg-purple-500', change: '+3 posiciones' },
    { label: 'Racha Actual', value: '12 días', icon: Zap, color: 'bg-green-500', change: 'Nueva racha!' },
  ];

  const weeklyData = [
    { day: 'Lun', distance: 8.5, calories: 650, points: 85 },
    { day: 'Mar', distance: 12.2, calories: 920, points: 120 },
    { day: 'Mié', distance: 0, calories: 0, points: 0 },
    { day: 'Jue', distance: 15.8, calories: 1180, points: 150 },
    { day: 'Vie', distance: 6.2, calories: 480, points: 60 },
    { day: 'Sáb', distance: 22.5, calories: 1680, points: 200 },
    { day: 'Dom', distance: 18.3, calories: 1370, points: 180 },
  ];

  // Funciones para manejar posts
  const handlePublishPost = () => {
    if (!newPost.content.trim()) return;

    const currentUser = {
      name: user?.username || 'Usuario',
      avatar: '👤',
      level: 'Intermedio'
    };

    const newPostData = {
      id: Date.now(),
      user: currentUser,
      content: newPost.content,
      type: newPost.activityType,
      timestamp: 'Ahora',
      likes: 0,
      comments: 0,
      shares: 0,
      userReactions: {},
      commentsList: [],
      activity: newPost.activityType !== 'other' ? {
        type: newPost.activityType
      } : null
    };

    setSocialFeed([newPostData, ...socialFeed]);
    setNewPost({ content: '', activityType: 'running', privacy: 'public' });
    setShowPostModal(false);
  };

  // Funciones para manejar comentarios
  const handleAddComment = useCallback((postId, commentText) => {
    if (!commentText.trim()) return;

    setSocialFeed(prevFeed => prevFeed.map(post => {
      if (post.id === postId) {
        const comment = {
          id: Date.now(),
          user: user?.username || 'Usuario',
          avatar: '👤',
          text: commentText,
          timestamp: 'Ahora'
        };
        return {
          ...post,
          commentsList: [...post.commentsList, comment],
          comments: post.comments + 1
        };
      }
      return post;
    }));

    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
  }, [user]);

  // Funciones para manejar reacciones
  const handleReaction = (postId, reaction) => {
    const currentUser = user?.username || 'Usuario';
    
    setSocialFeed(socialFeed.map(post => {
      if (post.id === postId) {
        const userReactions = { ...post.userReactions };
        
        // Si el usuario ya reaccionó con esta reacción, la quita
        if (userReactions[currentUser] === reaction) {
          delete userReactions[currentUser];
          return {
            ...post,
            userReactions,
            likes: Math.max(0, post.likes - 1)
          };
        } else {
          // Si tenía otra reacción, la reemplaza
          const hadReaction = userReactions[currentUser];
          userReactions[currentUser] = reaction;
          return {
            ...post,
            userReactions,
            likes: hadReaction ? post.likes : post.likes + 1
          };
        }
      }
      return post;
    }));
    
    setShowReactions({ ...showReactions, [postId]: false });
  };

  // Funciones para manejar chat
  const handleSendChatMessage = (userId) => {
    if (!chatMessage.trim()) return;

    const message = {
      id: Date.now(),
      sender: user?.username || 'Tú',
      text: chatMessage,
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      isOwn: true
    };

    setChatMessages({
      ...chatMessages,
      [userId]: [...(chatMessages[userId] || []), message]
    });

    setChatMessage('');
  };

  const TabButton = ({ id, label, active, onClick, count }) => (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
        active ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
      }`}
    >
      {label}
      {count !== undefined && (
        <span className={`px-2 py-1 rounded-full text-xs ${
          active ? 'bg-blue-500' : 'bg-gray-700'
        }`}>
          {count}
        </span>
      )}
    </button>
  );

  const UserCard = ({ user: userData, showRank = true, onChatClick }) => (
    <div 
      className="bg-gray-900 rounded-xl p-6 border border-gray-800 hover:border-gray-700 transition-colors cursor-pointer"
    >
      <div className="flex items-center gap-4 mb-4">
        <div className="relative">
          <div className="text-3xl">{userData.avatar}</div>
          {userData.isOnline && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900"></div>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-lg">{userData.name}</h4>
            {showRank && (
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${userData.color}`}>
                #{userData.rank}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-400">{userData.level}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold">{userData.points.toLocaleString()}</p>
          <p className="text-xs text-gray-400">puntos</p>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-3 text-sm mb-4 pb-4 border-b border-gray-800">
        <div className="text-center">
          <p className="text-gray-400 mb-1">Distancia</p>
          <p className="font-semibold text-base">{userData.weeklyDistance} km</p>
        </div>
        <div className="text-center">
          <p className="text-gray-400 mb-1">Calorías</p>
          <p className="font-semibold text-base">{userData.weeklyCalories}</p>
        </div>
        <div className="text-center">
          <p className="text-gray-400 mb-1">Racha</p>
          <p className="font-semibold text-base">{userData.streak} días</p>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setSelectedUser(userData);
            setShowProfileModal(true);
          }}
          className="flex-1 bg-gray-800 hover:bg-gray-700 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          Ver Perfil
        </button>
        {onChatClick && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onChatClick(userData);
            }}
            className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            Chatear
          </button>
        )}
      </div>
    </div>
  );

  const PostCard = ({ post }) => {
    const currentUser = user?.username || 'Usuario';
    const userReaction = post.userReactions[currentUser];
    const isLiked = userReaction === '❤️' || userReaction === '👍';
    
    return (
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div className="flex items-center gap-4 mb-5">
          <div className="text-3xl">{post.user.avatar}</div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-semibold text-lg">{post.user.name}</h4>
              <span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-400">
                {post.user.level}
              </span>
            </div>
            <p className="text-sm text-gray-400">{post.timestamp}</p>
          </div>
        </div>

        <p className="text-gray-100 mb-5 text-base leading-relaxed">{post.content}</p>

        {post.activity && (
          <div className="bg-gray-800 rounded-lg p-5 mb-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 text-sm">
              {Object.entries(post.activity).map(([key, value]) => (
                <div key={key} className="text-center">
                  <p className="text-gray-400 capitalize mb-1">{key}</p>
                  <p className="font-semibold text-base">{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reacciones del usuario */}
        {Object.keys(post.userReactions).length > 0 && (
          <div className="flex gap-3 mb-5 flex-wrap pb-4 border-b border-gray-800">
            {Object.entries(post.userReactions).map(([userName, reaction]) => (
              <span key={userName} className="text-sm text-gray-400">
                {reaction} {userName === currentUser ? 'Tú' : userName}
              </span>
            ))}
          </div>
        )}

        {/* Comentarios */}
        {expandedComments[post.id] && post.commentsList.length > 0 && (
          <div className="mb-5 space-y-4 border-t border-gray-800 pt-5">
            {post.commentsList.map(comment => (
              <div key={comment.id} className="flex gap-3">
                <div className="text-xl">{comment.avatar}</div>
                <div className="flex-1">
                  <div className="bg-gray-800 rounded-lg p-4">
                    <p className="font-semibold text-sm mb-2">{comment.user}</p>
                    <p className="text-gray-300 text-sm">{comment.text}</p>
                  </div>
                  <p className="text-xs text-gray-500 mt-2 ml-1">{comment.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Input de comentario */}
        {expandedComments[post.id] && (
          <div className="mb-4 flex gap-2 border-t border-gray-800 pt-4">
            <input
              type="text"
              value={commentInputs[post.id] || ''}
              onChange={(e) => {
                setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }));
              }}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleAddComment(post.id, commentInputs[post.id] || '');
                }
              }}
              placeholder="Escribe un comentario..."
              className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
            />
            <button
              onClick={() => handleAddComment(post.id, commentInputs[post.id] || '')}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2.5 rounded-lg transition-colors flex items-center justify-center"
            >
              <Send size={18} />
            </button>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-gray-800">
          <div className="flex items-center gap-6">
            <div className="relative">
              <button
                onClick={() => handleReaction(post.id, '❤️')}
                className={`flex items-center gap-2 transition-colors px-2 py-1 rounded-lg hover:bg-gray-800 ${
                  userReaction === '❤️' ? 'text-red-400' : 'text-gray-400 hover:text-red-400'
                }`}
              >
                <Heart size={20} fill={userReaction === '❤️' ? 'currentColor' : 'none'} />
                <span className="font-medium">{post.likes}</span>
              </button>
              
              {/* Selector de reacciones */}
              {showReactions[post.id] && (
                <div className="absolute bottom-full left-0 mb-2 bg-gray-800 rounded-lg p-3 flex gap-3 border border-gray-700 shadow-lg z-10">
                  {reactions.map(reaction => (
                    <button
                      key={reaction}
                      onClick={() => handleReaction(post.id, reaction)}
                      className="text-2xl hover:scale-125 transition-transform"
                    >
                      {reaction}
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <button
              onClick={() => setExpandedComments(prev => ({
                ...prev,
                [post.id]: !prev[post.id]
              }))}
              className="flex items-center gap-2 text-gray-400 hover:text-blue-400 transition-colors px-2 py-1 rounded-lg hover:bg-gray-800"
            >
              <MessageSquare size={20} />
              <span className="font-medium">{post.comments}</span>
            </button>
            
            <button
              onClick={() => setShowReactions(prev => ({
                ...prev,
                [post.id]: !prev[post.id]
              }))}
              className="flex items-center gap-2 text-gray-400 hover:text-yellow-400 transition-colors px-2 py-1 rounded-lg hover:bg-gray-800"
            >
              <Smile size={20} />
            </button>
            
            <button className="flex items-center gap-2 text-gray-400 hover:text-green-400 transition-colors px-2 py-1 rounded-lg hover:bg-gray-800">
              <Share2 size={20} />
              <span className="font-medium">{post.shares}</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Social</h1>
            <p className="text-gray-400 mt-1">Conecta con la comunidad deportiva</p>
          </div>
          <button 
            onClick={() => setShowPostModal(true)}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus size={20} />
            Compartir
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {stats.map((stat, idx) => (
            <div key={idx} className="bg-gray-900 rounded-xl p-6 border border-gray-800 hover:border-gray-700 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <stat.icon size={24} className="text-white" />
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
              <p className="text-3xl font-bold mb-2">{stat.value}</p>
              <p className="text-green-400 text-sm">{stat.change}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
          <div className="flex gap-2">
            <TabButton 
              id="feed" 
              label="Feed" 
              active={activeTab === 'feed'} 
              onClick={() => setActiveTab('feed')}
            />
            <TabButton 
              id="ranking" 
              label="Ranking" 
              active={activeTab === 'ranking'} 
              onClick={() => setActiveTab('ranking')}
            />
            <TabButton 
              id="challenges" 
              label="Desafíos" 
              active={activeTab === 'challenges'} 
              onClick={() => setActiveTab('challenges')}
            />
            <TabButton 
              id="friends" 
              label="Amigos" 
              active={activeTab === 'friends'} 
              onClick={() => setActiveTab('friends')}
            />
          </div>
        </div>

        {/* Feed Tab */}
        {activeTab === 'feed' && (
          <div className="space-y-8">
            {socialFeed.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}

        {/* Ranking Tab */}
        {activeTab === 'ranking' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                <h3 className="text-xl font-bold mb-6">Top 5 Atletas</h3>
                <div className="space-y-4">
                  {leaderboard.slice(0, 5).map(user => (
                    <UserCard key={user.id} user={user} />
                  ))}
                </div>
              </div>

              <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                <h3 className="text-xl font-bold mb-6">Tu Actividad Semanal</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="day" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Legend />
                    <Bar dataKey="distance" fill="#3b82f6" name="Distancia (km)" />
                    <Bar dataKey="calories" fill="#f59e0b" name="Calorías" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {/* Challenges Tab */}
        {activeTab === 'challenges' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {challenges.map(challenge => (
              <div key={challenge.id} className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`${challenge.color} p-3 rounded-lg`}>
                      <Trophy size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{challenge.title}</h3>
                      <p className="text-sm text-gray-400">{challenge.description}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-400">
                    {challenge.participants} participantes
                  </span>
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Progreso</span>
                    <span className="text-sm font-semibold">{challenge.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-3">
                    <div 
                      className="h-3 rounded-full bg-gradient-to-r from-blue-500 to-green-500"
                      style={{ width: `${challenge.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400">Premio</p>
                    <p className="font-semibold text-yellow-400">{challenge.prize}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Termina</p>
                    <p className="font-semibold">{challenge.endDate}</p>
                  </div>
                </div>

                <button className="w-full mt-4 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors font-semibold">
                  Unirse al Desafío
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Friends Tab con Chat */}
        {activeTab === 'friends' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Lista de Amigos */}
            {!selectedChatUser && (
              <div className="lg:col-span-3 transition-all">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {leaderboard.map(user => (
                    <UserCard 
                      key={user.id} 
                      user={user} 
                      showRank={false}
                      onChatClick={(userData) => setSelectedChatUser(userData)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Panel de Chat */}
            {selectedChatUser && (
              <div className="lg:col-span-3 bg-gray-900 rounded-xl border border-gray-800 flex flex-col h-[600px]">
                <div className="p-5 border-b border-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="text-3xl">{selectedChatUser.avatar}</div>
                      {selectedChatUser.isOnline && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900"></div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{selectedChatUser.name}</h3>
                      <p className="text-sm text-gray-400">
                        {selectedChatUser.isOnline ? 'En línea' : 'Desconectado'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedChatUser(null)}
                    className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-800 rounded-lg"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {(chatMessages[selectedChatUser.id] || []).map(message => (
                    <div
                      key={message.id}
                      className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[70%] rounded-lg p-4 ${
                        message.isOwn 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-800 text-gray-100'
                      }`}>
                        <p className="text-sm font-semibold mb-2">{message.sender}</p>
                        <p className="text-sm">{message.text}</p>
                        <p className="text-xs mt-2 opacity-70">{message.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-5 border-t border-gray-800 flex gap-3">
                  <input
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleSendChatMessage(selectedChatUser.id);
                      }
                    }}
                    placeholder="Escribe un mensaje..."
                    className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    onClick={() => handleSendChatMessage(selectedChatUser.id)}
                    className="bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded-lg transition-colors flex items-center justify-center"
                  >
                    <Send size={20} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Post Modal */}
      {showPostModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowPostModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-2xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800 flex items-center justify-between">
              <h3 className="text-2xl font-bold">Compartir Actividad</h3>
              <button
                onClick={() => setShowPostModal(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">¿Qué quieres compartir?</label>
                  <textarea 
                    value={newPost.content}
                    onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 h-32" 
                    placeholder="Comparte tu entrenamiento, logros o motivación..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Tipo de Actividad</label>
                    <select 
                      value={newPost.activityType}
                      onChange={(e) => setNewPost({ ...newPost, activityType: e.target.value })}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                    >
                      <option value="running">Carrera</option>
                      <option value="cycling">Ciclismo</option>
                      <option value="swimming">Natación</option>
                      <option value="strength">Fuerza</option>
                      <option value="other">Otro</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Privacidad</label>
                    <select 
                      value={newPost.privacy}
                      onChange={(e) => setNewPost({ ...newPost, privacy: e.target.value })}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2"
                    >
                      <option value="public">Público</option>
                      <option value="friends">Solo Amigos</option>
                      <option value="private">Privado</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={handlePublishPost}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg transition-colors font-semibold"
                >
                  Compartir
                </button>
                <button 
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors font-semibold"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Profile Modal */}
      {showProfileModal && selectedUser && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setShowProfileModal(false)}>
          <div className="bg-gray-900 rounded-xl max-w-2xl w-full border border-gray-800" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-4xl">{selectedUser.avatar}</div>
                <div>
                  <h3 className="text-2xl font-bold">{selectedUser.name}</h3>
                  <p className="text-gray-400">{selectedUser.level} • {selectedUser.points.toLocaleString()} puntos</p>
                </div>
              </div>
              <button
                onClick={() => setShowProfileModal(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gray-800 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold">{selectedUser.weeklyDistance} km</p>
                  <p className="text-sm text-gray-400">Esta semana</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold">{selectedUser.weeklyCalories}</p>
                  <p className="text-sm text-gray-400">Calorías</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold">{selectedUser.streak}</p>
                  <p className="text-sm text-gray-400">Días seguidos</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold">{selectedUser.achievements}</p>
                  <p className="text-sm text-gray-400">Logros</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg transition-colors font-semibold">
                  Seguir
                </button>
                <button 
                  onClick={() => {
                    setShowProfileModal(false);
                    setActiveTab('friends');
                    setSelectedChatUser(selectedUser);
                  }}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 px-4 py-3 rounded-lg transition-colors font-semibold"
                >
                  Enviar Mensaje
                </button>
                <button 
                  onClick={() => setShowProfileModal(false)}
                  className="px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors font-semibold"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Social;
