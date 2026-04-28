import numpy as np
import random
import gym
from gym import spaces

class RecommendationEnv(gym.Env):
    """
    Custom RL environment for adaptive healthcare recommendations.
    State: 32-dim embedding from LSTM model
    Action: 12 possible health actions (Option B)
    Reward: Based on simulated user feedback + physiological improvements
    """

    def __init__(self):
        super(RecommendationEnv, self).__init__()

        # State = 32-dim embedding
        self.observation_space = spaces.Box(
            low=-5, high=5, shape=(32,), dtype=np.float32
        )

        # Actions = 12 recommended tasks
        self.action_space = spaces.Discrete(12)

        # Initial random state
        self.state = np.random.uniform(-1, 1, size=(32,))

        # Simulated physiological indicators
        self.base_heart_rate = 80
        self.base_stress = 0.5
        self.base_sleep = 6.0  # hours

    def step(self, action):
        """
        Takes an action and simulates the effect.
        """

        # simulate user feedback (accept = 1, reject = 0)
        user_accepts = np.random.choice([0, 1], p=[0.3, 0.7])  # 70% acceptance

        reward = 0

        if user_accepts:
            reward += 5  # user follows recommendation

            # physiological improvements
            hr_improve = np.random.choice([-1, 0, 1], p=[0.2, 0.5, 0.3])
            stress_improve = np.random.choice([-0.02, 0, 0.03], p=[0.3, 0.4, 0.3])
            sleep_improve = np.random.choice([-0.1, 0, 0.2], p=[0.3, 0.4, 0.3])

            self.base_heart_rate -= hr_improve
            self.base_stress -= stress_improve
            self.base_sleep += sleep_improve

            reward += (hr_improve * 2)
            reward += (stress_improve * 50)
            reward += (sleep_improve * 3)

        else:
            reward -= 3  # rejection penalty

        # new state (small random change to simulate day progression)
        self.state = self.state + np.random.normal(0, 0.05, size=(32,))

        done = False  # continuous environment

        info = {
            "accept": user_accepts,
            "heart_rate": self.base_heart_rate,
            "stress": self.base_stress,
            "sleep": self.base_sleep
        }

        return self.state, reward, done, info

    def reset(self):
        """
        Reset state to default random embedding.
        """
        self.state = np.random.uniform(-1, 1, size=(32,))
        return self.state
