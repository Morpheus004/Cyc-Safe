from ultralytics import YOLO
from ultralytics.models.yolo.detect.predict import DetectionPredictor
import cv2
import pyttsx3

# Initialize text-to-speech engine
engine = pyttsx3.init()
engine.setProperty('rate', 150)  # Adjust speed
engine.setProperty('volume', 3.0)  # Adjust volume

# Load a pretrained YOLO model
model = YOLO("helmet.pt")

# Run inference on the source
results = model.predict(source='0', show=True, conf=0.5)  # Increased confidence threshold

for result in results:
    detections = result.boxes.data  # Extract detections
    persons_detected = 0
    helmets_detected = 0
    
    for detection in detections:
        class_id = int(detection[-1])  # Get class ID
        if class_id == 1 or class_id == 2:  
            persons_detected += 1
        elif class_id == 0: # Assuming 0 is 'person'
            helmets_detected += 1
    
    if persons_detected > 0 and helmets_detected == 0:
        print("⚠️ Person detected without helmet!")
        engine.say("Warning! Person detected without a helmet. Please wear a helmet.")
        engine.runAndWait()

print(results)
