import numpy as np
import cv2
import tensorflow as tf
from tensorflow import keras
import time
import winsound
import pyttsx3

# Initialize text-to-speech engine
engine = pyttsx3.init()

# Load Haar-cascade classifier for face detection
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

# Load the trained model
model = keras.models.load_model('my_model.h5', compile=False)
model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])

def detect_drowsiness( video_source = '0',interval=10):
    cap = cv2.VideoCapture(video_source)
    if not cap.isOpened():
        print("Error: Could not open video source.")
        return
    
    print("Press 'q' to exit")
    
    while True:
        decision = 0
        for _ in range(3):
            ret, frame = cap.read()
            if not ret:
                print("Error: Failed to capture image from camera")
                break

            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = face_cascade.detectMultiScale(gray, 1.3, 5)

            for (x, y, w, h) in faces:
                cv2.rectangle(frame, (x, y), (x + w, y + h), (255, 0, 0), 2)
                roi_color = frame[y:y + h, x:x + w]
                try:
                    centx, centy = roi_color.shape[:2]
                    centx //= 2
                    centy //= 2
                    eye_1 = roi_color[centy - 40: centy, centx - 70: centx]
                    eye_1 = cv2.resize(eye_1, (86, 86))
                    eye_2 = roi_color[centy - 40: centy, centx: centx + 70]
                    eye_2 = cv2.resize(eye_2, (86, 86))
                    
                    preds_eye1 = model.predict(np.expand_dims(eye_1, axis=0), verbose=0)
                    preds_eye2 = model.predict(np.expand_dims(eye_2, axis=0), verbose=0)
                    e1, e2 = np.argmax(preds_eye1), np.argmax(preds_eye2)
                    
                    if e1 == 1 or e2 == 1:
                        pass
                    else:
                        decision += 1
                except Exception as e:
                    print(f'Error processing image: {str(e)}')
                    time.sleep(1)
                    continue

        if decision == 0:
            print('⚠️ Drowsiness Detected! Beep Alert!')
            winsound.Beep(2500, 2000)
            engine.say("Wake up! Drowsiness detected!")
            engine.runAndWait()
        else:
            print('✅ Eyes are Open')
        
        cv2.imshow('Drowsiness Detection', frame)
        time.sleep(interval)
        
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()

# Run detection with specified camera source (default 0)
detect_drowsiness(video_source=0, interval=10)
