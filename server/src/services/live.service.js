/*
|--------------------------------------------------------------------------
| LIVE UPDATES — tells open browsers that something has changed
|--------------------------------------------------------------------------
| Every successful save (a new enquiry, a job, a location, page content ...)
| publishes a short topic name: "jobs", "applications", "contact",
| "locations" or "content". Browsers listen on GET /api/events (Server-Sent
| Events) and reload only the data of that topic. No record data is sent.
*/

const clients = new Set();

/* a limit on open live connections, so one visitor cannot hold the server open */
const MAX_CLIENTS = 1000;
const MAX_PER_IP = 10;
const perIp = new Map();

function removeClient(res) {
  if (!clients.delete(res)) return;
  const left = (perIp.get(res.liveIp) || 1) - 1;
  if (left > 0) perIp.set(res.liveIp, left);
  else perIp.delete(res.liveIp);
}

/* the topic a request changes, by its first path segment (null = nothing to announce) */
const TOPIC_BY_SEGMENT = {
  jobs: 'jobs',
  applications: 'applications',
  contact: 'contact',
  locations: 'locations',
  content: 'content',
  media: 'content'
};

function safeWrite(res, chunk) {
  if (res.writableEnded || res.destroyed) {
    removeClient(res);
    return;
  }
  try {
    res.write(chunk);
  } catch {
    removeClient(res);
  }
}

function publish(topic) {
  const message = `data: ${JSON.stringify({ topic, at: Date.now() })}\n\n`;
  clients.forEach((res) => safeWrite(res, message));
}

/* GET /api/events: keeps the connection open and sends each change as it happens */
function subscribe(req, res) {
  const ip = req.ip || 'unknown';
  if (clients.size >= MAX_CLIENTS || (perIp.get(ip) || 0) >= MAX_PER_IP) {
    return res.status(503).json({ error: 'Too many live connections. Please refresh the page later.' });
  }
  perIp.set(ip, (perIp.get(ip) || 0) + 1);
  res.liveIp = ip;
  req.setTimeout(0);
  res.setTimeout(0);
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no'
  });
  res.flushHeaders();
  safeWrite(res, ': connected\n\n');
  clients.add(res);
  const cleanup = () => removeClient(res);
  req.on('close', cleanup);
  res.on('close', cleanup);
  res.on('error', cleanup);
}

/* middleware: after a successful change (POST, PUT, PATCH, DELETE) announce its topic */
function trackChanges(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  /* read the topic now: by the time the response ends, Express has cut the path down to the router */
  const segment = String(req.originalUrl || '').split('?')[0].replace(/^\/api\/?/, '').split('/').filter(Boolean)[0];
  const topic = TOPIC_BY_SEGMENT[segment];
  if (!topic) return next();
  res.on('finish', () => {
    if (res.statusCode < 400) publish(topic);
  });
  return next();
}

/* a comment line now and then keeps idle connections open through proxies */
setInterval(() => {
  clients.forEach((res) => safeWrite(res, ': ping\n\n'));
}, 25000).unref();

module.exports = { subscribe, trackChanges, publish };
