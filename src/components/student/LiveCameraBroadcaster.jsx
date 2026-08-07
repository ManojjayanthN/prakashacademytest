import React, { useEffect, useRef, useState } from 'react';
import { updateLiveCameraFrame } from '../../services/store';
import { VideoOff, CheckCircle2 } from 'lucide-react';

export default function LiveCameraBroadcaster({ student, isSubmitted = false, showPreview = true }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [streamActive, setStreamActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const hasSubmitted = isSubmitted || student?.submitted;

  useEffect(() => {
    let mediaStream = null;
    let frameInterval = null;

    // IF EXAM SUBMITTED: DO NOT START CAMERA & STOP HARDWARE IMMEDIATELY
    if (hasSubmitted) {
      setStreamActive(false);
      return;
    }

    const startBroadcasting = async () => {
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
          audio: false
        });

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        setStreamActive(true);

        // Frame broadcast interval (every 400ms)
        frameInterval = setInterval(() => {
          if (videoRef.current && videoRef.current.videoWidth > 0 && !hasSubmitted) {
            const video = videoRef.current;
            const canvas = canvasRef.current || document.createElement('canvas');
            canvas.width = 360;
            canvas.height = 270;
            const ctx = canvas.getContext('2d');
            
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const frameUrl = canvas.toDataURL('image/jpeg', 0.6);

            if (student && (student.id || student.phone)) {
              updateLiveCameraFrame(student.id || student.phone, frameUrl);
            }
          }
        }, 400);

      } catch (err) {
        console.error('Camera Stream Error:', err);
        setErrorMsg('Camera access blocked. Please allow camera permissions.');
      }
    };

    startBroadcasting();

    return () => {
      if (frameInterval) clearInterval(frameInterval);
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [student?.id, student?.phone, hasSubmitted]);

  if (hasSubmitted) {
    return (
      <div style={{ background: '#0f172a', padding: '1rem', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981' }}>
        <CheckCircle2 size={24} style={{ marginBottom: '0.25rem' }} />
        <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>CAMERA TURNED OFF</div>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Exam Submitted & Verified</div>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          width: '100%',
          height: showPreview ? '140px' : '1px',
          objectFit: 'cover',
          borderRadius: '8px',
          display: showPreview ? 'block' : 'none',
          transform: 'scaleX(-1)'
        }}
      />

      {showPreview && (
        <div style={{ position: 'absolute', bottom: '6px', left: '6px', background: 'rgba(0,0,0,0.75)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.65rem', color: '#10b981', fontWeight: 600 }}>
          {streamActive ? '● BROADCASTING LIVE CAMERA TO ADMIN' : 'Connecting Camera...'}
        </div>
      )}
    </div>
  );
}
