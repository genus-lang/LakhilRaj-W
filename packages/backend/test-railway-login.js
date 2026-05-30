async function main() {
  try {
    const res = await fetch('https://backend-production-3856.up.railway.app/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@lakhilraj.org',
        password: 'ChangeMe123!'
      })
    });
    const data = await res.json();
    if (res.ok) {
      console.log('Login successful! Token:', data.accessToken);
    } else {
      console.log('Login failed with status:', res.status);
      console.log('Data:', data);
    }
  } catch (error) {
    console.log('Request failed:', error.message);
    console.log('Error details:', error.cause || error);
  }
}

main();
