import http from 'http';

http.get('http://api.ipify.org', (res) => {
  res.on('data', (ip) => {
    console.log('PUBLIC_IP:' + ip);
  });
}).on('error', (e) => {
  console.error(e.message);
});
