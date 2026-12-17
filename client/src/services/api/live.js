/*
 * Live updates: one shared connection to /api/events (Server-Sent Events).
 * Browsers only allow ~6 concurrent HTTP/1.1 connections per origin, so opening
 * an EventSource in every tab would exhaust the pool at 6+ tabs and block all
 * API requests. A single leader tab (elected via Web Locks) holds the
 * EventSource and relays topics to all other tabs over BroadcastChannel.
 */
import { API_ORIGIN } from './http';

const CHANNEL_NAME = 'star_live_events';
const LOCK_NAME = 'star_live_events_leader';

let source = null;
let channel = null;
let started = false;
const listeners = new Set();

function emit(topic) {
  if (!topic) return;
  listeners.forEach((fn) => fn(topic));
}

function closeSource() {
  if (!source) return;
  source.close();
  source = null;
}

function openSource() {
  if (source || typeof window === 'undefined' || !window.EventSource) return;
  source = new EventSource(`${API_ORIGIN}/api/events`);
  source.onmessage = (event) => {
    let message;
    try { message = JSON.parse(event.data); } catch { return; }
    if (!message || !message.topic) return;
    emit(message.topic);
    if (channel) {
      try { channel.postMessage({ topic: message.topic }); } catch { /* channel closed */ }
    }
  };
}

/* Fallback for contexts without Web Locks / BroadcastChannel: only stay connected while visible */
function connectVisibleOnly() {
  const sync = () => {
    if (document.hidden) closeSource();
    else openSource();
  };
  sync();
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', closeSource);
}

function electLeader() {
  navigator.locks.request(LOCK_NAME, () => new Promise((resolve) => {
    openSource();
    const release = () => {
      closeSource();
      resolve();
    };
    window.addEventListener('pagehide', release, { once: true });
  })).catch(() => {
    connectVisibleOnly();
  });
}

function connect() {
  if (started || typeof window === 'undefined' || !window.EventSource) return;
  started = true;

  if ('BroadcastChannel' in window && navigator.locks && typeof navigator.locks.request === 'function') {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event) => {
      if (event.data && event.data.topic) emit(event.data.topic);
    };
    electLeader();
    window.addEventListener('pageshow', (event) => {
      if (event.persisted && !source) electLeader();
    });
    return;
  }

  connectVisibleOnly();
}

/* fn(topic) runs each time something changes; returns a function that stops listening */
export function onLiveTopic(fn) {
  listeners.add(fn);
  connect();
  return () => { listeners.delete(fn); };
}
