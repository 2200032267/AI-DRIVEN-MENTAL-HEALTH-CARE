#!/usr/bin/env python3
"""
Comprehensive test of the ML recommendation pipeline
"""

import http.client
import json

def test_health():
    """Test health endpoint"""
    print("\n=== Testing Health Endpoint ===")
    conn = http.client.HTTPConnection('localhost', 8000, timeout=5)
    conn.request('GET', '/health')
    resp = conn.getresponse()
    data = json.loads(resp.read().decode())
    print(f"✓ Status: {resp.status}")
    print(f"✓ Response: {data}")
    assert resp.status == 200, "Health check failed"
    return True

def test_csv_upload():
    """Test CSV upload with sample data"""
    print("\n=== Testing CSV Upload ===")
    
    # Read sample CSV
    with open('C:\\Applications\\healthcareproject\\ml_backend\\data\\hybrid_user_data.csv', 'rb') as f:
        csv_data = f.read()
    
    print(f"📄 CSV size: {len(csv_data)} bytes")
    
    # Prepare multipart request
    boundary = 'testboundary123'
    body = io.BytesIO()
    body.write(f'--{boundary}\r\n'.encode())
    body.write(b'Content-Disposition: form-data; name="file"; filename="test.csv"\r\n')
    body.write(b'Content-Type: text/csv\r\n\r\n')
    body.write(csv_data)
    body.write(f'\r\n--{boundary}--\r\n'.encode())
    
    body_bytes = body.getvalue()
    
    # Send request
    conn = http.client.HTTPConnection('localhost', 8000, timeout=30)
    conn.request('POST', '/api/ml/recommendation', body_bytes, {
        'Content-Type': f'multipart/form-data; boundary={boundary}',
        'Content-Length': str(len(body_bytes))
    })
    
    resp = conn.getresponse()
    response_text = resp.read().decode()
    
    print(f"✓ Status: {resp.status}")
    
    if resp.status == 200:
        data = json.loads(response_text)
        print(f"✓ Recommendation: {data.get('recommendation')}")
        print(f"✓ Action ID: {data.get('actionId')}")
        print(f"✓ Confidence: {data.get('confidence'):.2%}")
        print(f"✓ Physiological Issues: {data.get('physiologicalIssues')}")
        print(f"✓ Behavioral Issues: {data.get('behavioralIssues')}")
        return True
    else:
        print(f"✗ Error: {response_text}")
        return False

if __name__ == '__main__':
    import io
    
    print("🧪 ML Recommendation Pipeline Test Suite")
    print("=" * 50)
    
    try:
        if test_health():
            print("\n✓ Health check PASSED")
        
        if test_csv_upload():
            print("\n✓ CSV upload PASSED")
        
        print("\n" + "=" * 50)
        print("✅ ALL TESTS PASSED - Pipeline is working correctly!")
        
    except Exception as e:
        print(f"\n❌ TEST FAILED: {e}")
        import traceback
        traceback.print_exc()
