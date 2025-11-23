import React, { useEffect, useState } from "react";
import "./student.css";

const Student = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSubject, setActiveSubject] = useState(null);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");
  const [scanningDisabled, setScanningDisabled] = useState(false);

  useEffect(() => {
    fetch("http://localhost:8000/subjects")
      .then((res) => res.json())
      .then((data) => {
        setSubjects(data.subjects);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Start webcam
  useEffect(() => {
    if (activeSubject) {
      navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
        const cam = document.getElementById("cam");
        cam.srcObject = stream;
      });
    }
  }, [activeSubject]);

  // Stop webcam
  const stopWebcam = () => {
    const cam = document.getElementById("cam");
    let stream = cam?.srcObject;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
  };

  const captureAndSend = () => {
    if (scanningDisabled) return;

    const video = document.getElementById("cam");
    let canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 240;

    let ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, 320, 240);

    canvas.toBlob(async (blob) => {
      const formData = new FormData();
      formData.append("file", blob, "frame.jpg");

      let res = await fetch("http://localhost:8000/verify-face", {
        method: "POST",
        body: formData,
      });

      let data = await res.json();

      if (data.recognized) {
        setVerified(true);
        setError("");
        setScanningDisabled(true);

        // Update subjects reactively (local only) not in the database
        setSubjects((prev) =>
          prev.map((s) =>
            s.id === activeSubject.id ? { ...s, status: "Joined" } : s
          )
        );

        // Stop webcam after 5 seconds
        setTimeout(() => {
          stopWebcam();
          setActiveSubject(null);
          setVerified(false);
          setScanningDisabled(false);
        }, 5000);
      } else {
        setError("Fake Face Recognized!");
        setVerified(false);
        setScanningDisabled(false);
      }
    }, "image/jpeg");
  };

  const handleJoin = (sub) => {
    if (sub.status.toLowerCase() === "closed") {
      setError("closed");
      return;
    }

    setError("");
    setActiveSubject(sub);
  };

  return (
    <div className="student-container">
      <h1 className="title">Student Dashboard</h1>

      {/* {error && !activeSubject && <p className="error">{error}</p>} */}

      {loading ? (
        <p className="loading">Loading subjects...</p>
      ) : (
        <div className="subjects-list">
          {subjects.map((sub) => (
            <div key={sub.id} className="subject-card">
              <div className="subject-info">
                <h2>{sub.name}</h2>
                <p>
                  <strong>Teacher:</strong> {sub.teacher_name}
                </p>
                <p>
                  <strong>Time:</strong> {sub.time}
                </p>
                <p>
                  <strong>Status:</strong> {sub.status}
                </p>
              </div>

              <button
                className="join-btn"
                onClick={() => handleJoin(sub)}
                disabled={sub.status === "Joined"}
                style={{
                  background: sub.status === "Joined" ? "#95a5a6" : "#3498db",
                  cursor: sub.status === "Joined" ? "not-allowed" : "pointer",
                }}
              >
                {sub.status === "Joined" ? "Joined" : "Join"}
              </button>
            </div>
          ))}
        </div>
      )}

      {activeSubject && (
        <div className="modal">
          <div className="modal-box">
            <h2>Face Verification</h2>

            <video id="cam" autoPlay width="320" height="240"></video>

            <button
              className="scan-btn"
              onClick={captureAndSend}
              disabled={scanningDisabled}
            >
              {scanningDisabled ? "Verified" : "Scan Face"}
            </button>

            <button
              className="close-btn"
              onClick={() => {
                stopWebcam();
                setActiveSubject(null);
                setVerified(false);
                setScanningDisabled(false);
              }}
            >
              Close
            </button>

            {verified && <p className="verified">✔ Verified Successfully</p>}
            {error && verified === false && <p className="error">{error}</p>}
          </div>
        </div>
      )}

      {error === "closed" && !activeSubject && (
        <div className="error-popup">
          <div className="error-box">
            <p>Attendance is closed!</p>
            <button onClick={() => setError(null)}>OK</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Student;
