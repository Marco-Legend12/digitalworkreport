import { useRef, useState, useEffect } from "react";
import { isCanvasBlank } from "../utils/signature";

function SignaturePad({
  onSaveSignature,
  mentorName = "External Mentor",
  isSigned = false,
  existingSignature = null,
  signedDate = null,
  onClearSignature = null
}) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const lastPoint = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.5;
  }, []);

  function getPoint(event) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function startDrawing(event) {
    if (isSigned) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    const point = getPoint(event);

    canvas.setPointerCapture(event.pointerId);
    lastPoint.current = point;
    setIsDrawing(true);
    setHasDrawn(true);
    setErrorMessage("");

    context.beginPath();
    context.arc(point.x, point.y, 1.2, 0, Math.PI * 2);
    context.fillStyle = "#0f172a";
    context.fill();
  }

  function draw(event) {
    if (!isDrawing || !lastPoint.current || isSigned) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    const point = getPoint(event);

    context.beginPath();
    context.moveTo(lastPoint.current.x, lastPoint.current.y);
    context.lineTo(point.x, point.y);
    context.strokeStyle = "#0f172a";
    context.lineWidth = 2.5;
    context.stroke();

    lastPoint.current = point;
  }

  function stopDrawing(event) {
    if (isDrawing && canvasRef.current && event.pointerId && canvasRef.current.hasPointerCapture(event.pointerId)) {
      canvasRef.current.releasePointerCapture(event.pointerId);
    }
    setIsDrawing(false);
    lastPoint.current = null;
  }

  function resetSignature() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);
    lastPoint.current = null;
    setIsDrawing(false);
    setHasDrawn(false);
    setErrorMessage("");
  }

  function submitSignature() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!hasDrawn || isCanvasBlank(canvas)) {
      setErrorMessage("Please draw your signature in the box before submitting.");
      return;
    }

    setErrorMessage("");
    const signatureImage = canvas.toDataURL("image/png");
    if (onSaveSignature) {
      onSaveSignature(signatureImage);
    }
  }

  return (
    <div className="signature-pad-container">
      <div className="signature-header">
        <div className="signature-title-group">
          <h3 className="signature-title">Digital Sign-off Authorization</h3>
          <p className="signature-subtitle">
            Signee: <strong>{mentorName || "Designated Mentor"}</strong>
          </p>
        </div>
        {isSigned && (
          <span className="badge badge-signed">
            ✓ Signed on {signedDate || "Today"}
          </span>
        )}
      </div>

      {isSigned && existingSignature ? (
        <div className="signed-preview-card">
          <div className="signed-badge-pill">Verified Mentor Signature</div>
          <img
            src={existingSignature}
            alt="Mentor's Submitted Signature"
            className="signed-image-display"
          />
          <div className="signed-meta">
            <span><strong>Authorized by:</strong> {mentorName}</span>
            <span><strong>Date & Time:</strong> {signedDate}</span>
            <span><strong>Status:</strong> Validated for Academic Submission</span>
          </div>
          {onClearSignature && (
            <div className="signed-actions">
              <button
                type="button"
                className="btn btn-outline"
                style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}
                onClick={onClearSignature}
              >
                Clear & Re-sign
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="canvas-wrapper">
          <p className="canvas-instruction">
            Use your mouse or touch screen to draw your signature in the box below:
          </p>
          <div className="canvas-frame">
            <canvas
              ref={canvasRef}
              width={600}
              height={180}
              onPointerDown={startDrawing}
              onPointerMove={draw}
              onPointerUp={stopDrawing}
              onPointerCancel={stopDrawing}
              className="signature-canvas"
            />
            <div className="signature-line-guide">
              <span>✕ Sign above this line</span>
            </div>
          </div>

          {errorMessage && (
            <div className="field-error-message signature-error" role="alert">
              ⚠️ {errorMessage}
            </div>
          )}

          <div className="signature-controls">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetSignature}
            >
              Reset Pad
            </button>
            <button
              type="button"
              className="btn btn-gold"
              onClick={submitSignature}
            >
              Submit Signature & Approve
            </button>
          </div>
          <p className="prototype-note">
            * Formal digital sign-off record for academic submission and verification.
          </p>
        </div>
      )}
    </div>
  );
}

export default SignaturePad;
