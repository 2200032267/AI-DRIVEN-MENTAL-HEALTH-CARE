import os
import numpy as np
import torch
import sys

project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
sys.path.append(project_root)

from .models.hybrid_state_builder import HybridStateBuilder

from ..rl_agent.dqn import DQNAgent
from ..rl_agent.env import RecommendationEnv



# -----------------------------------------
# Paths
# -----------------------------------------
PHYSIO_MODEL = "models/physio_lstm.pt"
BEHAVIOR_MODEL = "models/behavior_mlp.pt"
RL_MODEL = "models/hybrid_trained_dqn_agent.pt"

PROCESSED_DIR = "data/processed/"


# -----------------------------------------
# Recommendation Action Mapping
# -----------------------------------------
ACTIONS = {
    0: "Drink a glass of water",
    1: "Take a short walk for 10 minutes",
    2: "Do 5 minutes of deep breathing",
    3: "Take a 20-minute nap",
    4: "Reduce screen exposure for 30 minutes",
    5: "Stretch your body for 5 minutes",
    6: "Meditation for 10 minutes",
    7: "Light exercise for 15 minutes",
    8: "Avoid caffeine for the next few hours",
    9: "Spend 5 minutes journaling",
    10: "Call or talk to a close friend",
    11: "Relax and rest for a few minutes"
}


# -----------------------------------------
# Helper: Analyze physiological signals
# -----------------------------------------
def analyze_physiology(seq):
    last = seq[-1]
    hr, hrv, spo2, steps, activity, sleep_hours, sleep_quality, temp = last

    result = []

    if hr > 90:
        result.append("Elevated heart rate")
    if hrv < 20:
        result.append("Low HRV (stress indicator)")
    if sleep_quality < 0.5:
        result.append("Poor sleep quality")
    if steps < 2000:
        result.append("Low physical activity")
    if temp > 37.5:
        result.append("High body temperature")

    return result


# -----------------------------------------
# Helper: Analyze behavioral data
# -----------------------------------------
def analyze_behavior(vector):
    (
        sentiment, emotion, voice_stress, social_interaction,
        facial, speech_rate, diet_score, hydration,
        screen_time, environment, age, chronic_cond,
        medication_flag, rec_id, explicit_fb, improvement
    ) = vector

    issues = []

    # Emotional Problems
    if sentiment < 0.3:
        issues.append("Low sentiment")
    if emotion > 0.7:
        issues.append("High emotional distress")
    if voice_stress > 0.6:
        issues.append("High voice stress")
    if social_interaction < 0.3:
        issues.append("Low social interaction")
    if facial > 0.6:
        issues.append("Negative facial emotion")
        
    # Lifestyle issues
    if diet_score < 0.4:
        issues.append("Poor diet")
    if hydration < 0.5:
        issues.append("Low hydration")
    if screen_time > 0.7:
        issues.append("Excessive screen time")

    # Contextual
    if environment < 0.3:
        issues.append("Poor environment")

    # Medical
    if chronic_cond > 0:
        issues.append("Chronic condition risk")
    if medication_flag > 0:
        issues.append("Medication monitoring needed")

    # Feedback-based
    if explicit_fb < 0:
        issues.append("Negative feedback history")
    if improvement < 0.2:
        issues.append("Low health improvement trend")

    return issues



# -----------------------------------------
# MAIN FUNCTION
# -----------------------------------------
def run_hybrid_recommendation():
    print("\n===== Running Hybrid Recommendation Engine =====\n")

    # Load data
    physio_seq = np.load(PROCESSED_DIR + "hybrid_physio_sequences.npy")
    behavior_vec = np.load(PROCESSED_DIR + "hybrid_behavior_vectors.npy")

    # Pick any latest sample
    idx = 0
    p_seq = physio_seq[0]
    b_vec = behavior_vec[0]
    

    # Build fused state
    builder = HybridStateBuilder(
    physio_model_path="models/physio_lstm.pt",
    behavior_model_path="models/behavior_mlp.pt",
    data_path="data/processed/user_1.csv"
)


    fused_state = builder.build_state(p_seq, b_vec)  # shape (48,)

    # Load RL agent
    agent = DQNAgent(state_dim=48, action_dim=12)
    agent.model.load_state_dict(torch.load(RL_MODEL, map_location="cpu"))
    agent.model.eval()

    # Predict best action
    state_tensor = torch.tensor(fused_state).float().unsqueeze(0)
    q_values = agent.model(state_tensor).detach().numpy()[0]
    best_action = int(np.argmax(q_values))
    action_text = ACTIONS[best_action]
    confidence = float(q_values[best_action] / (np.sum(np.abs(q_values)) + 1e-6))

    # Explanations
    physio_issues = analyze_physiology(p_seq)
    behavior_issues = analyze_behavior(b_vec)

    # -----------------------------------------
    # Final Output (Option B)
    # -----------------------------------------
    print("===== HYBRID RECOMMENDATION RESULT =====\n")

    print("📌 Physiological Interpretation:")
    if physio_issues:
        for issue in physio_issues:
            print(f" - {issue}")
    else:
        print(" - No major physiological concerns detected.")

    print("\n📌 Behavioral Interpretation:")
    if behavior_issues:
        for issue in behavior_issues:
            print(f" - {issue}")
    else:
        print(" - Behavioral patterns appear stable.")

    print("\n🤖 RL Agent Decision:")
    print(f" - Selected Action ID: {best_action}")
    print(f" - Recommendation: {action_text}")
    print(f" - Confidence Score: {confidence:.3f}")

    print("\n===== END OF RESULT =====\n")


if __name__ == "__main__":
    run_hybrid_recommendation()
