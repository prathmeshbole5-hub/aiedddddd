// Lightweight socket.io client shim for demo preview when server/socket.io isn't available
// Provides a minimal `io()` implementation that won't throw and allows code to call
// `on`, `emit` safely. This is only for local preview without real realtime features.

(function () {
  if (window.io) return; // real socket.io already present

  console.warn('⚠️ socket.io client not found — using socket-shim (no real-time functionality)');

  function NoopSocket() {
    this._events = {};
  }

  NoopSocket.prototype.on = function (event, cb) {
    this._events[event] = this._events[event] || [];
    this._events[event].push(cb);
  };

  NoopSocket.prototype.off = function (event, cb) {
    if (!this._events[event]) return;
    if (!cb) { delete this._events[event]; return; }
    this._events[event] = this._events[event].filter(f => f !== cb);
  };

  NoopSocket.prototype.emit = function (event, data) {
    // mimic async handlers but do nothing — callers won't break
    const handlers = this._events[event] || [];
    setTimeout(() => {
      handlers.forEach(h => {
        try { h(data); } catch (e) { console.error('socket-shim handler error', e); }
      });
    }, 0);
  };

  NoopSocket.prototype.disconnect = function () { /* noop */ };
  NoopSocket.prototype.connect = function () { /* noop */ };

  window.io = function () {
    return new NoopSocket();
  };

})();
