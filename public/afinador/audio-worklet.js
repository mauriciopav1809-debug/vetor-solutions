// app/audio-worklet.js — AudioWorkletProcessor leve e sem alocações no laço de áudio (v4.0).
// Acumula blocos de captura (1024 amostras ≈ 21 ms @ 48 kHz) em buffers ping-pong recicláveis
// enviados via Transferable para a main thread, que os copia para o ring buffer pré-alocado de 8192 amostras.

class AfinadorCaptureProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const opts = options && options.processorOptions ? options.processorOptions : {};
    this.chunkSize = Math.max(256, Math.min(4096, Number(opts.chunkSize) || 1024));
    this.writePos = 0;
    this.activeBuf = new Float32Array(this.chunkSize);
    // Pool reciclável devolvido pela main thread para evitar alocações no áudio
    // (8 buffers = ~170 ms de folga contra jitter da main thread, sem descartar blocos)
    this.pool = [
      new Float32Array(this.chunkSize),
      new Float32Array(this.chunkSize),
      new Float32Array(this.chunkSize),
      new Float32Array(this.chunkSize),
      new Float32Array(this.chunkSize),
      new Float32Array(this.chunkSize),
      new Float32Array(this.chunkSize),
      new Float32Array(this.chunkSize),
    ];
    this.poolLen = 8;
    this.transferList = [null];
    this.stopped = false;

    this.port.onmessage = (ev) => {
      const data = ev.data;
      if (data === 'stop') {
        this.stopped = true;
        return;
      }
      if (data instanceof Float32Array && data.length === this.chunkSize && this.poolLen < this.pool.length) {
        this.pool[this.poolLen++] = data;
      }
    };
  }

  process(inputs) {
    if (this.stopped) return false;
    const input = inputs && inputs[0];
    const ch0 = input && input[0];
    const frames = ch0 ? ch0.length : 128;

    let offset = 0;
    while (offset < frames) {
      const remain = this.chunkSize - this.writePos;
      const take = frames - offset < remain ? frames - offset : remain;
      const dst = this.activeBuf;
      if (ch0) {
        for (let i = 0; i < take; i++) {
          dst[this.writePos + i] = ch0[offset + i];
        }
      } else {
        for (let i = 0; i < take; i++) {
          dst[this.writePos + i] = 0;
        }
      }
      this.writePos += take;
      offset += take;

      if (this.writePos >= this.chunkSize) {
        this.writePos = 0;
        if (this.poolLen > 0) {
          const toSend = this.activeBuf;
          this.activeBuf = this.pool[--this.poolLen];
          this.transferList[0] = toSend.buffer;
          this.port.postMessage(toSend, this.transferList);
          this.transferList[0] = null;
        }
        // Se o pool esgotou momentaneamente (main thread ocupada), descarta o bloco sem alocar memória!
      }
    }
    return true;
  }
}

registerProcessor('afinador-capture', AfinadorCaptureProcessor);
