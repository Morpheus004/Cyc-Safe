import os
import torch
import cv2
import numpy as np
import time
import pyttsx3
from playsound import playsound
from imutils.video import VideoStream
from midas.model_loader import default_models, load_model
import argparse

class DepthDangerDetector:
    def __init__(self, model_type="midas_v21_small_256", optimize=False):
        # Select device (GPU if available, else CPU)
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        print(f"Using device: {self.device}")

        # Load the MiDaS model along with its transform
        self.model_weights = default_models[model_type]
        self.model, self.transform, self.net_w, self.net_h = load_model(
            self.device, self.model_weights, model_type, optimize, None, False
        )

        # For motion detection, we compare the current frame with the previous frame.
        self.prev_frame = None
        self.prev_depth = None

        # Danger detection parameters (tweak these as needed)
        self.motion_threshold = 30    # Optical flow magnitude threshold
        self.depth_threshold = 0.4    # Normalized depth threshold (closer objects have lower normalized values)

        # Initialize text-to-speech engine
        self.tts_engine = pyttsx3.init()
        self.tts_engine.setProperty("rate", 150)

        # Check for the beep sound file
        if not os.path.exists("beep.mp3"):
            print("Warning: beep.mp3 not found. Please place a beep sound file named 'beep.mp3' in the same directory.")
        else:
            print("beep.mp3 found.")

    def sound_alert(self, message):
        """Play a beep sound and announce the danger message via TTS."""
        print("Sound alert triggered!")
        try:
            playsound("beep.mp3")
        except Exception as e:
            print("Error playing beep sound:", e)
        self.tts_engine.say(message)
        self.tts_engine.runAndWait()

    def detect_danger(self, curr_frame, curr_depth):
        """
        Detects danger by comparing the current frame with the previous frame using optical flow,
        and by analyzing the depth map. Returns True if both the motion magnitude and the depth indicate danger.
        """
        # For the first frame, there is no previous frame to compare.
        if self.prev_frame is None or self.prev_depth is None:
            self.prev_frame = curr_frame.copy()
            self.prev_depth = curr_depth.copy()
            return False

        # Convert both current and previous frames to grayscale.
        prev_gray = cv2.cvtColor(self.prev_frame, cv2.COLOR_BGR2GRAY)
        curr_gray = cv2.cvtColor(curr_frame, cv2.COLOR_BGR2GRAY)

        # Calculate optical flow to estimate motion.
        flow = cv2.calcOpticalFlowFarneback(
            prev_gray, curr_gray, None,
            0.5, 3, 15, 3, 5, 1.2, 0
        )
        magnitude = np.sqrt(flow[..., 0]**2 + flow[..., 1]**2)
        max_magnitude = np.max(magnitude)

        # Normalize the depth values (adding a small constant to avoid division by zero).
        depth_min = curr_depth.min()
        depth_max = curr_depth.max()
        depth_normalized = (curr_depth - depth_min) / (depth_max - depth_min + 1e-6)
        min_depth = np.min(depth_normalized)

        # Print debug values.
        print(f"Max Optical Flow Magnitude: {max_magnitude:.2f}, Min Depth (normalized): {min_depth:.2f}")

        danger = False
        if max_magnitude > self.motion_threshold and min_depth < self.depth_threshold:
            print(">> Danger condition met!")
            danger = True

        # Update previous frame and depth for the next iteration.
        self.prev_frame = curr_frame.copy()
        self.prev_depth = curr_depth.copy()

        return danger

    def process_frame(self, frame):
        """
        Processes a single frame: performs depth estimation, runs danger detection,
        overlays alert text on the frame, and returns the processed frame along with a colored depth map.
        """
        if frame is None:
            return None, None, False

        original_height, original_width = frame.shape[:2]

        # Prepare the frame for MiDaS: convert BGR to RGB and scale.
        image_rgb = np.flip(frame, 2)
        image = self.transform({"image": image_rgb / 255})["image"]

        # Run depth estimation with the MiDaS model.
        with torch.no_grad():
            sample = torch.from_numpy(image).to(self.device).unsqueeze(0)
            depth_prediction = self.model.forward(sample).squeeze().cpu().numpy()

            # Resize depth map to match original frame size if needed.
            if depth_prediction.shape[0] != original_height or depth_prediction.shape[1] != original_width:
                depth_prediction = cv2.resize(depth_prediction, (original_width, original_height), interpolation=cv2.INTER_CUBIC)

        # Determine if danger is present.
        has_danger = self.detect_danger(frame, depth_prediction)

        # Overlay text on the frame.
        if has_danger:
            cv2.putText(
                frame,
                '⚠️ DANGER: Fast Moving Object Detected!',
                (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                1.0,
                (0, 0, 255),
                2
            )
            # Trigger the beep and voice alert exactly when danger is detected.
            self.sound_alert("Danger! Vehicle approaching! Stay alert!")
        else:
            cv2.putText(
                frame,
                'No Danger Detected',
                (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX,
                1.0,
                (0, 255, 0),
                2
            )

        # Convert the depth map to a colored visualization.
        depth_colored = self.colorize_depth(depth_prediction)

        return frame, depth_colored, has_danger

    def colorize_depth(self, depth):
        """Converts the depth map into a colored image for visualization."""
        depth_min = depth.min()
        depth_max = depth.max()
        normalized_depth = 255 * (depth - depth_min) / (depth_max - depth_min + 1e-6)
        normalized_depth = np.uint8(normalized_depth)
        return cv2.applyColorMap(normalized_depth, cv2.COLORMAP_INFERNO)

def run_live():
    """Runs real-time detection using the webcam."""
    detector = DepthDangerDetector()
    video = VideoStream(0).start()
    time.sleep(2.0)  # Allow the camera to warm up

    try:
        while True:
            frame = video.read()
            if frame is None:
                break

            processed_frame, depth_vis, has_danger = detector.process_frame(frame)
            if processed_frame is not None and depth_vis is not None:
                # Resize depth visualization to match the frame for side-by-side display.
                depth_vis = cv2.resize(depth_vis, (processed_frame.shape[1], processed_frame.shape[0]))
                combined = np.hstack((processed_frame, depth_vis))
                cv2.imshow('Depth & Danger Detection (ESC to exit)', combined)

            # Exit if the user presses the ESC key.
            if cv2.waitKey(1) == 27:
                break

    finally:
        video.stop()
        cv2.destroyAllWindows()

def run_video(video_path, output_path=None):
    """Processes an input video file. If output_path is specified, the processed video is saved."""
    detector = DepthDangerDetector()
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        print("Error: Could not open video file.")
        return

    # Setup the video writer if an output path is provided.
    out = None
    if output_path:
        frame_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        frame_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        fps = cap.get(cv2.CAP_PROP_FPS)
        # Since we'll display side-by-side, double the width.
        combined_width = frame_width * 2
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(output_path, fourcc, fps, (combined_width, frame_height))

    try:
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break

            processed_frame, depth_vis, has_danger = detector.process_frame(frame)
            if processed_frame is not None and depth_vis is not None:
                depth_vis = cv2.resize(depth_vis, (processed_frame.shape[1], processed_frame.shape[0]))
                combined = np.hstack((processed_frame, depth_vis))
                if out:
                    out.write(combined)
                cv2.imshow('Depth & Danger Detection (ESC to exit)', combined)

            # Exit if the user presses the ESC key.
            if cv2.waitKey(1) == 27:
                break

    finally:
        cap.release()
        if out:
            out.release()
        cv2.destroyAllWindows()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Depth-based Danger Detection")
    parser.add_argument('--video', type=str, help='Path to input video file (optional)')
    parser.add_argument('--output', type=str, help='Path to output video file (optional)')
    args = parser.parse_args()

    if args.video:
        run_video(args.video, args.output)
    else:
        run_live()
