# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`


# ML Recommendation Backend

This backend serves your imported hybrid models and accepts CSV uploads for recommendation.

## Run

1. Create and activate a Python environment.
2. Install dependencies:
   pip install -r requirements.txt
3. Start API:
   uvicorn main:app --reload --port 8000

## Endpoint

- POST /api/ml/recommendation
  - form-data key: file (CSV)

## Required CSV Columns

heart_rate, hrv, spo2, steps, activity_level, sleep_hours, sleep_quality, body_temperature,
text_sentiment, emotion_score, voice_stress, social_interaction_level, facial_emotion_score, speech_rate,
screen_time, diet_score, hydration_level, environmental_context,
age, chronic_condition, user_feedback, explicit_feedback, health_improvement_score

Minimum rows: 10
