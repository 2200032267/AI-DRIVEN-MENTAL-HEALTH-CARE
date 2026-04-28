import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Pause, Play, Sparkles, Square, Video } from 'lucide-react';
import { analyzeVideo } from '../services/geminiService';
import Spinner from '../components/Spinner';

type RecordingStatus = 'idle' | 'recording' | 'paused' | 'finished';
const MIN_RECORDING_DURATION = 15;

const VideoAnalysisPage = () => {
  const [status, setStatus] = useState<RecordingStatus>('idle');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const chunksRef = useRef<Blob[]>([]);

  const stopStream = (activeStream: MediaStream | null) => {
    if (activeStream) {
      activeStream.getTracks().forEach((track) => track.stop());
    }
  };

  const setupStream = async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error('Error accessing media devices.', err);
      setError('Camera access was denied. Please enable camera permissions in your browser settings.');
    }
  };

  useEffect(() => {
    setupStream();
    return () => {
      stopStream(stream);
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let interval: number | undefined;
    if (status === 'recording') {
      interval = window.setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } else if (status !== 'paused') {
      setRecordingDuration(0);
    }

    return () => {
      if (interval) {
        window.clearInterval(interval);
      }
    };
  }, [status]);

  const handleStartRecording = () => {
    if (!stream) {
      setError('Camera stream is not available. Please try again.');
      return;
    }

    setError(null);
    setStatus('recording');
    chunksRef.current = [];

    mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'video/webm' });
    mediaRecorderRef.current.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    mediaRecorderRef.current.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setRecordedBlob(blob);
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
      setStatus('finished');

      if (videoRef.current) {
        videoRef.current.srcObject = null;
        videoRef.current.src = url;
        videoRef.current.controls = true;
      }
    };

    mediaRecorderRef.current.start();
  };

  const handleStopRecording = () => {
    if (recordingDuration < MIN_RECORDING_DURATION) {
      setError(`Please record at least ${MIN_RECORDING_DURATION} seconds. Current: ${recordingDuration}s`);
      return;
    }

    mediaRecorderRef.current?.stop();
    stopStream(stream);
    setStream(null);
  };

  const handlePauseRecording = () => {
    mediaRecorderRef.current?.pause();
    setStatus('paused');
  };

  const handleResumeRecording = () => {
    mediaRecorderRef.current?.resume();
    setStatus('recording');
  };

  const handleAnalyze = async () => {
    if (!recordedBlob) return;

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setError(null);

    try {
      const result = await analyzeVideo(recordedBlob);
      setAnalysisResult(result);
    } catch (analysisError) {
      console.error('Video analysis failed:', analysisError);
      setError('Video analysis failed. Please try recording again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = async () => {
    setStatus('idle');
    setRecordedBlob(null);
    setAnalysisResult(null);
    setError(null);
    setRecordingDuration(0);

    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
      setVideoUrl(null);
    }

    if (videoRef.current) {
      videoRef.current.controls = false;
      videoRef.current.src = '';
    }

    await setupStream();
  };

  return (
    <div className="p-8 w-full flex flex-col items-center">
      <div className="w-full max-w-3xl">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-200">Video Sentiment Analysis</h1>
          <p className="mt-2 text-slate-400">Record a short video of yourself speaking. The AI will summarize observable behavioral cues.</p>
          <p className="mt-3 text-amber-400 font-semibold">Minimum 15 seconds required</p>
        </header>

        {error && (
          <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative text-center mb-4" role="alert">
            <AlertTriangle className="inline-block mr-2 h-5 w-5" />
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <div className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 overflow-hidden aspect-video">
          <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
        </div>

        <div className="mt-6 flex justify-center items-center gap-4">
          {status === 'idle' && (
            <button onClick={handleStartRecording} disabled={!stream} className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-full flex items-center gap-2 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed">
              <Video className="h-5 w-5" /> Start Recording
            </button>
          )}

          {status === 'recording' && (
            <>
              <button onClick={handlePauseRecording} className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-6 rounded-full flex items-center gap-2 transition-colors">
                <Pause className="h-5 w-5" /> Pause
              </button>
              <button
                onClick={handleStopRecording}
                disabled={recordingDuration < MIN_RECORDING_DURATION}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-full flex items-center gap-2 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed"
              >
                <Square className="h-5 w-5" /> Stop ({Math.max(0, MIN_RECORDING_DURATION - recordingDuration)}s)
              </button>
            </>
          )}

          {status === 'paused' && (
            <>
              <button onClick={handleResumeRecording} className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-full flex items-center gap-2 transition-colors">
                <Play className="h-5 w-5" /> Resume
              </button>
              <button
                onClick={handleStopRecording}
                disabled={recordingDuration < MIN_RECORDING_DURATION}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-full flex items-center gap-2 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed"
              >
                <Square className="h-5 w-5" /> Stop ({Math.max(0, MIN_RECORDING_DURATION - recordingDuration)}s)
              </button>
            </>
          )}
        </div>

        {status === 'finished' && (
          <div className="mt-8 text-center">
            <h2 className="text-xl font-semibold text-slate-300 mb-4">Recording Complete! ({recordingDuration}s)</h2>
            <div className="flex justify-center gap-4">
              <button onClick={handleAnalyze} disabled={isAnalyzing || !recordedBlob} className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-full flex items-center gap-2 transition-colors disabled:bg-slate-600">
                {isAnalyzing ? <Spinner size="6" /> : <Sparkles className="h-5 w-5" />}
                Analyze Video
              </button>
              <button onClick={handleReset} className="bg-slate-600 hover:bg-slate-700 text-white font-semibold py-3 px-6 rounded-full flex items-center gap-2 transition-colors">
                Record Again
              </button>
            </div>

            {isAnalyzing && <p className="text-slate-400 mt-4">Analyzing your video... This may take a moment.</p>}

            {analysisResult && (
              <div className="mt-6 p-6 bg-slate-800/50 rounded-xl border border-slate-700 text-left">
                <h3 className="text-lg font-semibold text-purple-300 mb-2">Analysis Summary</h3>
                <p className="text-slate-300 whitespace-pre-wrap">{analysisResult}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoAnalysisPage;
