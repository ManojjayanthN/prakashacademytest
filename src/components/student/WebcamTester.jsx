import React, { useState, useEffect, useRef } from 'react';
import { Camera, Mic, CheckCircle2, RefreshCw, ArrowRight, Video, AlertCircle } from 'lucide-react';
import { updateLiveCameraFrame } from '../../services/store';

export default function WebcamTester({ studentInfo, onSubmitForApproval }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  
  const [stream, setStream] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraErr, setCameraErr] = useState('');
  const [snapshot, setSnapshot] = useState('');
  const [micActive, setMicActive] = useState(false);
  const [videoSpecs, setVideoSpecs] = useState({ resolution: 'Detecting...', fps: 30 });

  useEffect(() => {
    startRealCamera();
    return () => {
      stopCamera();
    };
  }, []);

  // Continuously capture REAL camera stream frames every 1 second
  useEffect(() => {
    let interval = null;
    if (cameraActive) {
      interval = setInterval(() => {
        captureRealFrame();
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [cameraActive, studentInfo]);

  const startRealCamera = async () => {
    setCameraErr('');
    try {
      // Request access to REAL camera hardware & mic
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: true
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCameraActive(true);
      setMicActive(true);

      // Detect resolution from real video track
      const videoTrack = mediaStream.getVideoTracks()[0];
      if (videoTrack) {
        const settings = videoTrack.getSettings();
        setVideoSpecs({
          resolution: `${settings.width || 1280} x ${settings.height || 720} HD`,
          fps: settings.frameRate || 30
        });
      }

      // Initial frame capture after 800ms
      setTimeout(() => {
        captureRealFrame();
      }, 800);

    } catch (err) {
      console.error('Real Camera Access Error:', err);
      setCameraErr('Camera access blocked or not found. Please click "Allow Camera" in your browser address bar.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  // CAPTURE ACTUAL FRAME DIRECTLY FROM REAL VIDEO ELEMENT
  const captureRealFrame = () => {
    if (videoRef.current && videoRef.current.videoWidth > 0) {
      const video = videoRef.current;
      const canvas = canvasRef.current || document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');

      // Unmirror for capture
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
      setSnapshot(dataUrl);

      // Stream real frame to store for admin access
      if (studentInfo && studentInfo.id) {
        updateLiveCameraFrame(studentInfo.id, dataUrl);
      }
    }
  };

  const handleSubmit = () => {
    if (!snapshot && !cameraActive) {
      alert('Please enable your camera and capture a photo before submitting!');
      return;
    }

    onSubmitForApproval({
      ...studentInfo,
      webcamSnapshot: snapshot,
      liveWebcamFrame: snapshot,
      deviceInfo: `Real Webcam (${videoSpecs.resolution})`
    });
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '1.5rem auto', padding: '0 1rem' }}>
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <div className="glass-panel" style={{ padding: '1.5rem 2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span className="badge badge-cyan">REAL WEBCAM HARDWARE VERIFICATION</span>
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
            Live Camera Verification for {studentInfo.name}
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Phone Registered: <strong>{studentInfo.phone}</strong> | Roll No: <strong>{studentInfo.rollNo}</strong>
          </p>
        </div>

        <button onClick={startRealCamera} className="btn btn-secondary">
          <RefreshCw size={16} /> Re-initialize Camera
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '1.5rem' }}>
        
        {/* Left Column: Real Live Camera Video Box */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-panel" style={{ position: 'relative', overflow: 'hidden', padding: 0, borderRadius: '16px', background: '#000000', minHeight: '340px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            
            {/* Real Live Video HTML5 Element */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                width: '100%',
                maxHeight: '380px',
                objectFit: 'cover',
                display: cameraActive ? 'block' : 'none',
                transform: 'scaleX(-1)' // Mirror view for user comfort
              }}
            />

            {cameraActive && <div className="webcam-scan-line"></div>}

            {cameraActive && (
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '220px',
                height: '260px',
                border: '2px dashed #00f2fe',
                borderRadius: '50%',
                pointerEvents: 'none'
              }}></div>
            )}

            {!cameraActive && (
              <div style={{ padding: '2.5rem 1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <AlertCircle size={48} color="#ef4444" style={{ marginBottom: '1rem' }} />
                <h4 style={{ color: 'white', marginBottom: '0.5rem' }}>Camera Permission Required</h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.25rem', maxWidth: '360px', margin: '0 auto 1.25rem' }}>
                  {cameraErr || 'Please allow browser camera permissions to enable real webcam video.'}
                </p>
                <button onClick={startRealCamera} className="btn btn-primary" style={{ padding: '0.65rem 1.5rem' }}>
                  <Video size={16} /> Allow & Start Real Camera
                </button>
              </div>
            )}

            {cameraActive && (
              <div style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', gap: '8px' }}>
                <span className="badge badge-green">
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }}></span>
                  REAL WEBCAM LIVE
                </span>
                <span className="badge badge-cyan">
                  {videoSpecs.resolution}
                </span>
              </div>
            )}
          </div>

          {/* Captured Real Snapshot Preview */}
          <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ width: '120px', height: '95px', borderRadius: '12px', overflow: 'hidden', border: '2px solid var(--primary)', background: '#0b0f19', flexShrink: 0 }}>
              {snapshot ? (
                <img src={snapshot} alt="Real Camera Snapshot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                  No Photo Captured
                </div>
              )}
            </div>

            <div style={{ flex: 1 }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                Captured Real Photo Snapshot
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                This is your actual camera photo that will be sent to the Prakash Academy Admin.
              </p>
              <button type="button" onClick={captureRealFrame} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}>
                <Camera size={14} /> Snap Photo Now
              </button>
            </div>
          </div>

        </div>

        {/* Right Column: Hardware Metrics & Submit */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>
              Real Hardware Diagnostics
            </h3>

            <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Camera Status:</span>
                <span style={{ fontWeight: 700, color: cameraActive ? '#10b981' : '#ef4444' }}>
                  {cameraActive ? 'CONNECTED 🟢' : 'OFFLINE 🔴'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Real Resolution:</span>
                <span style={{ fontWeight: 600 }}>{videoSpecs.resolution}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Microphone Stream:</span>
                <span style={{ fontWeight: 600, color: micActive ? '#10b981' : '#ef4444' }}>
                  {micActive ? 'ACTIVE 🎙️' : 'OFFLINE'}
                </span>
              </div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <button
              onClick={handleSubmit}
              disabled={!cameraActive && !snapshot}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.9rem' }}
            >
              Submit Real Photo & Request Approval <ArrowRight size={18} />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
