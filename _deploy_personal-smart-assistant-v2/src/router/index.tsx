import { createBrowserRouter } from 'react-router-dom';
import Layout from '../components/Layout';
import Home from '../pages/Home';
import LifeAssistant from '../pages/LifeAssistant';
import WorkAssistant from '../pages/WorkAssistant';
import LearningAssistant from '../pages/LearningAssistant';
import LanguagePractice from '../pages/LanguagePractice';
import ResourceLibrary from '../pages/ResourceLibrary';
import Profile from '../pages/Profile';
import Chat from '../pages/Chat';
import ChatHistory from '../pages/ChatHistory';
import SmartLibrary from '../pages/SmartLibrary';
import SmartLibraryDetail from '../pages/SmartLibraryDetail';
import AppIntegrations from '../pages/AppIntegrations';
import ShareReceiver from '../pages/ShareReceiver';
import CameraRecognizer from '../pages/CameraRecognizer';
import VoiceFullScreen from '../pages/VoiceFullScreen';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'life', element: <LifeAssistant /> },
      { path: 'work', element: <WorkAssistant /> },
      { path: 'study', element: <LearningAssistant /> },
      { path: 'language', element: <LanguagePractice /> },
      { path: 'library', element: <ResourceLibrary /> },
      { path: 'library/smart', element: <SmartLibrary /> },
      { path: 'library/file/:id', element: <SmartLibraryDetail /> },
      { path: 'profile', element: <Profile /> },
      { path: 'chat', element: <Chat /> },
      { path: 'chat/history', element: <ChatHistory /> },
      { path: 'integrations', element: <AppIntegrations /> },
      { path: 'share', element: <ShareReceiver /> },
    ],
  },
  // 独立全屏页面（不使用 Layout 包裹）
  { path: '/camera', element: <CameraRecognizer /> },
  { path: '/voice', element: <VoiceFullScreen /> },
  // Deep Link 处理路由
  { path: '/handle', element: <Layout /> },
]);
