import assert from "node:assert/strict";
import test from "node:test";
import {decodeSwfAdpcmSoundData} from "./swf-adpcm.mjs";

function packedBits(bits) {
  const padded = bits.padEnd(Math.ceil(bits.length / 8) * 8, "0");
  return Buffer.from(Array.from({length: padded.length / 8}, (_, index) =>
    Number.parseInt(padded.slice(index * 8, (index + 1) * 8), 2)));
}

test("a truncated source count is rejected before allocating decoded samples", () => {
  const original = globalThis.Int16Array;
  const allocations = [];
  globalThis.Int16Array = new Proxy(original, {construct(_target, args) {
    allocations.push(args[0]);
    throw new Error("unexpected decoded allocation before source validation");
  }});
  try {
    assert.throws(() => decodeSwfAdpcmSoundData(Buffer.alloc(3), {
      channels: 1, sampleCountPerChannel: 100_000_000,
    }), /SWF ADPCM record.*bits/u);
    assert.deepEqual(allocations, []);
  } finally {
    globalThis.Int16Array = original;
  }
});

for (const channels of [1, 2]) {
  for (const codeSizeBits of [2, 3, 4, 5]) {
    for (const samples of [1, 2, 4095, 4096, 4097, 8193]) {
      test(`${channels} channels, ${codeSizeBits}-bit codes, ${samples} samples retain packet framing`, () => {
        let bits = (codeSizeBits - 2).toString(2).padStart(2, "0");
        const expected = [];
        const packetCount = Math.ceil(samples / 4096);
        for (let packet = 0; packet < packetCount; packet += 1) {
          const count = Math.min(4096, samples - packet * 4096);
          const initial = Array.from({length: channels}, (_, channel) =>
            1000 + packet * 100 + channel * 100);
          for (const value of initial) bits += value.toString(2).padStart(16, "0") + "000000";
          bits += "0".repeat((count - 1) * channels * codeSizeBits);
          for (let sample = 0; sample < count; sample += 1) {
            for (const value of initial) expected.push(value + sample * (7 >> (codeSizeBits - 1)));
          }
        }
        const decoded = decodeSwfAdpcmSoundData(packedBits(bits), {
          channels, sampleCountPerChannel: samples,
        });
        assert.equal(decoded.packetCount, packetCount);
        assert.deepEqual(Array.from(decoded.pcm16), expected);
        assert.equal(decoded.paddingValue, 0);
      });
    }
  }
}
