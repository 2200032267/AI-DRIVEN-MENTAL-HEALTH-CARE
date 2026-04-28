import random
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from collections import deque


# ---------------------------
# DQN Neural Network
# ---------------------------
class DQNModel(nn.Module):
    def __init__(self, state_dim=32, action_dim=12):
        super(DQNModel, self).__init__()

        self.net = nn.Sequential(
            nn.Linear(state_dim, 64),
            nn.ReLU(),
            nn.Linear(64, 64),
            nn.ReLU(),
            nn.Linear(64, action_dim)
        )

    def forward(self, x):
        return self.net(x)


# ---------------------------
# Replay Memory
# ---------------------------
class ReplayBuffer:
    def __init__(self, max_size=10000):
        self.buffer = deque(maxlen=max_size)

    def push(self, state, action, reward, next_state, done):
        self.buffer.append((state, action, reward, next_state, done))

    def sample(self, batch_size=32):
        batch = random.sample(self.buffer, batch_size)

        states, actions, rewards, next_states, dones = zip(*batch)

        return (
            np.array(states),
            np.array(actions),
            np.array(rewards),
            np.array(next_states),
            np.array(dones)
        )

    def __len__(self):
        return len(self.buffer)


# ---------------------------
# DQN Agent
# ---------------------------
class DQNAgent:
    def __init__(self, state_dim=32, action_dim=12, lr=0.001, gamma=0.99):

        self.state_dim = state_dim
        self.action_dim = action_dim

        # DQN model
        self.model = DQNModel(state_dim, action_dim)
        self.target_model = DQNModel(state_dim, action_dim)

        self.target_model.load_state_dict(self.model.state_dict())

        # CPU ONLY
        self.device = torch.device("cpu")
        self.model.to(self.device)
        self.target_model.to(self.device)

        # Training configs
        self.gamma = gamma
        self.optimizer = optim.Adam(self.model.parameters(), lr=lr)
        self.loss_fn = nn.MSELoss()

        # Replay buffer
        self.memory = ReplayBuffer()

        # Exploration
        self.epsilon = 1.0
        self.epsilon_decay = 0.995
        self.epsilon_min = 0.05

    # Epsilon-greedy action selection
    def act(self, state):
        if random.random() < self.epsilon:
            return random.randint(0, self.action_dim - 1)  # explore
        else:
            state = torch.tensor(state, dtype=torch.float32).to(self.device).unsqueeze(0)
            q_values = self.model(state)
            return torch.argmax(q_values).item()

    # Experience replay training
    def train_step(self, batch_size=32):
        if len(self.memory) < batch_size:
            return

        states, actions, rewards, next_states, dones = self.memory.sample(batch_size)

        states = torch.tensor(states, dtype=torch.float32).to(self.device)
        actions = torch.tensor(actions).long().to(self.device)
        rewards = torch.tensor(rewards, dtype=torch.float32).to(self.device)
        next_states = torch.tensor(next_states, dtype=torch.float32).to(self.device)
        dones = torch.tensor(dones, dtype=torch.float32).to(self.device)

        # Q(s, a)
        q_values = self.model(states)
        q_values = q_values.gather(1, actions.unsqueeze(1)).squeeze(1)

        # Q_target(s', a')
        with torch.no_grad():
            next_q_values = self.target_model(next_states).max(1)[0]

        q_target = rewards + (1 - dones) * self.gamma * next_q_values

        loss = self.loss_fn(q_values, q_target)

        # Optimize
        self.optimizer.zero_grad()
        loss.backward()
        self.optimizer.step()

    # Update target network every few steps
    def update_target(self):
        self.target_model.load_state_dict(self.model.state_dict())
