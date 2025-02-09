import os
import torch
import cv2
import numpy as np
import time
import pyttsx3  # Text-to-speech
from playsound import playsound
from imutils.video import VideoStream
from midas.model_loader import default_models, load_model

class DepthDangerDetector:
    def __init__(self, model_type="midas_v21_small_256", optimize=False):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        print(f"Using device: {self.device}")

        # Load MiDaS model
        self.model_weights = default_models[model_type]
        self.model, self.transform, self.net_w, self.net_h = load_model(
            self.device, self.model_weights, model_type, optimize, None, False
        )

        # Previous frame storage for motion detection
        self.prev_frame = None
        self.prev_depth = None

        # Danger detection parameters
        self.motion_threshold = 30  # Adjust sensitivity
        self.depth_threshold = 0.4  # Lower value = closer objects

        # TTS engine for voice alert
        self.tts_engine = pyttsx3.init()
        self.tts_engine.setProperty("rate", 150)  # Adjust speed

    def sound_alert(self, message):
        """Plays a beep sound and announces danger."""
        try:
            playsound("beep.mp3")  # Ensure beep.mp3 is in the same directory
        except Exception as e:
            print(f"Beep sound failed: {e}")
        
        self.tts_engine.say(message)
        self.tts_engine.runAndWait()

    def detect_danger(self, curr_frame, curr_depth):
        """Detect dangerous objects based on motion and depth."""
        if self.prev_frame is None or self.prev_depth is None:
            self.prev_frame = curr_frame.copy()
            self.prev_depth = curr_depth.copy()
            return False

        # Convert frames to grayscale
        prev_gray = cv2.cvtColor(self.prev_frame, cv2.COLOR_BGR2GRAY)
        curr_gray = cv2.cvtColor(curr_frame, cv2.COLOR_BGR2GRAY)

        # Calculate optical flow (motion)
        flow = cv2.calcOpticalFlowFarneback(
            prev_gray, curr_gray, None, 0.5, 3, 15, 3, 5, 1.2, 0
        )
        magnitude = np.sqrt(flow[..., 0]**2 + flow[..., 1]**2)

        # Normalize depth (0 to 1 range)
        depth_normalized = (curr_depth - curr_depth.min()) / (curr_depth.max() - curr_depth.min())

        # Check if danger conditions are met
        if np.max(magnitude) > self.motion_threshold and np.min(depth_normalized) < self.depth_threshold:
            return True

        self.prev_frame = curr_frame.copy()
        self.prev_depth = curr_depth.copy()
        return False

    def process_frame(self, frame):
        """Processes a single frame and checks for danger."""
        if frame is None:
            return None, None, False

        # Convert frame to RGB
        image_rgb = np.flip(frame, 2)  # Convert BGR to RGB
        image = self.transform({"image": image_rgb / 255})["image"]

        # Depth estimation
        with torch.no_grad():
            sample = torch.from_numpy(image).to(self.device).unsqueeze(0)
            depth_prediction = (
                self.model.forward(sample).squeeze().cpu().numpy()
            )

        # Detect danger
        has_danger = self.detect_danger(frame, depth_prediction)

        # Draw danger warning
        if has_danger:
            cv2.putText(
                frame,
                '⚠️ DANGER: Fast-Moving Object ⚠️',
                (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                1.0,
                (0, 0, 255),
                2
            )
            self.sound_alert("Danger! Vehicle approaching! Stay alert!")

        return frame, has_danger

def run_live():
    """Run real-time danger detection with webcam."""
    detector = DepthDangerDetector()
    video = VideoStream(0).start()
    time.sleep(2.0)  # Camera warm-up

    try:
        while True:
            frame = video.read()
            if frame is None:
                break

            # Process frame
            frame, has_danger = detector.process_frame(frame)

            if frame is not None:
                cv2.imshow('Danger Detection (ESC to exit)', frame)

            if cv2.waitKey(1) == 27:  # ESC to exit
                break

    finally:
        video.stop()
        cv2.destroyAllWindows()

if __name__ == "__main__":
    run_live()
