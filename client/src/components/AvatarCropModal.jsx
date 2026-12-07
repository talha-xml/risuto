import { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { FaTimes, FaUndo, FaRedo, FaSearchPlus, FaCheck } from 'react-icons/fa';
import API_URL from '../config/api';
import '../css/components/AvatarCropModal.css';

const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

const getRadianAngle = (degreeValue) => (degreeValue * Math.PI) / 180;

const rotateSize = (width, height, rotation) => {
  const rotRad = getRadianAngle(rotation);
  return {
    width: Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
    height: Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height)
  };
};

async function getCroppedImg(imageSrc, pixelCrop, rotation = 0) {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) return null;

  const rotRad = getRadianAngle(rotation);
  const { width: bBoxWidth, height: bBoxHeight } = rotateSize(image.width, image.height, rotation);

  canvas.width = bBoxWidth;
  canvas.height = bBoxHeight;

  ctx.translate(bBoxWidth / 2, bBoxHeight / 2);
  ctx.rotate(rotRad);
  ctx.translate(-image.width / 2, -image.height / 2);
  ctx.drawImage(image, 0, 0);

  const croppedCanvas = document.createElement('canvas');
  const croppedCtx = croppedCanvas.getContext('2d');

  if (!croppedCtx) return null;

  croppedCanvas.width = pixelCrop.width;
  croppedCanvas.height = pixelCrop.height;

  croppedCtx.drawImage(
    canvas,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve) => {
    croppedCanvas.toBlob((blob) => {
      resolve(blob);
    }, 'image/jpeg', 0.92);
  });
}

function AvatarCropModal({ imageSrc, onClose, onSuccess }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const handleSave = async () => {
    if (!croppedAreaPixels) return;
    setUploading(true);
    setError('');

    try {
      const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels, rotation);
      if (!croppedBlob) {
        setError('Failed to process image.');
        setUploading(false);
        return;
      }

      const formData = new FormData();
      formData.append('avatar', croppedBlob, 'avatar.jpg');

      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/auth/profile-picture`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to upload profile picture.');
        setUploading(false);
        return;
      }

      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
        window.dispatchEvent(new Event('storage'));
      }

      onSuccess(data.profilePicture, data.user);
    } catch (err) {
      console.error('AVATAR UPLOAD ERROR:', err);
      setError('Something went wrong while uploading.');
      setUploading(false);
    }
  };

  return (
    <div className="avatar-crop-backdrop" onClick={onClose}>
      <div className="avatar-crop-modal" onClick={(e) => e.stopPropagation()}>
        <div className="avatar-crop-header">
          <h3>Adjust Profile Picture</h3>
          <button type="button" className="avatar-crop-close" onClick={onClose} aria-label="Close">
            <FaTimes />
          </button>
        </div>

        <div className="avatar-crop-stage">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onRotationChange={setRotation}
            onCropComplete={onCropComplete}
          />
        </div>

        {error && <div className="avatar-crop-error">{error}</div>}

        <div className="avatar-crop-controls">
          <div className="crop-control-row">
            <label>
              <FaSearchPlus /> Zoom
            </label>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
            />
            <span className="crop-value">{zoom.toFixed(2)}x</span>
          </div>

          <div className="crop-control-row">
            <label>
              <FaRedo /> Angle
            </label>
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={rotation}
              onChange={(e) => setRotation(Number(e.target.value))}
            />
            <span className="crop-value">{rotation}°</span>
          </div>

          <div className="crop-quick-rotate">
            <button type="button" onClick={() => setRotation((r) => r - 90)}>
              <FaUndo /> -90°
            </button>
            <button type="button" onClick={() => setRotation(0)}>
              Reset
            </button>
            <button type="button" onClick={() => setRotation((r) => r + 90)}>
              <FaRedo /> +90°
            </button>
          </div>
        </div>

        <div className="avatar-crop-actions">
          <button
            type="button"
            className="crop-cancel-btn"
            onClick={onClose}
            disabled={uploading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="crop-save-btn"
            onClick={handleSave}
            disabled={uploading}
          >
            <FaCheck /> {uploading ? 'Uploading...' : 'Save Picture'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AvatarCropModal;