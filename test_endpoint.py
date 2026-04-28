import http.client
import io

# Read the sample CSV
with open('C:\\Applications\\healthcareproject\\ml_backend\\data\\hybrid_user_data.csv', 'rb') as f:
    csv_data = f.read()

print(f"CSV file size: {len(csv_data)} bytes")
print(f"First 200 chars: {csv_data[:200]}")

# Prepare multipart form data
boundary = '----WebKitFormBoundary'
body = io.BytesIO()

# Add file part
body.write(f'--{boundary}\r\n'.encode())
body.write(b'Content-Disposition: form-data; name="file"; filename="hybrid_user_data.csv"\r\n')
body.write(b'Content-Type: text/csv\r\n\r\n')
body.write(csv_data)
body.write(f'\r\n--{boundary}--\r\n'.encode())

body_bytes = body.getvalue()
print(f"\nSending request with {len(body_bytes)} bytes...")

conn = http.client.HTTPConnection('localhost', 8000, timeout=30)
conn.request('POST', '/api/ml/recommendation', body_bytes, {
    'Content-Type': f'multipart/form-data; boundary={boundary}',
    'Content-Length': str(len(body_bytes))
})

resp = conn.getresponse()
response_data = resp.read().decode()

print(f"\nStatus: {resp.status}")
print(f"Response:\n{response_data}")
