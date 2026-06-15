import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../api';
import { transformNotification, formatTime } from '../utils';
import '../styles.css';

function Notifications({ user, onRead }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await getNotifications(1, 50);
      setNotifications(res.data.notifications.map(transformNotification));
    } catch (error) {
      console.error('获取通知列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      try {
        await markNotificationRead(notification.id);
        setNotifications(notifications.map(n =>
          n.id === notification.id ? { ...n, isRead: true } : n
        ));
        if (onRead) onRead();
      } catch (error) {
        console.error('标记通知已读失败:', error);
      }
    }

    if (notification.type === 'message' && notification.fromUser) {
      navigate(`/messages/${notification.fromUser.id}`);
    } else if (notification.postId) {
      navigate(`/user/${notification.postUserId || user.id}`);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      if (onRead) onRead();
    } catch (error) {
      console.error('标记全部已读失败:', error);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'like':
        return '❤️';
      case 'comment':
        return '💬';
      case 'reply':
        return '↩️';
      case 'message':
        return '✉️';
      default:
        return '🔔';
    }
  };

  const getNotificationText = (notification) => {
    const nickname = notification.fromUser?.nickname || '有人';
    switch (notification.type) {
      case 'like':
        return `${nickname} 赞了你的动态`;
      case 'comment':
        return `${nickname} 评论了你的动态`;
      case 'reply':
        return `${nickname} 回复了你的评论`;
      case 'message':
        return `${nickname} 给你发了私信`;
      default:
        return notification.content || '新通知';
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="main-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: '#333' }}>通知</h2>
        {unreadCount > 0 && (
          <button
            className="btn btn-primary btn-sm"
            onClick={handleMarkAllRead}
          >
            全部标为已读
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#888' }}>
          <div style={{ fontSize: '48px', marginBottom: '20px' }}>🔔</div>
          <div>加载中...</div>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: '64px', marginBottom: '20px', opacity: 0.5 }}>🔔</div>
              <h3 style={{ marginBottom: '10px' }}>暂无通知</h3>
              <p>还没有任何通知，快去互动吧！</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${notification.isRead ? 'read' : 'unread'}`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="notification-icon">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="notification-content">
                  <div className="notification-header">
                    {notification.fromUser && (
                      <div className="notification-avatar">
                        {notification.fromUser.avatar ? (
                          <img src={notification.fromUser.avatar} alt="" />
                        ) : (
                          notification.fromUser.nickname?.charAt(0)
                        )}
                      </div>
                    )}
                    <div className="notification-text">
                      {getNotificationText(notification)}
                    </div>
                  </div>
                  {notification.postContent && (
                    <div className="notification-preview">
                      {notification.postContent.length > 50
                        ? notification.postContent.substring(0, 50) + '...'
                        : notification.postContent}
                    </div>
                  )}
                  {notification.type === 'message' && notification.content && (
                    <div className="notification-preview">
                      {notification.content.length > 50
                        ? notification.content.substring(0, 50) + '...'
                        : notification.content}
                    </div>
                  )}
                  <div className="notification-time">
                    {formatTime(notification.createdAt)}
                  </div>
                </div>
                {!notification.isRead && (
                  <div className="notification-dot"></div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default Notifications;
