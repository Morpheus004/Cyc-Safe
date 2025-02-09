import os
import torch
import cv2
import numpy as np
import time
from imutils.video import VideoStream
from midas.model_loader import default_models, load_model

class DepthDangerDetector:
    def __init__(self, model_type="midas_v21_small_256", optimize=False):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        print(f"Using device: {self.device}")
        
        # Initialize MiDaS model
        self.model_weights = default_models[model_type]
        self.model, self.transform, self.net_w, self.net_h = load_model(
            self.device, self.model_weights, model_type, optimize, None, False
        )
        
        # Previous frame and depth for motion detection
        self.prev_frame = None
        self.prev_depth = None
        
        # Parameters for danger detection
        self.depth_threshold = 0.3  # Closer objects (lower depth values) are more dangerous
        self.motion_threshold = 30  # Pixels of movement to trigger warning
        self.danger_area_ratio = 0.1  # Minimum size of dangerous area to trigger warning
        
    def detect_motion_and_depth_danger(self, curr_frame, curr_depth):
        """Detect dangerous situations based on motion and depth."""
        if self.prev_frame is None or self.prev_depth is None:
            self.prev_frame = curr_frame.copy()
            self.prev_depth = curr_depth.copy()
            return False, []

        # Convert frames to grayscale for motion detection
        prev_gray = cv2.cvtColor(self.prev_frame, cv2.COLOR_BGR2GRAY)
        curr_gray = cv2.cvtColor(curr_frame, cv2.COLOR_BGR2GRAY)
        
        # Calculate optical flow
        flow = cv2.calcOpticalFlowFarneback(
            prev_gray, curr_gray, None, 0.5, 3, 15, 3, 5, 1.2, 0
        )
        magnitude = np.sqrt(flow[..., 0]**2 + flow[..., 1]**2)
        
        # Normalize depth to 0-1 range
        depth_normalized = (curr_depth - curr_depth.min()) / (curr_depth.max() - curr_depth.min())
        
        # Create danger mask based on both motion and depth
        motion_mask = magnitude > self.motion_threshold
        depth_mask = depth_normalized < self.depth_threshold
        danger_mask = (motion_mask & depth_mask).astype(np.uint8) * 255
        
        # Find danger regions
        contours, _ = cv2.findContours(
            danger_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
        )
        
        # Filter significant danger regions
        danger_boxes = []
        frame_area = curr_frame.shape[0] * curr_frame.shape[1]
        
        for contour in contours:
            area = cv2.contourArea(contour)
            if area > frame_area * self.danger_area_ratio:
                x, y, w, h = cv2.boundingRect(contour)
                danger_boxes.append((x, y, w, h))
        
        # Update previous frame and depth
        self.prev_frame = curr_frame.copy()
        self.prev_depth = curr_depth.copy()
        
        return len(danger_boxes) > 0, danger_boxes

    def process_frame(self, frame):
        """Process a single frame through MiDaS and danger detection."""
        # Ensure frame is in the correct format and size
        if frame is None:
            return None, None, False
            
        # Get original dimensions
        original_height, original_width = frame.shape[:2]
        
        # Prepare image for MiDaS
        original_image_rgb = np.flip(frame, 2)  # BGR to RGB
        image = self.transform({"image": original_image_rgb/255})["image"]
        
        # Get depth prediction
        with torch.no_grad():
            sample = torch.from_numpy(image).to(self.device).unsqueeze(0)
            prediction = self.model.forward(sample)
            prediction = (
                torch.nn.functional.interpolate(
                    prediction.unsqueeze(1),
                    size=(original_height, original_width),
                    mode="bicubic",
                    align_corners=False,
                )
                .squeeze()
                .cpu()
                .numpy()
            )
        
        # Detect dangers
        has_danger, danger_boxes = self.detect_motion_and_depth_danger(frame, prediction)
        
        # Visualize depth and ensure it matches frame dimensions
        depth_colored = self.colorize_depth(prediction)
        depth_colored = cv2.resize(depth_colored, (original_width, original_height))
        
        # Draw danger warnings
        if has_danger:
            for box in danger_boxes:
                x, y, w, h = box
                cv2.rectangle(frame, (x, y), (x + w, y + h), (0, 0, 255), 2)
                cv2.putText(
                    frame,
                    'DANGER: Fast Moving Close Object',
                    (x, y - 10),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.9,
                    (0, 0, 255),
                    2
                )
        
        return frame, depth_colored, has_danger

    def colorize_depth(self, depth):
        """Convert depth map to color visualization."""
        depth_min = depth.min()
        depth_max = depth.max()
        normalized_depth = 255 * (depth - depth_min) / (depth_max - depth_min)
        normalized_depth *= 3
        
        return cv2.applyColorMap(np.uint8(normalized_depth/3), cv2.COLORMAP_INFERNO)

def run_live():
    """Run real-time detection using webcam."""
    detector = DepthDangerDetector()
    video = VideoStream(0).start()
    time.sleep(2.0)  # Allow camera to warm up
    
    try:
        while True:
            frame = video.read()
            if frame is None:
                break
                
            # Process frame
            frame, depth_vis, has_danger = detector.process_frame(frame)
            
            if frame is not None and depth_vis is not None:
                # Ensure both images have the same dimensions
                h, w = frame.shape[:2]
                depth_vis = cv2.resize(depth_vis, (w, h))
                
                # Create side-by-side display
                combined = np.hstack((frame, depth_vis))
                cv2.imshow('MiDaS Depth and Danger Detection (ESC to exit)', combined)
                
            if cv2.waitKey(1) == 27:  # ESC key
                break
                
    finally:
        video.stop()
        cv2.destroyAllWindows()

def run_video(video_path, output_path=None):
    """Process a video file."""
    detector = DepthDangerDetector()
    cap = cv2.VideoCapture(video_path)
    
    # Prepare output video writer if needed
    if output_path:
        frame_width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)) * 2  # *2 for side-by-side
        frame_height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        fps = int(cap.get(cv2.CAP_PROP_FPS))
        
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        out = cv2.VideoWriter(
            output_path,
            cv2.VideoWriter_fourcc(*'mp4v'),
            fps,
            (frame_width, frame_height)
        )
    
    try:
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break
                
            frame, depth_vis, has_danger = detector.process_frame(frame)
            
            if frame is not None and depth_vis is not None:
                # Ensure both images have the same dimensions
                h, w = frame.shape[:2]
                depth_vis = cv2.resize(depth_vis, (w, h))
                
                # Create side-by-side display
                combined = np.hstack((frame, depth_vis))
                
                if output_path:
                    out.write(combined)
                
                cv2.imshow('MiDaS Depth and Danger Detection (ESC to exit)', combined)
                
            if cv2.waitKey(1) == 27:  # ESC key
                break
                
    finally:
        cap.release()
        if output_path:
            out.release()
        cv2.destroyAllWindows()

if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description="MiDaS Depth Estimation with Danger Detection")
    parser.add_argument('--video', type=str, help='Path to video file (optional)')
    parser.add_argument('--output', type=str, help='Path to output video file (optional)')
    args = parser.parse_args()
    
    if args.video:
        run_video(args.video, args.output)
    else:
        run_live()