
import React, { useState, useRef, useEffect } from 'react';
import { JournalEntry } from '../types';
import { Camera, Image as ImageIcon, Send, X, Smile } from 'lucide-react';

interface JournalFormProps {
  onSave: (entry: JournalEntry) => void;
}

const JournalForm: React.FC<JournalFormProps> = ({ onSave }) => {
  const [person, setPerson] = useState('');
  const [myWords, setMyWords] = useState('');
  const [theirWords, setTheirWords] = useState('');
  const [daySummary, setDaySummary] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' }, 
        audio: false 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraOpen(true);
    } catch (err: any) {
      console.error("Error accessing camera:", err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDismissedError') {
        setCameraError("Camera permission denied. Please enable it in your browser settings.");
      } else {
        setCameraError("Could not access camera. Ensure you are on HTTPS and permissions are granted.");
      }
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPhoto(dataUrl);
        stopCamera();
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!person.trim() && !daySummary.trim()) return;

    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      timestamp: Date.now(),
      person: person || "Me",
      myWords,
      theirWords,
      daySummary: daySummary || undefined,
      photo: photo || undefined,
    };

    onSave(newEntry);
    
    // Reset form
    setPerson('');
    setMyWords('');
    setTheirWords('');
    setDaySummary('');
    setPhoto(null);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 mb-12 transition-colors duration-300">
      <h2 className="serif text-2xl font-medium mb-6 text-slate-700 dark:text-slate-200 italic">Record a memory...</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div>
          <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
            <Smile size={12} /> How did your day go?
          </label>
          <textarea
            value={daySummary}
            onChange={(e) => setDaySummary(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 dark:text-slate-200 border-none rounded-lg p-3 h-24 resize-none focus:ring-2 focus:ring-slate-200 dark:focus:ring-slate-700 outline-none transition-all"
            placeholder="Today was meaningful because..."
          />
        </div>

        <div className="pt-4 border-t border-slate-50 dark:border-slate-700">
          <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Did you talk to anyone?</label>
          <input
            type="text"
            value={person}
            onChange={(e) => setPerson(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 dark:text-slate-200 border-none rounded-lg p-3 focus:ring-2 focus:ring-slate-200 dark:focus:ring-slate-700 outline-none transition-all mb-4"
            placeholder="Name of the person..."
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">What did you say?</label>
              <textarea
                value={myWords}
                onChange={(e) => setMyWords(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 dark:text-slate-200 border-none rounded-lg p-3 h-32 resize-none focus:ring-2 focus:ring-slate-200 dark:focus:ring-slate-700 outline-none transition-all"
                placeholder="I told them..."
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">What did they say?</label>
              <textarea
                value={theirWords}
                onChange={(e) => setTheirWords(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 dark:text-slate-200 border-none rounded-lg p-3 h-32 resize-none focus:ring-2 focus:ring-slate-200 dark:focus:ring-slate-700 outline-none transition-all"
                placeholder="They shared that..."
              />
            </div>
          </div>
        </div>

        {isCameraOpen && (
          <div className="relative mt-4 bg-black rounded-xl overflow-hidden aspect-video flex flex-col items-center justify-center">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 flex space-x-4">
              <button
                type="button"
                onClick={capturePhoto}
                className="bg-white text-slate-900 px-4 py-2 rounded-full font-medium flex items-center space-x-2 shadow-lg hover:bg-slate-100 transition-all"
              >
                <div className="w-4 h-4 rounded-full border-2 border-slate-900 bg-white" />
                <span>Capture</span>
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="bg-slate-800/80 text-white px-4 py-2 rounded-full font-medium flex items-center space-x-2 shadow-lg hover:bg-slate-900 transition-all"
              >
                <X size={18} />
                <span>Cancel</span>
              </button>
            </div>
            <canvas ref={canvasRef} className="hidden" />
          </div>
        )}

        {cameraError && (
          <p className="text-red-500 text-xs mt-2 italic">{cameraError}</p>
        )}

        <div className="flex flex-wrap items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-700 gap-4">
          <div className="flex items-center space-x-1 sm:space-x-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors px-3 py-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <ImageIcon size={18} />
              <span className="text-sm">Upload</span>
            </button>
            <button
              type="button"
              onClick={startCamera}
              className="flex items-center space-x-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors px-3 py-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <Camera size={18} />
              <span className="text-sm">Camera</span>
            </button>
            {photo && (
              <div className="relative ml-2">
                <img src={photo} alt="Preview" className="h-10 w-10 object-cover rounded-md border border-slate-200 dark:border-slate-600" />
                <button
                  type="button"
                  onClick={() => setPhoto(null)}
                  className="absolute -top-2 -right-2 bg-white dark:bg-slate-700 rounded-full shadow-md p-0.5 text-slate-400 hover:text-red-500"
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 px-6 py-2 rounded-full font-medium flex items-center space-x-2 hover:bg-slate-700 dark:hover:bg-white transition-all shadow-md active:scale-95 ml-auto"
          >
            <Send size={18} />
            <span>Save Entry</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default JournalForm;
