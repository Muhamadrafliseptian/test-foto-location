import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const startCamera = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" } },
      audio: false,
    });
    videoRef.current.srcObject = stream;
  };

  const getLocation = () =>
    new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve(pos.coords),
        (err) => reject(err),
        { enableHighAccuracy: true }
      );
    });

  const getAddress = async (lat, lon) => {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
    );
    const data = await res.json();
    return data.display_name;
  };

  const capturePhoto = async () => {
    try {
      setLoading(true);

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      const coords = await getLocation();
      const address = await getAddress(coords.latitude, coords.longitude);

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      ctx.drawImage(video, 0, 0);

      const padding = canvas.width * 0.03;
      const fontSize = canvas.width * 0.03;
      const lineHeight = fontSize * 1.4;
      const maxTextWidth = canvas.width - padding * 2;

      ctx.font = `${fontSize}px Arial`;

      const addressLines = wrapText(
        ctx,
        address,
        padding,
        0,
        maxTextWidth,
        lineHeight
      );

      const dateText = new Date().toLocaleString();
      const totalHeight =
        addressLines.length * lineHeight + lineHeight + padding * 2;

      const startY = canvas.height - totalHeight;

      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(0, startY, canvas.width, totalHeight);

      ctx.fillStyle = "white";
      let y = startY + padding + fontSize;

      addressLines.forEach((line) => {
        ctx.fillText(line, padding, y);
        y += lineHeight;
      });

      ctx.font = `${fontSize * 0.85}px Arial`;
      ctx.fillText(dateText, padding, y);
    } catch (err) {
      alert("Gagal memproses foto");
    } finally {
      setLoading(false);
    }
  };

  const wrapText = (ctx, text, x, y, maxWidth, lineHeight) => {
    const words = text.split(" ");
    let line = "";
    let lines = [];

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + " ";
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;

      if (testWidth > maxWidth && i > 0) {
        lines.push(line);
        line = words[i] + " ";
      } else {
        line = testLine;
      }
    }

    lines.push(line);
    return lines;
  };

  useEffect(() => {
    startCamera();
  }, []);

  return (
    <div className="container">
      <div className="video-wrapper">
        <video ref={videoRef} autoPlay playsInline />

        {loading && (
          <div className="loader-overlay">
            <div className="spinner"></div>
            <p>Memproses foto & lokasi...</p>
          </div>
        )}
      </div>

      <button onClick={capturePhoto} disabled={loading}>
        {loading ? "Memproses..." : "Ambil Foto"}
      </button>

      <canvas ref={canvasRef} />
    </div>
  );
}

export default App;
