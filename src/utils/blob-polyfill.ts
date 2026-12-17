// blob-polyfill.ts
// 在 App 端注入 Blob 构造函数，兼容 plus.io.FileWriter.write
if (typeof Blob === 'undefined') {
    (globalThis as any).Blob = function (parts: any[], options?: any) {
        const buffers: Uint8Array[] = [];
        parts.forEach((part) => {
            if (part instanceof Uint8Array) {
                buffers.push(part);
            } else if (part instanceof ArrayBuffer) {
                buffers.push(new Uint8Array(part));
            } else if (typeof part === 'string') {
                // 把字符串转成 UTF-8
                const encoder = new TextEncoder();
                buffers.push(encoder.encode(part));
            } else {
                throw new TypeError('Blob polyfill: Unsupported part type');
            }
        });

        // 合并所有 bytes
        let totalLength = 0;
        buffers.forEach((b) => (totalLength += b.length));
        const merged = new Uint8Array(totalLength);
        let offset = 0;
        buffers.forEach((b) => {
            merged.set(b, offset);
            offset += b.length;
        });

        this.buffer = merged.buffer;
        this.size = merged.length;
        this.type = options?.type || 'application/octet-stream';
    };

    (globalThis as any).Blob.prototype = {
        constructor: Blob,
        slice(start?: number, end?: number) {
            const buf = (this as any).buffer.slice(start || 0, end || (this as any).size);
            return new Blob([buf], { type: this.type });
        }
    };
}
