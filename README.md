# 🧠 AI-Driven Behavioral Data Analytics for Mental Health  
### Predicting User Trends and Providing Actionable Insights  

![AI](https://img.shields.io/badge/AI-Multimodal-blue)
![Model](https://img.shields.io/badge/Model-LSTM%20%7C%20MLP%20%7C%20DQN-green)
![Platform](https://img.shields.io/badge/Platform-CPU--Optimized-orange)
![Status](https://img.shields.io/badge/Status-Research%20Project-success)
![License](https://img.shields.io/badge/License-Academic-lightgrey)

---

## 👨‍🏫 Mentor & Team

**Mentor:** C V K Sirisha  

**Team Members:**
- **Nedulla Vighnesh (Lead)**
- Nallapati Yallaiah  
- Vasupalli Shanmukha Suresh  
- Nagaraj Vignesh Kumar  

---

## 🏢 Institution

**Koneru Lakshmaiah Education Foundation**  
Guntur, Andhra Pradesh, India  

---

## 📜 Abstract

Mental health disorders are rising globally, yet traditional assessments remain episodic, subjective, and limited in scalability.  

This project presents a **hybrid multimodal AI framework** integrating:
- Physiological signals  
- Behavioral analytics  
- Contextual and medical data  

to enable **continuous monitoring and adaptive intervention**.

The system combines:
- **LSTM** → Physiological temporal modeling  
- **MLP Autoencoder** → Behavioral feature encoding  
- **Deep Q-Network (DQN)** → Personalized recommendation system  

✔ Multimodal fusion improves prediction accuracy  
✔ Reinforcement learning enables adaptive therapy  
✔ Designed for **real-world deployment (CPU-friendly)**  

---

## 🎯 Proposed Solution

✔ Fuse **27 multimodal features** across:
- Physiological  
- Behavioral  
- Lifestyle  
- Medical  

✔ Use **Reinforcement Learning (DQN)** to:
- Learn from user feedback  
- Continuously improve recommendations  

➡️ Transition from **reactive systems → adaptive mental healthcare**

---

## 📚 Research Publications

### 📄 Conference Paper  
🔗 [Click Here](https://scholar.google.com/citations?view_op=view_citation&hl=en&user=DyamqZEAAAAJ&citation_for_view=DyamqZEAAAAJ:u5HHmVD_uO8C)  

📌 Summary:  
- Introduces hybrid multimodal architecture  
- Achieves **72% recommendation accuracy**  
- Demonstrates improved prediction over single-modality models :contentReference[oaicite:0]{index=0}  

---

### 📄 Journal Paper  
🔗[Click Here](https://scholar.google.com/citations?view_op=view_citation&hl=en&user=DyamqZEAAAAJ&citation_for_view=DyamqZEAAAAJ:u-x6o8ySG0sC) 

📌 Highlights:  
- Extended evaluation with full dataset  
- Reinforcement learning-based personalization  
- Improved adaptive decision-making performance :contentReference[oaicite:1]{index=1}  

---

## 🧠 Models Used

### 🔹 LSTM (Physiological Modeling)
- Input: 8 features × 10 time steps  
- Layers: 2  
- Hidden Units: 64  
- Output: 32-D embedding  
- Captures temporal dependencies  

---

### 🔹 MLP Autoencoder (Behavioral Encoding)
- Input: 16 features  
- Architecture:  16 → 64 → 32 → 16
- Output: 16-D latent vector  
- Removes noise and compresses features  

---

### 🔹 Deep Q-Network (DQN)
- State Space: 48-D fused vector  
- Action Space: 12 recommendations  
- Hidden Layers: 128 → 64  
- Exploration: ε-greedy  
- Learns adaptive intervention policies  

---

## 🏗️ System Architecture

### 🔹 Data Collection
**27 Features Collected Hourly:**

**Physiological:**
- heart_rate, HRV, SpO₂, steps  
- sleep_hours, sleep_quality  
- activity_level, body_temperature  

**Behavioral:**
- sentiment, emotion_score  
- voice_stress, facial_emotion  
- social_interaction, speech_rate  

**Contextual:**
- hydration, diet, screen_time  
- environment, age, medical history  

---

### 🔹 Feature Processing
- Min-Max Normalization  
- Z-score Standardization  
- Temporal sequence structuring  

---

### 🔹 Hybrid Feature Fusion
S = [Physiological (32-D) ; Behavioral (16-D)] → 48-D Unified State

---

### 🔹 Reinforcement Learning Loop

- State → User condition  
- Action → Recommendation  
- Reward → Feedback + improvement  

**Q(S, A) ← Q(S, A) + α [R + γ max Q(S', A') − Q(S, A)]**

---

## 📊 Dataset Details

- Total Features: 27  
- Frequency: Hourly  
- Split:
  - 70% Training  
  - 15% Validation  
  - 15% Testing  

**Input Shapes:**
- Physiological: `(10, 8)`  
- Behavioral: `(16)`  

**Hardware:**  
✔ Intel Core i5 (CPU-only training)

---

## 🎯 Results & Performance

| Component | Metric | Value |
|----------|--------|------|
| LSTM | RMSE | ~0.24 |
| LSTM | R² | ~0.76 |
| Autoencoder | F1 Score | 1.0 |
| DQN | Accuracy | 72.4% |
| System | Overall Accuracy | ~50% |

✔ Stable convergence  
✔ Clear PCA clustering  
✔ Real-time adaptive recommendations  

---

## 💡 Key Contributions

- ✅ Hybrid multimodal AI architecture  
- ✅ Reinforcement learning-based personalization  
- ✅ Real-time adaptive recommendations  
- ✅ Privacy-aware design (GDPR-ready)  
- ✅ CPU-efficient deployment  

---

## 🔒 Ethical & Privacy Considerations

- GDPR-compliant data handling  
- AES-256 encryption  
- Federated learning support  
- Anonymized user data  

---

## 🚀 Future Work

- Real-time wearable integration  
- Explainable AI (XAI) models  
- Mobile & web dashboards  
- Federated learning deployment  
- Clinical validation with real datasets  

---

## 📸 Screenshots

**Final Outputs**
[Click Here](View_Final_Outputs/)

---

## 👤 Author

**NEDULLA VIGHNESH**  
- GitHub: [2200032267](https://github.com/2200032267)  
- LinkedIn: [N VIGHNESH](https://www.linkedin.com/in/n-vighnesh-5b74aa24a)  
- Email:vighneshnv2@gmail.com
---
## ⭐ Star This Repository

If you find this project useful or interesting, please ⭐ star this repository to support and encourage further development!  
Your support means a lot! 🙏

---
---

