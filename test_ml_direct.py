import pandas as pd
import sys
sys.path.insert(0, 'ml_backend')

from main import HybridRecommender, PHYSIO_COLS, BEHAVIOR_VECTOR_ORDER

# Read CSV
df = pd.read_csv('ml_backend/data/hybrid_user_data.csv')
print(f"CSV loaded: {df.shape}")
print(f"Columns: {len(df.columns)}")
print(f"Sample data:")
print(df.head(2))

# Check required columns
required = set(PHYSIO_COLS + BEHAVIOR_VECTOR_ORDER)
missing = [c for c in required if c not in df.columns]
print(f"\nRequired columns: {len(required)}")
print(f"Missing: {missing}")

# Try inference
try:
    recommender = HybridRecommender()
    print("\n✓ Models loaded successfully")
    
    result = recommender.predict(df)
    print("\n✓ Prediction successful!")
    print(f"Result: {result}")
except Exception as e:
    print(f"\n✗ Error during prediction: {type(e).__name__}")
    print(f"Details: {e}")
    import traceback
    traceback.print_exc()
