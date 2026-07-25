import { useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

type CameraMode = 'photo' | 'scan';
type RecognitionState = 'idle' | 'capturing' | 'processing' | 'result';

/**
 * 拍照识别页面
 * 使用 Camera API (getUserMedia) 拍照，AI 识别内容
 */
export default function CameraRecognizer() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [mode, setMode] = useState<CameraMode>('photo');
  const [state, setState] = useState<RecognitionState>('idle');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');

  // 启动摄像头
  const startCamera = useCallback(async () => {
    try {
      setError('');
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setState('idle');
    } catch (err) {
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          setError(t('camera.permissionDenied', '请允许访问摄像头'));
        } else if (err.name === 'NotFoundError') {
          setError(t('camera.notFound', '未找到摄像头设备'));
        } else {
          setError(t('camera.error', '摄像头启动失败'));
        }
      }
    }
  }, [facingMode, t]);

  // 停止摄像头
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  // 拍照
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    setState('capturing');
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCapturedImage(dataUrl);
    stopCamera();

    // 模拟 AI 识别
    setState('processing');
    setTimeout(() => {
      setResult(t('camera.resultSample', '识别完成！这是拍摄的内容。AI 将分析图片中的文字、物体、场景等信息。'));
      setState('result');
    }, 1500);
  }, [stopCamera, t]);

  // 切换摄像头方向
  const toggleFacingMode = useCallback(() => {
    stopCamera();
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  }, [stopCamera]);

  // 重新拍照
  const retake = useCallback(() => {
    setCapturedImage(null);
    setResult('');
    setState('idle');
    startCamera();
  }, [startCamera]);

  // 发送到 AI 对话
  const sendToAI = useCallback(() => {
    if (capturedImage) {
      navigate(`/chat?mode=recognize&image=${encodeURIComponent(capturedImage.substring(0, 100))}...`);
    }
  }, [capturedImage, navigate]);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* 顶部工具栏 */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/50 backdrop-blur-md safe-top">
        <button
          onClick={() => { stopCamera(); navigate(-1); }}
          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* 模式切换 */}
        <div className="flex gap-2">
          <button
            onClick={() => setMode('photo')}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              mode === 'photo' ? 'bg-white text-black' : 'bg-white/20 text-white'
            }`}
          >
            {t('camera.photoMode', '识别')}
          </button>
          <button
            onClick={() => setMode('scan')}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              mode === 'scan' ? 'bg-white text-black' : 'bg-white/20 text-white'
            }`}
          >
            {t('camera.scanMode', '扫码')}
          </button>
        </div>

        <button
          onClick={toggleFacingMode}
          className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      {/* 相机画面 */}
      <div className="flex-1 relative overflow-hidden">
        {state !== 'result' && !error && (
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover"
            playsInline
            muted
            autoPlay
          />
        )}

        {/* 隐藏的 canvas（用于截图） */}
        <canvas ref={canvasRef} className="hidden" />

        {/* 拍摄的图片预览 */}
        {capturedImage && (
          <img src={capturedImage} alt="captured" className="absolute inset-0 w-full h-full object-contain" />
        )}

        {/* 扫码框 */}
        {mode === 'scan' && state === 'idle' && !capturedImage && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-64 h-64 border-2 border-white/50 relative">
              {/* 四角 */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-3 border-l-3 border-white rounded-tl-lg" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-3 border-r-3 border-white rounded-tr-lg" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-3 border-l-3 border-white rounded-bl-lg" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-3 border-r-3 border-white rounded-br-lg" />
              {/* 扫描线动画 */}
              <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-indigo-400 to-transparent animate-scan-line" />
            </div>
          </div>
        )}

        {/* 错误信息 */}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6">
            <span className="text-5xl mb-4">📷</span>
            <p className="text-center text-sm opacity-80">{error}</p>
            <button
              onClick={startCamera}
              className="mt-6 px-6 py-2.5 bg-white/20 rounded-full text-sm font-medium"
            >
              {t('common.buttons.retry')}
            </button>
          </div>
        )}

        {/* AI 识别结果 */}
        {state === 'result' && result && (
          <div className="absolute bottom-24 inset-x-4">
            <div className="bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-2xl">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">✅</span>
                <h4 className="text-sm font-semibold text-slate-800">{t('camera.recognitionResult', '识别结果')}</h4>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{result}</p>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={sendToAI}
                  className="flex-1 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium rounded-xl"
                >
                  💬 {t('camera.askAI', '和 AI 讨论')}
                </button>
                <button
                  onClick={retake}
                  className="flex-1 py-2 bg-slate-100 text-slate-700 text-sm font-medium rounded-xl"
                >
                  📷 {t('camera.retake', '重新拍摄')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 处理中 */}
        {state === 'processing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50">
            <div className="w-12 h-12 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mb-3" />
            <p className="text-white text-sm">{t('camera.processing', 'AI 识别中...')}</p>
          </div>
        )}
      </div>

      {/* 底部操作区 */}
      {!capturedImage && !error && state !== 'result' && (
        <div className="flex items-center justify-center py-8 bg-black/50 backdrop-blur-md safe-bottom gap-8">
          {/* 相册 */}
          <button className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </button>

          {/* 拍照按钮 */}
          <button
            onClick={capturePhoto}
            className="w-18 h-18 rounded-full border-4 border-white flex items-center justify-center active:scale-90 transition-transform"
          >
            <div className="w-14 h-14 rounded-full bg-white" />
          </button>

          {/* 闪光灯 */}
          <button className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
